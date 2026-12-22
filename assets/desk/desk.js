// Геометрия рабочего стола и маршруты к исходным инструментам.
// При переходах сами элементы управления продолжают жить в одном экземпляре.
const PhotoDesk = (() => {
  'use strict';

  const by = id => document.getElementById(id);
  const root = by('editorPage');
  const q = (selector, parent = root) => parent.querySelector(selector);
  const all = (selector, parent = root) => Array.from(parent.querySelectorAll(selector));
  const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value));
  const groups = new Map(DeskGroups.map(item => [item.id, item]));
  const tools = new Map(DeskTools.map(item => [item.id, item]));
  const fields = new Map(DeskControls.map(item => [item.id, item]));
  const layout = q('.app-layout');
  const shelf = by('section-presets');
  const controls = by('section-right-controls');
  const stage = q('.viewport-stage');
  const holder = by('canvasContainer');
  const photo = by('filmCanvas');
  const listeners = new EventTarget();

  function send(name, detail) {
    listeners.dispatchEvent(new CustomEvent(name, {detail}));
  }

  function on(name, listener) {
    listeners.addEventListener(name, event => listener(event.detail));
  }

  function read(key, otherwise) {
    try {
      const value = localStorage.getItem('svema.desk.' + key);
      return value === null ? otherwise : JSON.parse(value);
    } catch {
      return otherwise;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem('svema.desk.' + key, JSON.stringify(value));
    } catch {
      // В приватном окне весь интерфейс остаётся доступен на время работы.
    }
  }

  function element(tag, cls, parent, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    if (parent) parent.append(el);
    return el;
  }

  function button(parent, name, label, run, visible = false, cls = '') {
    const b = element('button', 'fd-button ' + cls, parent);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.title = label;
    if (name) b.append(DeskIcon(name));
    if (visible) element('span', 'fd-caption', b, label);
    if (run) b.addEventListener('click', run);
    return b;
  }

  function pressed(b, on) {
    b.setAttribute('aria-pressed', String(Boolean(on)));
  }

  // Прокручиваем только заданную полосу. scrollIntoView сдвигает и холст
  // в Safari, если одновременно открыта экранная клавиатура.
  function reveal(strip, item, margin = 10) {
    if (!item || !strip.offsetWidth) return;
    const a = strip.getBoundingClientRect();
    const b = item.getBoundingClientRect();
    if (b.left < a.left + margin) strip.scrollLeft += b.left - a.left - margin;
    else if (b.right > a.right - margin) strip.scrollLeft += b.right - a.right + margin;
  }

  function navigateRow(strip, vertical = false) {
    strip.addEventListener('wheel', e => {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (strip.scrollWidth <= strip.clientWidth) return;
      const before = strip.scrollLeft;
      strip.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 18 : 1);
      if (before !== strip.scrollLeft) e.preventDefault();
    }, {passive: false});

    strip.addEventListener('keydown', e => {
      const list = all('button:not(:disabled)', strip).filter(b => b.offsetWidth);
      if (!list.length) return;
      const current = list.indexOf(e.target);
      if (current < 0) return;
      let target;
      if (e.key === 'Home') target = 0;
      else if (e.key === 'End') target = list.length - 1;
      else if (e.key === 'ArrowRight' || vertical && e.key === 'ArrowDown') target = current + 1;
      else if (e.key === 'ArrowLeft' || vertical && e.key === 'ArrowUp') target = current - 1;
      else return;
      e.preventDefault();
      e.stopPropagation();
      const item = list[(target + list.length) % list.length];
      item.focus({preventScroll: true});
      reveal(strip, item);
      if (vertical && strip.scrollHeight > strip.clientHeight) {
        const top = item.getBoundingClientRect().top - strip.getBoundingClientRect().top;
        if (top < 0 || top + item.offsetHeight > strip.clientHeight) {
          strip.scrollTop += top - strip.clientHeight / 2;
        }
      }
    });
  }

  function resolve(item) {
    if (!item) return null;
    if (!item.id.includes('-')) return by(item.id);
    const key = item.id.split('-')[1];
    const scope = item.tool === 'mount' ? q('#passport .dr-mount') : tools.get(item.tool)?.node;
    return scope?.querySelector('[data-dr="' + key + '"]') || null;
  }

  for (const item of tools.values()) {
    const anchor = q(item.anchor);
    if (!anchor) continue;
    item.node = item.kind === 'experiment' ? anchor :
      anchor.closest(item.kind === 'details' ? '.dr-controls' : '.panel-block');
    if (!item.node) continue;
    item.node.dataset.fdTool = item.id;
    if (!item.node.id) item.node.id = 'fd-tool-' + item.id;
    item.node.setAttribute('aria-label', item.label);
    if (item.kind === 'details') item.node.open = true;
    item.node.classList.remove('collapsed');
  }

  const header = element('div', 'fd-head');
  const old = q(':scope > header');
  header.setAttribute('role', 'banner');
  const leading = element('div', 'fd-leading', header);
  const fileLine = element('div', 'fd-file', header);
  const actions = element('div', 'fd-actions', header);
  const home = by('btnBackToHome');
  home.replaceChildren(DeskIcon('back'));
  home.setAttribute('aria-label', 'Вернуться в фотолабу');
  leading.append(home);
  const brand = element('div', 'fd-brand', leading);
  const emblem = element('span', 'fd-brand-symbol', brand);
  emblem.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 3; ++i) element('i', '', emblem);
  element('strong', '', brand, 'Свема');
  element('span', 'fd-brand-lab', brand, 'Лаб');
  const upload = by('btnHeaderUpload');
  leading.append(upload);
  const raw = button(leading, 'raw', 'RAW', () => by('btnCenterUploadRaw').click(), true, 'fd-open-raw');
  raw.title = 'Открыть RAW отдельно';
  const fileName = element('b', '', fileLine, 'Фоторедактор');
  const fileSize = element('span', '', fileLine);
  const history = element('div', 'fd-history', actions);
  history.append(by('btnUndo'), by('btnRedo'));
  actions.append(by('btnReset'));
  const search = button(actions, 'find', 'Найти инструмент', () => send('find'), false, 'fd-search');
  search.title = 'Поиск инструментов · Ctrl + K';
  const studio = by('labPlus');
  studio.replaceChildren(DeskIcon('studio'));
  element('span', 'fd-caption', studio, 'Студия');
  studio.setAttribute('aria-label', 'Студия');
  actions.append(studio, by('btnBatch'), by('btnMoreMenu'), by('btnExport'));
  const index = q('.header-index', old);
  if (index) {
    index.hidden = true;
    header.append(index);
  }
  old.replaceWith(header);
  layout.classList.add('fd-layout');
  const proof = q('.proof');
  const strip = element('div', 'fd-stage-strip');
  stage.prepend(strip);
  const shelfToggle = button(strip, 'left', 'Плёнки', () => toggleFilms(), true, 'fd-films-toggle');
  shelfToggle.setAttribute('aria-controls', shelf.id);
  const filmName = element('button', 'fd-current', strip);
  filmName.type = 'button';
  filmName.title = 'Выбрать плёнку';
  filmName.addEventListener('click', () => openGroup('films'));
  const zoomBox = element('div', 'fd-zoom', strip);
  const rightToggle = button(strip, 'panel', 'Настройки', () => toggleTools(), false, 'fd-right-toggle');
  const shot = element('output', 'fd-shot', holder);
  shot.hidden = true;
  shot.setAttribute('aria-live', 'off');
  const proofBelt = element('div', 'fd-proof-belt');
  proof.before(proofBelt);
  proofBelt.append(proof);
  const compare = by('compare');
  const hist = q('.hist-toggle');
  const focus = by('focusMode');
  const quick = by('quickCrop');
  for (const [b, label] of [
    [compare, 'До / после'],
    [hist, 'Гистограмма'],
    [focus, 'Скрыть или вернуть панели'],
    [quick, 'Кадрировать'],
    [by('btnExport'), 'Экспорт'],
    [upload, 'Открыть фото']
  ]) b?.setAttribute('aria-label', label);

  const handle = element('div', 'fd-handle', layout);
  handle.setAttribute('role', 'separator');
  handle.setAttribute('aria-orientation', 'horizontal');
  handle.setAttribute('aria-label', 'Высота панели инструментов');
  handle.tabIndex = 0;
  const inspector = element('section', 'fd-inspector', layout);
  inspector.setAttribute('aria-label', 'Настройки снимка');
  const top = element('div', 'fd-heading', inspector);
  const sectionNumber = element('span', 'fd-number', top);
  const heading = element('h2', '', top);
  const headingTools = element('div', 'fd-heading-actions', top);
  const route = button(headingTools, 'guide', 'По задаче', () => send('guide'), false, 'fd-route-toggle');
  const hide = button(headingTools, 'shrink', 'Свернуть панель', () => toggleTools(), false, 'fd-hide');
  const steps = element('div', 'fd-trail', layout);
  steps.hidden = true;
  const saved = element('div', 'fd-saved', inspector);
  saved.hidden = true;
  inspector.append(controls);
  const rail = element('nav', 'fd-rail', layout);
  rail.setAttribute('aria-label', 'Разделы редактора');
  const filmTop = element('div', 'fd-library-top');
  shelf.prepend(filmTop);
  element('span', 'fd-number', filmTop, '01');
  element('h2', '', filmTop, 'Плёнки');
  const grid = button(filmTop, 'grid', 'Показать сеткой', changeFilms, false, 'fd-grid-switch');
  const closeFilms = button(filmTop, 'left', 'Скрыть плёнки', () => toggleFilms());
  closeFilms.classList.add('fd-film-close');
  const presetTools = q('.preset-tools');
  const saveFilm = by('btnSavePreset');
  saveFilm.replaceChildren(DeskIcon('save'));
  saveFilm.title = 'Сохранить настройки как пресет';
  saveFilm.setAttribute('aria-label', saveFilm.title);
  filmTop.insertBefore(saveFilm, grid);
  const stock = by('stock-tools');
  const starTools = q('.stock-top', stock);
  const filters = q('.filter-group');
  const findFilm = q('.findFilm');
  findFilm.prepend(DeskIcon('find'));
  const filterScroll = element('div', 'fd-filter-strip');
  stock.after(findFilm, filterScroll);
  filterScroll.append(filters, starTools);
  navigateRow(filterScroll);
  const list = by('presetsList');
  const choice = q('.stock-card');
  const filmInfo = element('div', 'fd-film-info');
  filmInfo.append(presetTools, stock);
  filmTop.after(filmInfo);
  const keep = q('.stock-keep', stock);
  const filmFoot = element('div', 'fd-film-foot', shelf);
  filmFoot.append(keep);
  const title = q('.panel-title', presetTools);
  title?.setAttribute('aria-hidden', 'true');
  const navButtons = new Map();
  const positions = new Map();
  const sizes = {wide: 342, split: 320, side: 294};
  let mode = '';
  let active = 'exposure';
  let current = 'tone';
  let filmsOpen = true;
  let toolsOpen = true;
  let gridMode = read('grid', false) === true;

  function changeFilms() {
    gridMode = !gridMode;
    write('grid', gridMode);
    updateFilms();
  }

  function updateFilms() {
    const on = gridMode && state.activeFilter !== 'custom';
    shelf.classList.toggle('fd-grid', on);
    grid.replaceChildren(DeskIcon(on ? 'list' : 'grid'));
    grid.title = on ? 'Показать списком' : 'Показать сеткой';
    grid.setAttribute('aria-label', grid.title);
    grid.disabled = state.activeFilter === 'custom';
    pressed(grid, on);
    const name = choice?.textContent.replace(/\s*↗\s*$/, '').trim() || 'Плёнки';
    if (filmName.textContent !== name) filmName.textContent = name;
    filmName.title = 'Выбрать плёнку · ' + name;
  }

  if (choice) new MutationObserver(updateFilms).observe(choice, {childList: true, subtree: true});
  new MutationObserver(updateFilms).observe(list, {childList: true});
  updateFilms();

  function metadata() {
    if (!sourceImg) return;
    const w = sourceImg.naturalWidth || sourceImg.width;
    const h = sourceImg.naturalHeight || sourceImg.height;
    fileSize.textContent = w + ' × ' + h;
    fileLine.title = fileName.textContent + ' · ' + fileSize.textContent;
    root.dataset.loaded = 'yes';
  }

  function fileLoaded(name) {
    fileName.textContent = name || 'Фотография';
    if (root.classList.contains('original')) compare.click();
    metadata();
    send('file', name);
  }

  function isNarrow() {
    return mode === 'phone' || mode === 'side';
  }

  function updatePanels() {
    root.dataset.films = filmsOpen ? 'open' : 'closed';
    root.dataset.tools = toolsOpen ? 'open' : 'closed';
    root.dataset.section = active;
    root.dataset.tool = current;
    pressed(shelfToggle, filmsOpen);
    pressed(rightToggle, toolsOpen);
    shelfToggle.setAttribute('aria-expanded', String(filmsOpen));
    rightToggle.setAttribute('aria-expanded', String(toolsOpen));
    for (const [id, b] of navButtons) {
      const chosen = id === 'films' ? filmsOpen : active === id && toolsOpen;
      pressed(b, chosen);
    }
    const focused = root.classList.contains('focused');
    shelf.inert = focused || !filmsOpen;
    inspector.inert = focused || !toolsOpen;
    rail.inert = focused;
    send('panels', {mode, active, current, filmsOpen, toolsOpen, focused});
    requestAnimationFrame(() => {
      reveal(rail, navButtons.get(filmsOpen && mode !== 'wide' ? 'films' : active));
      window.Advanced?.update();
    });
  }

  function leaveFocus() {
    if (root.classList.contains('focused')) focus.click();
  }

  function toggleFilms() {
    leaveFocus();
    if (filmsOpen) {
      filmsOpen = false;
      if (mode !== 'wide') {
        toolsOpen = true;
        scrollPanel(positions.get(active) || 0);
      }
    } else {
      if (mode !== 'wide' && toolsOpen) {
        positions.set(active, active === 'pins' ? saved.scrollTop : controls.scrollTop);
      }
      filmsOpen = true;
      if (mode !== 'wide') toolsOpen = false;
    }
    if (mode === 'wide') write('films', filmsOpen);
    updatePanels();
  }

  function toggleTools() {
    leaveFocus();
    if (mode === 'phone') {
      send('minimize');
      return;
    }
    toolsOpen = !toolsOpen;
    if (toolsOpen && mode !== 'wide') filmsOpen = false;
    updatePanels();
  }

  function usable(t) {
    return !!t?.node && !(t.id === 'raw' && t.node.hidden);
  }

  function available(id) {
    return DeskTools.filter(t => t.group === id && usable(t));
  }

  const pinButtons = new Map();
  const sections = new Map();
  function markPinned(ids = read('pins', [])) {
    for (const [id, pin] of pinButtons) {
      const yes = Array.isArray(ids) && ids.includes(id);
      pressed(pin, yes);
      const text = (yes ? 'Открепить · ' : 'Закрепить · ') + tools.get(id).label;
      pin.title = text;
      pin.setAttribute('aria-label', text);
    }
  }

  // Группы остаются в исходном DOM. Это сохраняет обработчики, ссылки
  // на поля и состояние при прокрутке редактора или изменении ориентации.
  function stackPages(tool, container = tool.node) {
    let blocks;
    let bar;
    if (tool.kind === 'experiment') {
      bar = q('#xpTabs', container);
      blocks = all('[data-xpage]', container);
    } else if (tool.kind === 'passport') {
      bar = q('.ppTabs', container);
      blocks = all('[data-sheet]', container);
    } else if (tool.kind === 'details') {
      bar = q('.dr-row', container);
      blocks = all('.dr-tab', container);
    } else {
      bar = q('.advNav', container);
      blocks = all('.advGroup', container);
    }
    if (!bar || !blocks.length || !tool.tabs) return;
    bar.hidden = true;
    bar.classList.add('fd-internal-nav');
    sections.set(tool.id, blocks);
    blocks.forEach((block, index) => {
      const text = tool.tabs[index];
      block.hidden = false;
      block.classList.add('fd-part');
      const heading = element('div', 'fd-part-heading');
      const title = element('h4', '', heading, text);
      title.id = 'fd-part-' + tool.id + '-' + index;
      block.setAttribute('role', 'group');
      block.setAttribute('aria-labelledby', title.id);
      if (tool.kind === 'experiment') {
        const reset = button(heading, 'reset', 'Сбросить · ' + text, () => {
          window.ExperimentUI?.clearPart(index);
        }, false, 'fd-clear-part');
        reset.dataset.part = index;
        const oldLabel = q('strong', block);
        if (oldLabel?.textContent.trim() === text) oldLabel.hidden = true;
      }
      block.prepend(heading);
    });
  }

  for (const [i, t] of DeskTools.entries()) {
    const panel = t.node;
    if (!panel) continue;
    panel.style.order = t.id === 'crop' ? -1 : i;
    panel.classList.add('fd-stack');
    if (t.id === 'experiment') {
      by('xpReset').hidden = true;
      by('xpClear').textContent = 'Сбросить все методы';
    }
    let line = q('.panel-header', panel);
    if (t.kind === 'details') {
      // Вместо вложенного аккордеона — открытый блок с обычным заголовком.
      panel.open = true;
      const summary = q('summary', panel);
      summary.hidden = true;
      line = element('div', 'fd-block-head');
      summary.after(line);
      element('h3', 'panel-title', line, summary.textContent);
    } else if (t.kind === 'experiment') {
      line = element('div', 'fd-block-head');
      panel.prepend(line);
      element('h3', 'panel-title', line, 'Методы обработки');
    }
    if (line) {
      line.classList.add('fd-block-head');
      const title = q('.panel-title', line);
      if (title) {
        title.setAttribute('role', 'heading');
        title.setAttribute('aria-level', '3');
      }
      const pin = button(line, 'pin', 'Закрепить', () => send('pin', t.id), false, 'fd-section-pin');
      pinButtons.set(t.id, pin);
      button(line, 'info', 'Настройки и подсказки · ' + t.label, () => {
        send('find', {tool:t.id});
      }, false, 'fd-help');
    }
    if (t.tabs) stackPages(t);
  }
  const edge = q('#passport .dr-mount .dr-controls');
  if (edge) {
    edge.open = true;
    const label = q('summary', edge);
    if (label) {
      label.hidden = true;
      label.after(element('h4', 'fd-mount-label', null, label.textContent));
    }
    stackPages({id:'mount', kind:'details', tabs:['Основа','Форма','Поля']}, edge);
  }
  markPinned();

  function activate(id, tool) {
    if (active !== id && inspector.offsetWidth) {
      positions.set(active, active === 'pins' ? saved.scrollTop : controls.scrollTop);
    }
    active = id;
    current = tool;
    const isSaved = id === 'pins';
    const group = groups.get(id);
    heading.textContent = group.label;
    sectionNumber.textContent = String(DeskGroups.indexOf(group) + 1).padStart(2, '0');
    saved.hidden = !isSaved;
    controls.hidden = isSaved;
    for (const t of tools.values()) {
      if (!t.node) continue;
      t.node.classList.toggle('fd-selected', t.group === id);
    }
    send('tool', tool);
  }

  function pageFor(tool, tab) {
    if (tab == null) return tools.get(tool)?.node;
    const index = ['edge','print','record'].indexOf(tab);
    return sections.get(tool)?.[index < 0 ? Number(tab) : index] || tools.get(tool)?.node;
  }

  let flashToken = 0;
  function scrollPanel(position, target) {
    const token = ++flashToken;
    requestAnimationFrame(() => {
      if (token !== flashToken) return;
      const pane = active === 'pins' ? saved : controls;
      if (!target) {
        pane.scrollTop = position;
        return;
      }
      const viewport = pane.getBoundingClientRect();
      const block = target.getBoundingClientRect();
      if (!block.height) return;
      pane.scrollTop += block.top - viewport.top;
    });
  }

  function openTool(id, tab) {
    const t = tools.get(id);
    if (!usable(t)) return false;
    leaveFocus();
    toolsOpen = true;
    if (mode !== 'wide') filmsOpen = false;
    activate(t.group, id);
    updatePanels();
    send('expand');
    scrollPanel(0, pageFor(id, tab));
    return true;
  }

  function openGroup(id, toggle = false) {
    leaveFocus();
    if (id === 'films') {
      if (!filmsOpen || (toggle && !root.classList.contains('fd-minimized'))) toggleFilms();
      send('films', filmsOpen);
      send('expand');
      return;
    }
    const first = id === 'pins' ? 'pins' : id === 'frame' ? 'crop' : available(id)[0]?.id;
    if (!first) return;
    const same = active === id;
    const showing = same && toolsOpen && !root.classList.contains('fd-minimized');
    const offset = same && inspector.offsetWidth
      ? (id === 'pins' ? saved : controls).scrollTop
      : positions.get(id) || 0;
    toolsOpen = true;
    if (mode !== 'wide') filmsOpen = false;
    activate(id, first);
    updatePanels();
    send('expand');
    scrollPanel(showing && toggle ? 0 : offset);
  }

  function pointTo(node) {
    const token = ++flashToken;
    requestAnimationFrame(() => {
      if (!node || !node.isConnected || token !== flashToken) return;
      const line = node.closest('.control-unit,.dr-unit,.ppLine,.ppSwitch,.ppOptions,.fd-target') || node;
      const a = controls.getBoundingClientRect();
      const b = line.getBoundingClientRect();
      if (b.height === 0) {
        showToast('Сначала выбери совместимую рамку или эффект');
        return;
      }
      controls.scrollTop += b.top - a.top - Math.max(12, (a.height - b.height) * .35);
      line.classList.add('fd-targeted');
      setTimeout(() => line.classList.remove('fd-targeted'), 1500);
      if (node.matches('button,input[type=range],input[type=checkbox]')) {
        node.focus({preventScroll: true});
      }
    });
  }

  function gotoField(id) {
    const item = fields.get(id);
    if (!item) return;
    const mount = item.tool === 'mount';
    const tool = mount ? 'passport' : item.tool;
    if (!openTool(tool, mount ? 'edge' : item.tab)) {
      if (tool === 'raw') showToast('Проявка доступна при открытом RAW');
      return;
    }
    send('field', item);
    let input = resolve(item);
    if (input?.classList.contains('labNative')) input = input.nextElementSibling;
    if (input?.hidden) input = q('#passport [data-source="' + id + '"]') || input;
    pointTo(input);
  }

  for (const group of groups.values()) {
    const b = button(rail, group.icon, group.short, () => openGroup(group.id, true), true, 'fd-section');
    b.dataset.group = group.id;
    b.title = group.label;
    b.setAttribute('aria-label', group.label);
    navButtons.set(group.id, b);
  }
  navigateRow(rail, true);

  const rawPanel = by('rawPanel');
  new MutationObserver(() => {
    if (active !== 'exposure') return;
    if (current === 'raw' && rawPanel.hidden) openTool('tone');
    else if (!rawPanel.hidden) scrollPanel(0);
  }).observe(rawPanel, {attributes: true, attributeFilter: ['hidden']});

  const observed = new MutationObserver(changes => {
    if (changes.some(e => e.attributeName === 'class')) updatePanels();
    if (root.offsetWidth) metadata();
  });
  observed.observe(root, {attributes: true, attributeFilter: ['class']});

  function measure() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const next = w >= 1190 && h > 480 ? 'wide' :
      (w >= 870 && h > 540 ? 'split' : w > h && h <= 540 && w >= 550 ? 'side' : 'phone');
    if (next === mode) return;
    const before = mode;
    mode = next;
    root.dataset.mode = mode;
    if (mode === 'wide') {
      filmsOpen = read('films', true) !== false;
      toolsOpen = true;
    } else {
      if (before === 'wide' || !before) filmsOpen = false;
      toolsOpen = !filmsOpen;
    }
    updatePanels();
    send('mode', mode);
  }

  const resizer = element('div', 'fd-resizer', layout);
  resizer.tabIndex = 0;
  resizer.setAttribute('role', 'separator');
  resizer.setAttribute('aria-orientation', 'vertical');
  resizer.setAttribute('aria-label', 'Ширина панели');
  const shell = {
    by, root, q, all, groups, tools, fields, layout, shelf, controls, stage,
    holder, photo, header, button, element, pressed, on, send, read, write,
    clamp, resolve, openGroup, openTool, gotoField, available, usable, updatePanels,
    metadata, fileLoaded, reveal, navigateRow, inspector, handle, rail,
    saved, resizer, steps, shot, zoomBox, focus, compare, hist, search, sizes,
    get mode() { return mode; },
    get active() { return active; },
    get current() { return current; },
    get filmsOpen() { return filmsOpen; },
    get toolsOpen() { return toolsOpen; },
    get mobile() { return isNarrow(); }
  };

  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
  root.classList.add('fd');
  measure();
  activate('exposure', 'tone');
  updatePanels();
  on('pins', markPinned);
  return shell;
})();

window.PhotoDesk = PhotoDesk;
