// Состояние мобильной рабочей области. Оригинальные инструменты, каталог,
// точный ввод и экспорт остаются в тех же DOM-узлах, что и на ПК.
((desk, preview) => {
  'use strict';
  const {
    root, layout, holder, header, controls, inspector, shelf, groups,
    by, q, all, element, button, pressed, on, send, clamp
  } = desk;
  const groupsForSwipes = {
    exposure: ['Exp','Contrast','Highlights','Shadows','UniformRadial'],
    color: ['CLkelvin','CLtint','Sat','CLvibrance','CLwarmLow','CLwarmHigh','CLprotect'],
    optical: ['LensClarity','LensTexture','LensDehaze','LensSharp','LensNoise','Chroma','Vignette'],
    texture: ['Grain','GrainSize','GrainDensity','GrainContrast','GrainColor','Dust','Scratches'],
    process: ['DevTime','DevTemp','DevContrast','DevFog','Halation','Bloom','DyeFade']
  };
  const byInput = new WeakMap();
  const remembered = new Map();
  for (const item of desk.fields.values()) {
    const input = desk.resolve(item);
    if (!input || input.type !== 'range' || item.tool === 'raw') continue;
    const unit = input.closest('.control-unit,.dr-unit');
    const output = unit && q('.control-val,output', unit);
    if (!unit || !output) continue;
    byInput.set(input, {input, unit, output, item});
  }

  let view = 'home';
  let selected = null;
  let options = [];
  let launching = false;
  let scale = 1;
  let compareWasOn = false;
  let drawerTimer;
  const active = () => desk.mobile && !root.classList.contains('focused');
  const editing = () => ['list','tune','catalog','films'].includes(view);
  const filmView = () => view === 'catalog' || view === 'films';
  const groupName = () => groups.get(desk.active)?.label || 'Настройки';

  // Главная навигация всегда доступна большим пальцем.
  const footer = element('div', 'mt-footer', root);
  const homeBar = element('nav', 'mt-home', footer);
  homeBar.setAttribute('aria-label', 'Фоторедактор');
  const films = button(homeBar, 'film', 'Плёнки', openFilms, true);
  const choose = button(homeBar, 'grid', 'Инструменты', () => {
    show(view === 'tools' ? 'home' : 'tools');
  }, true);
  choose.setAttribute('aria-controls', 'mt-tray');
  const save = button(homeBar, 'export', 'Экспорт', () => by('btnExport').click(), true);
  const histButton = button(q('.fd-actions',header), 'hist', 'Гистограмма', () => {
    desk.hist?.click();
    syncHistogram();
  }, false, 'mt-hist');
  by('btnMoreMenu').before(histButton);
  const compareTop = button(q('.fd-actions',header), 'compare', 'Оригинал', null, false, 'mt-compare');
  by('btnMoreMenu').before(compareTop);

  const tray = element('section', 'mt-tray', layout);
  tray.id = 'mt-tray';
  tray.setAttribute('aria-label','Инструменты');
  const shade = element('div', 'mt-shade', tray);
  shade.setAttribute('aria-hidden','true');
  shade.addEventListener('click', () => show('home'));
  const drawer = element('div', 'mt-drawer', tray);
  const trayHead = element('div', 'mt-tray-head', drawer);
  element('h2', '', trayHead, 'Инструменты');
  button(trayHead, 'find', 'Поиск', () => send('find'));
  button(trayHead, 'guide', 'По задаче', () => send('guide'));
  button(trayHead, 'close', 'Закрыть инструменты', () => show('home'));
  const grid = element('div', 'mt-grid', drawer);
  const tiles = [
    ['exposure', 'Свет'],
    ['color', 'Цвет'],
    ['optical', 'Оптика'],
    ['texture', 'Фактура'],
    ['process', 'Проявка'],
    ['effects', 'Эксперимент'],
    ['frame', 'Рамки'],
    ['crop', 'Обрезка', 'crop'],
    ['pins', 'Мои']
  ];
  for (const [id, label, icon] of tiles) {
    const tile = button(grid, icon || groups.get(id).icon, label, () => launch(id), true, 'mt-tool');
    tile.dataset.section = id;
  }

  const tuneBar = element('div', 'mt-tune', root);
  const readout = button(tuneBar, '', 'Точное значение', () => {
    if (selected) selected.output.click();
    else expandList();
  }, false, 'mt-readout');
  const title = element('span', 'mt-label', readout);
  const number = element('b', 'mt-number', readout);
  const reset = button(tuneBar, 'reset', 'Вернуть значение до правки', () => {
    if (!selected || !initial.has(selected.input)) return;
    changeValue(selected, initial.get(selected.input));
    syncValue();
  }, false, 'mt-reset');

  const meter = element('div', 'mt-meter', footer);
  const less = button(meter, 'minus', 'Уменьшить на шаг', () => nudge(-1));
  const fine = element('input', 'mt-fine', meter);
  fine.type = 'range';
  const more = button(meter, 'plus', 'Увеличить на шаг', () => nudge(1));
  const editBar = element('div', 'mt-edit', footer);
  const cancel = button(editBar, 'close', 'Отменить изменения', () => complete(false), false, 'mt-cancel');
  const switcher = button(editBar, 'levels', 'Все настройки', togglePanel, true, 'mt-switch');
  const compareBottom = button(editBar, 'compare', 'Оригинал', null, false, 'mt-compare');
  const apply = button(editBar, 'check', 'Применить изменения', () => complete(true), false, 'mt-ok');
  const info = element('div', 'mt-info', holder);
  const zoom = button(info, 'fit', 'Вписать', () => window.resetCanvasZoom?.(), true, 'mt-zoom');
  const help = element('div', 'mt-gesture-hint', holder);
  element('span', '', help, '↕ Параметр');
  element('span', '', help, '↔ Значение');
  const menu = element('div', 'mt-choices', holder);
  menu.setAttribute('aria-hidden', 'true');
  const initial = new Map();
  const rows = by('presetsList');

  function syncHistogram() {
    const hist = q('.hist', holder);
    const enabled = desk.hist?.classList.contains('on') ||
      desk.hist?.getAttribute('aria-pressed') === 'true' ||
      !!(hist && hist.offsetHeight && !hist.hidden);
    pressed(histButton, enabled);
  }
  if (desk.hist) new MutationObserver(syncHistogram).observe(desk.hist, {
    attributes:true, attributeFilter:['class','aria-pressed']
  });

  function setSwitch(icon, caption) {
    switcher.replaceChildren(DeskIcon(icon));
    element('span', 'fd-caption', switcher, caption);
    switcher.setAttribute('aria-label', caption);
    switcher.title = caption;
  }

  function syncValue() {
    if (!selected) {
      title.textContent = groupName();
      number.textContent = '';
      readout.setAttribute('aria-label', 'Открыть настройки · ' + title.textContent);
      return;
    }
    const {input, item, output} = selected;
    const value = input.valueAsNumber;
    const formatted = output.textContent.trim() || input.value;
    const text = formatted + (item.id === 'paramExp' ? ' EV' : '');
    if (title.textContent !== item.label) title.textContent = item.label;
    if (number.textContent !== text) number.textContent = text;
    readout.setAttribute('aria-label', item.label + ' ' + text + '. Ввести число');
    const lo = Number(input.min || 0);
    const hi = Number(input.max || 100);
    fine.min = input.min || '0';
    fine.max = input.max || '100';
    fine.step = input.step || '1';
    fine.value = input.value;
    fine.setAttribute('aria-label',item.label);
    fine.setAttribute('aria-valuetext',text);
    const percent = v => (v - lo) / Math.max(hi - lo, .00001) * 100 + '%';
    const neutral = clamp(0,lo,hi);
    fine.style.setProperty('--start', percent(Math.min(value,neutral)));
    fine.style.setProperty('--end', percent(Math.max(value,neutral)));
    fine.style.setProperty('--mid', percent(neutral));
    fine.classList.toggle('mt-bipolar', neutral > lo && neutral < hi);
    less.disabled = value <= lo;
    more.disabled = value >= hi;
    reset.disabled = Number(initial.get(input)) === value;
  }

  function setSelection(entry) {
    if (!entry || entry.input.disabled) return;
    selected?.unit.classList.remove('mt-selected');
    selected = entry;
    remembered.set(desk.active, entry.item.id);
    entry.unit.classList.add('mt-selected');
    if (!initial.has(entry.input)) initial.set(entry.input, entry.input.value);
    syncValue();
  }

  function refreshOptions(preferred) {
    selected?.unit.classList.remove('mt-selected');
    selected = null;
    const defaults = groupsForSwipes[desk.active] || [];
    options = defaults.map(name => byInput.get(by('param' + name)))
      .filter(entry => entry && !entry.input.disabled &&
        entry.input.closest('[data-fd-tool]')?.classList.contains('fd-selected'));
    const candidate = preferred || remembered.get(desk.active);
    setSelection(options.find(entry => entry.item.id === candidate) || options[0]);
    syncValue();
  }

  function selectFromList(input) {
    const entry = byInput.get(input);
    if (!entry || input.disabled) return false;
    if (!options.includes(entry)) {
      const owner = entry.unit.closest('[data-fd-tool]');
      const neighbours = all('input[type=range]', owner)
        .filter(node => node.getClientRects().length && !node.disabled)
        .map(node => byInput.get(node)).filter(Boolean);
      const start = Math.max(0, neighbours.indexOf(entry) - 3);
      options = neighbours.slice(start,start + 7);
      if (!options.includes(entry)) options = [entry];
    }
    setSelection(entry);
    return true;
  }

  function changeValue(entry, value) {
    const input = entry?.input;
    if (!input || input.disabled) return;
    const old = input.value;
    input.value = String(value);
    if (input.value === old) return;
    exitOriginal();
    input.dispatchEvent(new Event('input', {bubbles:true}));
    if (entry === selected) syncValue();
  }

  function nudge(direction) {
    if (!selected) return;
    const input = selected.input;
    changeValue(selected, input.valueAsNumber + direction * Number(input.step || 1));
    settle();
  }

  function settle() {
    if (!selected) return;
    selected.input.dispatchEvent(new Event('change',{bubbles:true}));
    syncValue();
  }

  fine.addEventListener('input', () => changeValue(selected, fine.value));
  fine.addEventListener('change', settle);
  controls.addEventListener('input', e => {
    if (!active() || !editing() || e.target.type !== 'range') return;
    if (e.target === selected?.input && view === 'tune') {
      // Обычный ввод и диалог точного значения используют тот же контрол.
      if (document.querySelector('#desk-value[open]')) syncValue();
      return;
    }
    if (view === 'list' && e.isTrusted) selectFromList(e.target);
  });
  controls.addEventListener('click', e => {
    if (!active() || view !== 'list') return;
    if (e.target.closest('button,input,select,.control-val,output,.labField')) return;
    const line = e.target.closest('.control-head,.dr-label');
    if (!line) return;
    const input = q('input[type=range]', line.closest('.control-unit,.dr-unit') || line);
    if (!input || !selectFromList(input)) return;
    e.preventDefault();
    show('tune');
  });
  function updateImageActions() {
    const empty = !sourceImg;
    save.disabled = empty;
    compareTop.disabled = compareBottom.disabled = empty;
    histButton.disabled = empty;
    syncHistogram();
    zoom.hidden = scale <= 1.005;
  }

  function show(next) {
    if (!active()) return;
    send('cancel-gesture');
    clearTimeout(drawerTimer);
    menu.hidden = true;
    help.hidden = true;
    view = next;
    root.dataset.touch = next;
    const edit = editing();
    const picker = next === 'tools';
    const adjustment = next === 'tune';
    const showSheet = next === 'list' || next === 'catalog';
    if (edit && !preview.pending) {
      exitOriginal();
      preview.begin();
      for (const input of all('input[type=range]', controls)) {
        initial.set(input, input.value);
      }
    }
    if (showSheet) send('sheet-open');
    tray.hidden = !picker;
    header.inert = picker || edit;
    homeBar.hidden = edit;
    editBar.hidden = !edit;
    meter.hidden = !adjustment || !selected;
    tuneBar.hidden = !adjustment;
    reset.hidden = !selected;
    choose.setAttribute('aria-expanded', String(picker));
    pressed(choose,picker);
    if (picker) {
      drawer.scrollTop = 0;
      q('.mt-tool',grid).focus({preventScroll:true});
    }
    if (next === 'films') setSwitch('grid', 'Каталог');
    if (next === 'catalog') setSwitch('film', 'Лента плёнок');
    if (adjustment) {
      setSwitch('levels','Все настройки');
      syncValue();
      if (selected && sourceImg && !desk.read('learned-swipe',false)) {
        help.hidden = false;
        drawerTimer = setTimeout(() => { help.hidden = true; }, 3200);
      }
    }
    if (next === 'list') {
      if (desk.active === 'pins') setSwitch('grid','Инструменты');
      else setSwitch('expand','К снимку');
    }
    syncPanels();
    updateImageActions();
    if (filmView()) requestAnimationFrame(() => {
      if (view !== next) return;
      const row = q('.preset-row.active',rows);
      if (next === 'films') {
        shelf.scrollTop = 0;
        rows.scrollTop = 0;
        if (row && root.dataset.mode === 'side') {
          rows.scrollLeft = 0;
          rows.scrollTop += row.getBoundingClientRect().top -
            rows.getBoundingClientRect().top - (rows.clientHeight - row.offsetHeight) / 2;
        } else if (row) rows.scrollLeft += row.getBoundingClientRect().left -
          rows.getBoundingClientRect().left - (rows.clientWidth - row.offsetWidth) / 2;
      } else {
        rows.scrollLeft = 0;
        if (row && !shelf.classList.contains('fd-lookup')) {
          const parent = rows.scrollHeight > rows.clientHeight ? rows : shelf;
          parent.scrollTop += row.getBoundingClientRect().top -
            parent.getBoundingClientRect().top - parent.clientHeight / 3;
        }
      }
    });
  }

  function syncPanels() {
    if (!active()) return;
    desk.rail.inert = true;
    inspector.inert = view !== 'list';
    shelf.inert = !filmView();
    desk.stage.inert = view === 'tools';
    desk.handle.inert = view !== 'list' && view !== 'catalog';
  }

  function finishSession(applyChanges) {
    send('cancel-gesture');
    endPeek();
    if (root.classList.contains('original')) desk.compare.click();
    preview.finish(applyChanges);
    initial.clear();
    selected?.unit.classList.remove('mt-selected');
    selected = null;
    options = [];
    menu.hidden = true;
    help.hidden = true;
    clearTimeout(drawerTimer);
  }

  function complete(accept) {
    finishSession(accept);
    show('home');
  }

  function openFilms() {
    if (!active()) return;
    launching = true;
    try {
      desk.openGroup('films');
    } finally {
      launching = false;
    }
    show(state.activeFilter === 'custom' || by('findFilm').value || !q('.stock-row', rows)
      ? 'catalog' : 'films');
  }

  function launch(id) {
    if (id === 'crop') {
      show('home');
      by('btnOpenCrop').click();
      return;
    }
    launching = true;
    try {
      if (id === 'frame') desk.openTool('passport', 'edge');
      else desk.openGroup(id);
    } finally {
      launching = false;
    }
    refreshOptions();
    show(selected && sourceImg ? 'tune' : 'list');
  }

  function expandList() {
    show('list');
    if (!selected) return;
    requestAnimationFrame(() => {
      if (!selected || view !== 'list') return;
      const a = controls.getBoundingClientRect();
      const b = selected.unit.getBoundingClientRect();
      controls.scrollTop += b.top - a.top - Math.max(12, (a.height - b.height) / 3);
    });
  }

  function togglePanel() {
    if (filmView()) {
      if (view === 'catalog' && (state.activeFilter === 'custom' || !q('.stock-row', rows))) {
        const allFilms = q('[data-filter="all"]', shelf);
        if (by('findFilm').value) by('clearFilm').click();
        allFilms?.click();
      }
      show(view === 'catalog' ? 'films' : 'catalog');
      return;
    }
    if (desk.active === 'pins') {
      finishSession(true);
      show('tools');
    } else if (view === 'tune') expandList();
    else show('tune');
  }

  // Переходы из поиска, закреплений и маршрутов открывают прокрутку
  // до оригинального поля, включая кривые и элементы без ползунков.
  on('tool', () => {
    if (launching || !active()) return;
    refreshOptions();
    show('list');
  });
  on('field', item => {
    if (active() && view === 'list') selectFromList(desk.resolve(item));
  });
  on('films', open => {
    if (!active() || launching) return;
    if (open) show('catalog');
    else complete(true);
  });
  on('panels', syncPanels);
  on('sheet-tap', () => {
    if (active() && (view === 'catalog' || view === 'list')) togglePanel();
  });
  on('scale', value => {
    scale = value;
    zoom.hidden = value <= 1.005;
    if (!zoom.hidden) {
      const label = Math.round(value * 100) + '%';
      const caption = q('.fd-caption', zoom);
      if (caption.textContent !== label) caption.textContent = label;
    }
  });
  on('file', () => {
    if (!desk.mobile) return;
    if (preview.pending) finishSession(true);
    show('home');
  });
  function acceptIfEditing() {
    if (!root.dataset.touch) return;
    if (preview.pending) complete(true);
    else show('home');
  }
  on('before-file', acceptIfEditing);
  on('leave', acceptIfEditing);
  window.addEventListener('pagehide', acceptIfEditing);
  for (const id of ['btnExport','labPlus','btnReset','btnBackToHome','btnBatch','btnHeaderUpload']) {
    by(id)?.addEventListener('click', acceptIfEditing, true);
  }

  function switchMode() {
    if (!desk.mobile) {
      if (!root.dataset.touch) return;
      finishSession(true);
      delete root.dataset.touch;
      view = 'home';
      header.inert = false;
      desk.stage.inert = false;
      desk.handle.inert = false;
      desk.updatePanels();
      return;
    }
    if (!root.dataset.touch) view = 'home';
    show(view);
  }
  on('mode', switchMode);
  // Скрытые старые кнопки сворачивания не участвуют в мобильном сценарии.
  layout.addEventListener('click', e => {
    if (!active() || !e.target.closest('.fd-hide,.fd-film-close,.fd-film-hide')) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    togglePanel();
  },true);
  document.addEventListener('keydown', e => {
    if (!active() || !root.offsetWidth || e.defaultPrevented || e.isComposing ||
      document.querySelector('dialog[open],.labPop,.save-preset-overlay.visible,.crop-overlay')) return;
    if (e.target.closest('textarea,input:not([type=range]),select,[contenteditable=true]')) return;
    if (e.key === 'Escape' && view !== 'home') {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (view === 'tools') show('home');
      else if (view === 'list' && selected) show('tune');
      else if (view === 'catalog') togglePanel();
      else complete(false);
    }
  }, true);

  // Не теряем снимок при долгом нажатии. Отпускание, системная
  // отмена жеста и уход из окна всегда возвращают исходный режим.
  let peeking = false;
  function syncCompare() {
    const on = root.classList.contains('original');
    pressed(compareTop,on);
    pressed(compareBottom,on);
  }
  function beginPeek() {
    if (peeking || !sourceImg) return;
    compareWasOn = root.classList.contains('original');
    desk.compare.click();
    peeking = true;
    syncCompare();
  }
  function endPeek() {
    if (!peeking) return;
    peeking = false;
    if (root.classList.contains('original') !== compareWasOn) desk.compare.click();
    syncCompare();
  }
  new MutationObserver(syncCompare).observe(desk.compare, {attributes:true,attributeFilter:['aria-pressed']});
  for (const ctrl of [compareTop, compareBottom]) {
    let started = 0;
    ctrl.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return;
      ctrl.setPointerCapture(e.pointerId);
      started = performance.now();
      beginPeek();
    });
    ctrl.addEventListener('pointerup', () => {
      if (peeking && performance.now() - started < 240) peeking = false;
      else endPeek();
    });
    ctrl.addEventListener('click', e => {
      if (e.detail === 0) desk.compare.click();
    });
    ctrl.addEventListener('pointercancel',endPeek);
    ctrl.addEventListener('lostpointercapture',endPeek);
  }
  window.addEventListener('blur',endPeek);
  function exitOriginal() {
    if (root.classList.contains('original')) desk.compare.click();
  }
  holder.addEventListener('contextmenu', e => {
    if (active() && e.pointerType === 'touch') {
      e.preventDefault();
      e.stopPropagation();
    }
  });
  function showOptions(index) {
    const height = Math.max(1,holder.clientHeight - 30);
    const visible = Math.max(1, Math.min(7, 2 * Math.floor((height - 40) / 80) + 1));
    const start = clamp(index - Math.floor(visible / 2), 0, Math.max(0,options.length - visible));
    menu.replaceChildren();
    for (let i = start; i < Math.min(options.length,start + visible); i++) {
      const row = element('div', 'mt-option', menu);
      const entry = options[i];
      element('span','',row,entry.item.label);
      element('b','',row,entry.output.textContent.trim());
      row.classList.toggle('mt-picked', i === index);
    }
    menu.hidden = false;
  }

  // geometry.js переключает жест на панорамирование, как только появился
  // второй палец, и не начинает новую правку до отпускания обоих.
  desk.finger = event => {
    if (!active() || view === 'tools' || !sourceImg) return null;
    const x = event.clientX;
    const y = event.clientY;
    const entry = view === 'tune' ? selected : null;
    const value = entry?.input.valueAsNumber;
    const originalIndex = options.indexOf(entry);
    let index = originalIndex;
    let action = 'wait';
    let frame = 0;
    let nextValue = value;
    const hold = setTimeout(() => {
      if (action !== 'wait') return;
      action = 'peek';
      help.hidden = true;
      beginPeek();
    }, 370);

    function paint() {
      frame = 0;
      changeValue(entry, nextValue);
    }

    function move(e) {
      const dx = e.clientX - x;
      const dy = e.clientY - y;
      if (action === 'wait') {
        if (Math.hypot(dx,dy) < 9) return;
        clearTimeout(hold);
        help.hidden = true;
        if (!entry) { action = 'none'; return; }
        if (Math.abs(dy) > Math.abs(dx)) {
          action = 'pick';
          showOptions(index);
        } else {
          action = 'tune';
          exitOriginal();
        }
        if (!desk.read('learned-swipe',false)) desk.write('learned-swipe',true);
      }
      if (action === 'pick') {
        const stride = clamp(holder.clientHeight * .083, 30, 53);
        const next = clamp(originalIndex + Math.round(dy / stride), 0, options.length - 1);
        if (next === index) return;
        index = next;
        setSelection(options[index]);
        showOptions(index);
      }
      if (action === 'tune') {
        const input = entry.input;
        const lo = Number(input.min || 0);
        const hi = Number(input.max || 100);
        const delta = (hi - lo) * dx / Math.max(225, holder.clientWidth * 1.35);
        nextValue = clamp(value + delta,lo,hi);
        if (!frame) frame = requestAnimationFrame(paint);
      }
    }

    function end(abort) {
      clearTimeout(hold);
      if (frame) cancelAnimationFrame(frame);
      if (action === 'peek') endPeek();
      if (action === 'tune') {
        if (abort) changeValue(entry,value);
        else paint();
        if (entry.input.valueAsNumber !== value) settle();
        else if (abort && entry.input.closest('.dr-controls')) settle();
      }
      if (action === 'pick') {
        menu.hidden = true;
        if (abort) setSelection(entry);
      }
      return action !== 'wait';
    }
    return {move, end};
  };

  // Потянуть за шапку сетки вниз, чтобы вернуться к снимку.
  let pull = null;
  trayHead.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return;
    trayHead.setPointerCapture(e.pointerId);
    pull = {y:e.clientY, id:e.pointerId};
  });
  trayHead.addEventListener('pointermove', e => {
    if (!pull || e.pointerId !== pull.id) return;
    const dy = clamp(e.clientY - pull.y,0,drawer.offsetHeight);
    drawer.style.transform = 'translateY(' + dy + 'px)';
  });
  function endPull(e) {
    if (!pull || e.pointerId !== pull.id) return;
    const close = e.type === 'pointerup' && e.clientY - pull.y > 55;
    pull = null;
    drawer.style.transform = '';
    if (close) show('home');
  }
  trayHead.addEventListener('pointerup',endPull);
  trayHead.addEventListener('pointercancel',endPull);
  trayHead.addEventListener('lostpointercapture',endPull);
  switchMode();
})(PhotoDesk, window.TouchPreview);
