// Общая навигация по параметрам и по задачам. Все переходы работают
// с живыми панелями редактора, не дублируя логику обработки снимка.
((desk) => {
  'use strict';
  const {
    root, element, button, on, send, read, write, tools, fields,
    groups, gotoField, openTool, openGroup, usable, saved, steps
  } = desk;
  const finder = element('dialog', 'fd-modal fd-finder', root);
  finder.setAttribute('aria-labelledby', 'fd-finder-title');
  const top = element('div', 'fd-modal-header', finder);
  const back = button(top, 'back', 'К поиску', () => show('all'));
  const title = element('h2', '', top);
  title.id = 'fd-finder-title';
  const guide = button(top, 'guide', 'По задаче', () => show('guide'), true, 'fd-tasks');
  button(top, 'close', 'Закрыть', () => finder.close());
  const line = element('div', 'fd-query', finder);
  line.append(DeskIcon('find'));
  const query = element('input', 'fd-query-text', line);
  query.type = 'search';
  query.autocomplete = 'off';
  query.spellcheck = false;
  query.enterKeyHint = 'go';
  query.setAttribute('role', 'combobox');
  query.setAttribute('aria-autocomplete', 'list');
  query.setAttribute('aria-label', 'Поиск по редактору');
  query.setAttribute('aria-controls', 'fd-results');
  query.setAttribute('aria-expanded', 'true');
  const clear = button(line, 'close', 'Очистить запрос', () => {
    query.value = '';
    render();
    query.focus();
  });
  const entries = element('div', 'fd-results', finder);
  entries.id = 'fd-results';
  entries.setAttribute('role', 'listbox');
  entries.setAttribute('aria-label', 'Результаты');
  const footer = element('div', 'fd-finder-foot', finder);
  const count = element('span', '', footer);
  count.setAttribute('role', 'status');
  for (const [key, text] of [['↑ ↓','выбрать'], ['Enter','открыть'], ['Esc','закрыть']]) {
    const pair = element('span', 'fd-key', footer);
    element('kbd', '', pair, key);
    element('span', '', pair, text);
  }

  const toolFor = field => tools.get(field.tool === 'mount' ? 'passport' : field.tool);
  const clean = s => String(s || '').toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-яёіїє0-9%]+/gi, ' ')
    .trim();

  function loadList(name) {
    const raw = read(name, []);
    if (!Array.isArray(raw)) return [];
    return Array.from(new Set(raw.filter(k => tools.has(k))));
  }

  let pinned = loadList('pins');
  let recent = loadList('recent');
  let results = [];
  let rows = [];
  let selected = -1;
  let mode = 'all';
  let scope = null;
  let activeTask;
  let position = 0;
  const catalog = [];
  const actions = new Map();

  function register(kind, label, icon, detail, keywords, go, owner, extra) {
    const record = {
      kind, label, icon, detail, go, owner, extra,
      title: clean(label),
      keys: clean(keywords.join(' ')),
      all: clean([label, detail, ...keywords, extra].join(' '))
    };
    catalog.push(record);
    return record;
  }

  for (const t of tools.values()) {
    const group = groups.get(t.group);
    const rec = register('Инструменты', t.label, t.icon, t.description,
      [t.id, ...t.keywords, group.label], () => openTool(t.id), t, group.label);
    actions.set(t.id, rec);
    t.tabs?.forEach((label, index) => {
      register('Разделы', label, t.icon, t.label + ' · ' + group.label,
        t.keywords, () => openTool(t.id, index), t);
    });
  }

  for (const f of fields.values()) {
    const tool = toolFor(f);
    if (!tool) continue;
    const sub = f.tool === 'mount' ? 'Паспарту' : tool.tabs?.[Number(f.tab)];
    const location = [tool.label, sub].filter(Boolean).join(' / ');
    register('Настройки', f.label, tool.icon, f.hint,
      [f.id, ...f.keywords, location], () => gotoField(f.id), tool, location);
  }

  for (const id of ['films', 'pins']) {
    const g = groups.get(id);
    const label = id === 'films' ? 'Каталог плёнок' : 'Мои инструменты';
    const hint = id === 'films' ? 'Выбор плёнки и её интенсивности' : 'Закреплённые и недавние инструменты';
    register('Рабочий стол', label, g.icon, hint, g.keywords, () => openGroup(id));
  }

  const commands = [
    ['btnHeaderUpload', 'open', 'Открыть фото', 'Выбрать снимок с устройства', 'файл импорт загрузить'],
    ['btnCenterUploadRaw', 'raw', 'Открыть RAW', 'Выбрать цифровой негатив', 'raf dng nef cr2 arw'],
    ['btnExport', 'export', 'Экспорт', 'Сохранить обработанный снимок', 'скачать jpg jpeg png'],
    ['btnSavePreset', 'save', 'Сохранить пресет', 'Запомнить настройки обработки', 'рецепт профиль'],
    ['quickCrop', 'crop', 'Кадрировать', 'Выбрать границы кадра и пропорции', 'обрезать размер поворот'],
    ['focusMode', 'expand', 'Режим просмотра', 'Скрыть или вернуть рабочие панели', 'полный экран фокус']
  ];
  for (const [id, icon, label, info, synonyms] of commands) {
    const target = desk.by(id);
    if (!target) continue;
    register('Рабочий стол', label, icon, info, [synonyms], () => target.click());
  }

  function tasksReady(task) {
    return task.steps.every(step => usable(toolFor(fields.get(step.field))));
  }

  const guides = DeskRoutes.map(task => {
    const entry = register('По задаче', task.title, task.icon, task.summary,
      task.keywords, () => start(task), null, task.steps.length + ' шаг.');
    entry.task = task;
    return entry;
  });

  function relevant(row) {
    if (row.owner && !usable(row.owner)) return false;
    if (row.task && !tasksReady(row.task)) return false;
    if (mode === 'guide') return !!row.task;
    if (scope) return row.owner?.id === scope && row !== actions.get(scope);
    return true;
  }

  function score(item, text, parts) {
    if (item.title === text) return 200;
    if (item.title.startsWith(text)) return 150;
    if (item.title.includes(text)) return 120;
    if (item.keys.includes(text)) return 100;
    let weight = 0;
    for (const part of parts) {
      if (!item.all.includes(part)) return -1;
      if (item.title.includes(part)) weight += 8;
      else if (item.keys.includes(part)) weight += 3;
      else weight += 1;
    }
    return weight;
  }

  function matches(text) {
    if (!text) {
      if (mode === 'guide') return guides.filter(relevant);
      if (scope) {
        const subset = catalog.filter(relevant);
        return subset.length ? subset : [actions.get(scope)].filter(Boolean);
      }
      const top = [...new Set([...pinned, ...recent])].map(id => actions.get(id)).filter(relevant);
      const rest = catalog.filter(row =>
        (row.kind === 'Рабочий стол' || row.kind === 'Инструменты') &&
        !top.includes(row) && relevant(row)
      );
      return top.concat(rest);
    }
    const tokens = text.split(' ');
    return catalog.filter(relevant)
      .map(item => ({item, weight: score(item, text, tokens)}))
      .filter(hit => hit.weight >= 0)
      .sort((a,b) => b.weight - a.weight)
      .map(hit => hit.item);
  }

  function choose(index) {
    const hit = results[index];
    if (!hit) return;
    finder.close();
    hit.go();
  }

  function select(index, scroll = true) {
    if (!rows.length) return;
    const next = (index + rows.length) % rows.length;
    if (selected >= 0 && rows[selected]) rows[selected].setAttribute('aria-selected', 'false');
    selected = next;
    const row = rows[selected];
    row.setAttribute('aria-selected', 'true');
    query.setAttribute('aria-activedescendant', row.id);
    if (!scroll) return;
    const area = entries.getBoundingClientRect();
    const rect = row.getBoundingClientRect();
    if (rect.top < area.top) entries.scrollTop += rect.top - area.top - 4;
    if (rect.bottom > area.bottom) entries.scrollTop += rect.bottom - area.bottom + 4;
  }

  function render() {
    const text = clean(query.value);
    clear.hidden = !query.value;
    results = matches(text);
    entries.replaceChildren();
    entries.scrollTop = 0;
    query.removeAttribute('aria-activedescendant');
    selected = -1;
    count.textContent = 'Найдено — ' + results.length;
    if (scope && !text) {
      element('p', 'fd-lead', entries, tools.get(scope).description);
    }
    if (!results.length) {
      const empty = element('div', 'fd-zero', entries);
      empty.append(DeskIcon('find'));
      element('strong', '', empty, 'Совпадений нет');
      element('p', '', empty, scope ? 'Вернись к общему поиску или измени запрос.' :
        'Попробуй «зерно», «туман» или «оптика». Проявка RAW доступна после загрузки негатива.');
    }
    const list = document.createDocumentFragment();
    rows = results.map((item, i) => {
      const row = element('div', 'fd-hit', list);
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', 'false');
      row.id = 'fd-hit-' + i;
      row.append(DeskIcon(item.icon));
      const copy = element('div', 'fd-hit-copy', row);
      const head = element('div', 'fd-hit-top', copy);
      element('strong', '', head, item.label);
      element('span', '', head, item.extra || item.kind);
      element('p', '', copy, item.detail);
      row.append(DeskIcon('next'));
      row.addEventListener('pointermove', e => {
        if (e.pointerType === 'mouse' && i !== selected) select(i, false);
      });
      row.addEventListener('click', () => choose(i));
      return row;
    });
    entries.append(list);
    select(0, false);
  }

  function show(next, options) {
    mode = next;
    scope = options?.tool && tools.has(options.tool) ? options.tool : null;
    title.textContent = scope ? tools.get(scope).label :
      mode === 'guide' ? 'По задаче' : 'Найти в редакторе';
    back.hidden = !scope && mode === 'all';
    guide.hidden = !!scope || mode === 'guide';
    query.placeholder = scope ? 'Фильтр настроек' :
      mode === 'guide' ? 'Туман, портрет, ночь…' : 'Инструмент, настройка или задача…';
    query.value = '';
    render();
    if (!finder.open) finder.showModal();
    query.focus({preventScroll: true});
  }

  query.addEventListener('input', render);
  finder.addEventListener('keydown', event => {
    event.stopPropagation();
    if (event.isComposing || event.target !== query) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      select(selected + (event.key === 'ArrowDown' ? 1 : -1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      choose(selected);
    }
  });
  finder.addEventListener('click', e => {
    if (e.target !== finder) return;
    const rect = finder.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom) finder.close();
  });
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.isComposing || e.repeat || e.altKey || !root.offsetWidth) return;
    if (e.target.closest('dialog,textarea,select,input:not([type=range]),[contenteditable=true]')) return;
    if (document.querySelector('dialog[open],.save-preset-overlay.visible,.crop-overlay.visible,.crop-overlay.active')) return;
    if (e.key !== '/' && !((e.ctrlKey || e.metaKey) && e.code === 'KeyK')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    show('all');
  }, true);
  on('find', options => show('all', options));
  on('guide', () => show('guide'));

  function paintSaved() {
    saved.replaceChildren();
    const launch = button(saved, 'guide', 'По задаче', () => show('guide'), true, 'fd-discover');
    launch.append(DeskIcon('next'));
    const head = element('div', 'fd-saved-label', saved);
    element('h3', '', head, 'Закреплённые');
    element('span', '', head, String(pinned.length).padStart(2, '0'));
    if (!pinned.length) {
      const hint = element('div', 'fd-pin-hint', saved);
      hint.append(DeskIcon('pin'));
      element('p', '', hint, 'Нажми на значок булавки в заголовке раздела, чтобы добавить сюда открытый инструмент.');
    }
    function row(id, isPinned) {
      const tool = tools.get(id);
      const wrap = element('div', 'fd-saved-entry', saved);
      const jump = button(wrap, tool.icon, tool.label, () => openTool(id), true, 'fd-jump');
      jump.disabled = !usable(tool);
      jump.title = jump.disabled ? 'Сначала открой RAW' : tool.description;
      const action = button(wrap, isPinned ? 'close' : 'pin',
        (isPinned ? 'Открепить ' : 'Закрепить ') + tool.label, () => togglePin(id));
      action.classList.add('fd-quick-pin');
    }
    pinned.forEach(id => row(id, true));
    const last = recent.filter(id => !pinned.includes(id));
    if (!last.length) return;
    const bar = element('div', 'fd-saved-label', saved);
    element('h3', '', bar, 'Недавние');
    button(bar, null, 'Очистить', () => {
      recent = [];
      write('recent', recent);
      paintSaved();
    }, true, 'fd-clear-history');
    last.forEach(id => row(id, false));
  }

  function togglePin(id) {
    if (!tools.has(id)) return;
    const wasPinned = pinned.includes(id);
    pinned = wasPinned ? pinned.filter(key => key !== id) : [id, ...pinned];
    write('pins', pinned);
    send('pins', pinned);
    if (desk.active === 'pins') paintSaved();
    showToast(wasPinned ? 'Откреплено · ' + tools.get(id).label : 'В «Моих» · ' + tools.get(id).label);
  }

  on('pin', togglePin);
  function remember(id) {
    if (!tools.has(id) || recent[0] === id) return;
    recent = [id, ...recent.filter(key => key !== id)].slice(0, 8);
    write('recent', recent);
  }

  on('tool', id => {
    if (id === 'pins') paintSaved();
    else remember(id);
  });

  // При прокрутке в историю попадает тот блок, в котором меняли параметр.
  const recordInteraction = event => {
    const owner = event.target.closest('[data-fd-tool]');
    if (owner) remember(owner.dataset.fdTool);
  };
  desk.controls.addEventListener('change', recordInteraction);
  desk.controls.addEventListener('click', event => {
    if (event.target.closest('button,[role=button]')) recordInteraction(event);
  });

  // Маршрут живёт в боковой панели и никогда не перекрывает изображение.
  desk.saved.before(steps);
  const track = element('div', 'fd-step-bar', steps);
  const prev = button(track, 'prev', 'Предыдущий шаг', () => stepTo(position - 1));
  const details = button(track, null, 'Показать пояснение', () => expand(note.hidden), false, 'fd-step-label');
  const number = element('span', 'fd-step-index', details);
  const caption = element('strong', '', details);
  const next = button(track, 'next', 'Следующий шаг', () => {
    if (position === activeTask.steps.length - 1) stop();
    else stepTo(position + 1);
  });
  button(track, 'close', 'Закончить подсказки', stop);
  const note = element('p', 'fd-step-note', steps);
  note.id = 'fd-note';
  details.setAttribute('aria-controls', note.id);
  note.setAttribute('aria-live', 'polite');

  function expand(open) {
    note.hidden = !open;
    details.setAttribute('aria-expanded', String(open));
    details.setAttribute('aria-label', caption.textContent + (open ? '. Скрыть пояснение' : '. Показать пояснение'));
  }

  function stop() {
    activeTask = null;
    steps.hidden = true;
  }

  function start(task) {
    activeTask = task;
    stepTo(0);
  }

  function stepTo(index) {
    const entry = activeTask?.steps[index];
    if (!entry) return;
    position = index;
    steps.hidden = false;
    prev.disabled = index === 0;
    const end = index === activeTask.steps.length - 1;
    next.replaceChildren(DeskIcon(end ? 'check' : 'next'));
    next.title = end ? 'Завершить' : 'Следующий шаг';
    next.setAttribute('aria-label', next.title);
    number.textContent = (index + 1) + '/' + activeTask.steps.length;
    caption.textContent = entry.caption;
    details.title = activeTask.title + ' · ' + entry.note;
    note.textContent = entry.note;
    expand(desk.mode !== 'side' && window.innerHeight > 630);
    gotoField(entry.field);
  }

  on('tool', id => {
    if (!activeTask) return;
    const item = fields.get(activeTask.steps[position].field);
    if (toolFor(item).id !== id) stop();
  });
  on('file', stop);
  desk.search.title = 'Найти в редакторе · Ctrl + K';
})(PhotoDesk);