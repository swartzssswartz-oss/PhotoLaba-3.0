// Библиотека серий конструктора. Примерка не меняет проект и его историю.
const PrintShelf = (() => {
  'use strict';

  const groups = [
    ['issue2', 'Выпуск II'],
    ['editions', 'Выпуск I'],
    ['solo', 'Один снимок'],
    ['montage', 'Монтаж'],
    ['book', 'Фотокниги'],
    ['archive', 'Архив']
  ];
  const names = new Map(groups);
  const layouts = new Map();
  const chips = new Map();
  // Чередуем цвет, набор и фотомонтаж в общей витрине.
  // Во вкладках каждой группы сохраняем порядок каталога.
  const editions = EditionLayout.catalog;
  const hanging = [
    'indigo', 'departure', 'fault',
    'under', 'passing', 'sieve',
    'flight', 'room', 'intermission',
    'redshift', 'score', 'unseen',
    'reverse', 'number', 'thread',
    'table', 'index', 'sight',
    'turn', 'explain'
  ];
  // Порядок рисунков соответствует номерам фотографий в макете.
  const studies = new Map(Object.entries({
    anemometer: [0],
    highwater: [1, 6],
    runoff: [2, 7, 0, 5, 3],
    overnight: [3, 6, 1],
    interlace: [4, 0],
    floorplan: [2],
    emulsion: [6, 7],
    overcast: [1],
    passage: [7, 4, 5, 0],
    softfocus: [3],
    delayline: [4, 7, 5],
    pearls: [0, 1],
    sundial: [5],
    dayroom: [4, 5, 7, 6],
    forking: [6, 2],
    counterproof: [0],
    lookout: [1, 7, 3],
    circulation: [5, 2, 7, 6],
    claret: [7, 4],
    verb: [0, 4, 3, 7, 1],
    floodlight: [6],
    skim: [3, 2],
    insidevoice: [1, 0, 7, 4, 5],
    slope: [2]
  }));

  const proofs = new Map(hanging.map((key,i) => [key,i]));
  const archive = TPL.map(item => ({
    ...item,
    group: 'archive'
  }));
  const allItems = [...editions, ...archive];
  const lookup = new Map(allItems.map(t => [t.key, t]));
  const fmt = n => String(n).padStart(2, '0');
  const safe = text => String(text ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);

  let group = 'issue2';
  let printInk = 'recipe';
  let format = 'all';
  let selected = null;
  let current = 0;
  let mode = 'spread';
  let using = 'diagram';
  let picked = [];
  let existing = [];
  let sourceOrder = [];
  let paper = 'original';
  let returnTo;
  let savedScroll = 0;
  let serial = 0;
  let loading = false;
  let observer;
  let view;
  let pending = false;
  let lastItem;

  function named(item, palette, preview = false) {
    if (item.group === 'archive') {
      const state = composeSeries(item);
      let order = 0;
      for (const l of state.L) {
        if (l.t === 'slot') l.photoIndex = ++order;
      }
      return state;
    }
    return EditionLayout.compose(
      item,
      palette,
      preview ? 'demo_' + item.key : nid()
    );
  }

  function proof(item, tone = 'original') {
    const key = item.key + '/' + tone;
    if (!layouts.has(key)) {
      const palette = item.palette;
      const ink = tone === 'inverse' && palette
        ? {...palette, paper: palette.ink, ink: palette.paper}
        : palette;
      const state = named(item, ink, true);
      state.study = proofs.get(item.key) ?? archive.indexOf(item);
      if (item.issue === 2) state.studies = studies.get(item.key);
      layouts.set(key, state);
    }
    return layouts.get(key);
  }

  function count(item) {
    if (item.slots) return item.slots;
    return proof(item).L.filter(l => l.t === 'slot').length;
  }

  let sourceLimit = 0;
  const limit = () => sourceLimit || (sourceLimit = Math.max(...allItems.map(count)));

  function listed(key) {
    const items = allItems.filter(t =>
      (key === 'issue2' ? t.issue === 2 :
        key === 'editions' ? t.issue === 1 : key === t.group) &&
      (format === 'all' || t.fmt === format)
    );
    if (key === 'editions') {
      items.sort((a,b) => (proofs.get(a.key) ?? Infinity) - (proofs.get(b.key) ?? Infinity));
    }
    return items;
  }

  function currentSources() {
    const list = [];
    const known = new Set();
    for (const l of S.L) {
      if (l.t !== 'img' || l.hidden || !A[l.a] || known.has(l.a)) continue;
      list.push({
        a: l.a,
        src: A[l.a],
        iw: l.iw,
        ih: l.ih,
        meta: l.meta,
        filename: l.filename || 'Фото ' + fmt(list.length + 1)
      });
      known.add(l.a);
      if (list.length === limit()) break;
    }
    return list;
  }

  // Тоновые клинья для пустых рамок. Это графика интерфейса,
  // она не добавляется в документ и не попадает в печать.
  function sample(i) {
    const key = i % 6;
    if (chips.has(key)) return chips.get(key);
    const cv = document.createElement('canvas');
    cv.width = 680;
    cv.height = 600;
    const ctx = cv.getContext('2d');
    const stops = [
      ['#afbbc3', '#e4e2da', '#88887f', '#30363e'],
      ['#464950', '#8a918d', '#20232b', '#13161d'],
      ['#c5b5a6', '#b5a899', '#50423c', '#272121'],
      ['#747784', '#a7b1ba', '#263549', '#111926'],
      ['#717976', '#e2dbcf', '#676253', '#222420'],
      ['#74767c', '#ced3d5', '#71737c', '#38353a']
    ][key];
    const g = ctx.createLinearGradient(0, 0, 440, 570);
    stops.forEach((c, n) => g.addColorStop(n / 3, c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 680, 600);
    ctx.save();
    ctx.translate(340, 300);
    ctx.rotate([-.21, .8, -.62, .23, .12, -.39][key]);
    const width = [33, 53, 14, 120, 73, 24][key];
    const smooth = key % 2;
    for (let x = -510; x < 510; x += width) {
      const gap = (x + 510) / 1020;
      const h = Math.cos(gap * 3.8 + key) * 115;
      ctx.fillStyle = 'rgba(7,10,14,' + (.08 + .55 * gap) + ')';
      ctx.fillRect(x, h - 82, width * .69, 600);
      ctx.fillStyle = 'rgba(253,250,238,' + (.18 + .21 * gap) + ')';
      ctx.fillRect(x, -510, width * (smooth ? .89 : .28), h + 426);
      ctx.fillStyle = stops[3];
      ctx.fillRect(x, h + 161, width, 340);
    }
    ctx.restore();
    const pixels = ctx.getImageData(0, 0, 680, 600);
    const data = pixels.data;
    let state = 5527 + key;
    for (let j = 0; j < data.length; j += 4) {
      state = Math.imul(48271, state) | 0;
      const d = (state / 2147483648) * 21;
      data[j] += d;
      data[j + 1] += d;
      data[j + 2] += d;
    }
    ctx.putImageData(pixels, 0, 0);
    chips.set(key, cv);
    return cv;
  }

  // Карточки каталога и подробный просмотр используют один способ обрезки.
  function renderPage(state, i, width, images = []) {
    const cv = document.createElement('canvas');
    const h = FM[state.fmt];
    cv.width = width;
    cv.height = Math.round(width * h / W);
    const ctx = cv.getContext('2d');
    ctx.scale(width / W, cv.height / h);
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = state.bg[i];
    ctx.fillRect(0, 0, W, h);

    for (const layer of state.L) {
      if (layer.hidden) continue;
      if (!layer.r && (
        layer.x >= (i + 1) * W ||
        layer.x + layer.w <= i * W
      )) continue;

      let im = null;
      if (layer.t === 'slot') {
        const ord = (layer.photoIndex || 1) - 1;
        im = images[ord]?.thumb;
        if (!im && !images.length) {
          im = state.studies
            ? EditionStudies.get(state.studies[ord] ?? ord)
            : sample(ord + state.study);
        }
      }
      Edition.ink(ctx, i, layer, im);
    }
    cv.setAttribute('aria-hidden', 'true');
    return cv;
  }

  function images() {
    return using === 'diagram' ? [] : sourceOrder;
  }

  function poster(item) {
    const state = proof(item);
    const length = state.n;
    const pages = length < 4 ? [0, 1] : [0, 1, 2];
    const width = state.fmt === '16:9' || state.fmt === '3:2' ? 388 : 236;
    const box = document.createElement('div');
    box.className = 'ed-paper';
    const frames = width > 300 ? [0, 1] : pages;

    for (const i of frames) {
      if (i >= length) break;
      const cv = renderPage(state, i, width, images());
      box.append(cv);
    }
    return box;
  }

  function stopObserver() {
    observer?.disconnect();
    observer = null;
  }

  // Наведение листает серию, клик по ней по-прежнему открывает разворот.
  // Выводим только один дополнительный холст и только при смене страницы.
  function browse(el, item) {
    const state = proof(item);
    const pages = state.n;
    const meter = document.createElement('span');
    meter.className = 'ed-ticks';
    meter.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < pages; i++) {
      meter.append(document.createElement('i'));
    }
    el.append(meter);
    el.classList.add('ed-turn');
    let focus;
    let frame;
    let index = -1;
    let next = -1;

    function reset() {
      cancelAnimationFrame(frame);
      focus?.remove();
      focus = null;
      el.classList.remove('ed-peek');
      if (index >= 0) meter.children[index].classList.remove('ed-now');
      index = next = -1;
    }

    function show() {
      frame = 0;
      if (!el.isConnected || next < 0 || next === index) return;
      const size = Math.min(760, Math.ceil(
        el.clientHeight * W / FM[state.fmt] * Math.min(devicePixelRatio || 1, 2)
      ));
      const canvas = renderPage(state, next, Math.max(224, size), images());
      canvas.className = 'ed-inspect';
      if (index !== -1) meter.children[index].classList.remove('ed-now');
      index = next;
      meter.children[index].classList.add('ed-now');
      if (focus) focus.replaceWith(canvas);
      else el.append(canvas);
      focus = canvas;
      el.classList.add('ed-peek');
    }

    el.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || loading) return;
      const rect = el.getBoundingClientRect();
      const ratio = (event.clientX - rect.left) / rect.width;
      next = Math.max(0, Math.min(pages - 1, Math.floor(ratio * pages)));
      if (!frame && next !== index) frame = requestAnimationFrame(show);
    });
    el.addEventListener('pointerleave', () => {
      reset();
      frame = 0;
    });
  }

  function drawCard(el) {
    if (!el.isConnected) return;
    const item = lookup.get(el.dataset.poster);
    if (el.querySelector('.ed-paper')) return;
    el.replaceChildren(poster(item));
    if (item.issue === 2) browse(el, item);
    observer?.unobserve(el);
  }

  function lazyPosters() {
    stopObserver();
    const boxes = view.querySelectorAll('[data-poster]');
    if (!('IntersectionObserver' in window)) {
      boxes.forEach(drawCard);
      return;
    }
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) drawCard(entry.target);
      }
    }, {
      root: view.querySelector('.ed-list'),
      rootMargin: '200px 0px'
    });
    boxes.forEach(el => observer.observe(el));
  }

  function projectIsUsed() {
    return S.L.length > 0 ||
      S.n !== 3 ||
      S.fmt !== '4:5' ||
      S.bg.some(bg => bg !== BG) ||
      S.numbers ||
      S.layout ||
      S.output;
  }

  function shell(markup, kind) {
    stopObserver();
    showModal(`
      <div class="ed-shade modal-backdrop" data-dismiss="1">
        <section
          class="ed-library ${kind}"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ed-title"
          tabindex="-1"
        >
          ${markup}
          <input type="file" accept="image/*" multiple hidden data-files>
        </section>
      </div>
    `);
    view = document.querySelector('.ed-library');
    view.addEventListener('click', click);
    view.addEventListener('change', change);
    view.addEventListener('keydown', keys);
    view.focus({preventScroll: true});
  }

  function importControls() {
    return `
      <div class="ed-import">
        <label>
          <span class="ed-sr">Фотографии для просмотра</span>
          <select data-choose aria-label="Фотографии для просмотра">
            <option value="diagram">Схемы</option>
            ${existing.length ? '<option value="existing">Из проекта · ' + existing.length + '</option>' : ''}
            ${picked.length ? '<option value="picked">Выбранные · ' + picked.length + '</option>' : ''}
          </select>
        </label>
        <button data-ed="pick" class="ed-pick">
          <span aria-hidden="true">＋</span> Свои фото
        </button>
      </div>
    `;
  }

  function announce(message) {
    const status = view?.querySelector('.ed-message');
    if (status) status.textContent = message;
  }

  function importState() {
    view.querySelector('[data-choose]').value = using;
    if (loading) {
      announce('Готовим фотографии…');
      view.querySelectorAll('button,select').forEach(b => {
        if (b.dataset.modal !== 'close') b.disabled = true;
      });
    }
  }

  function card(item) {
    const sourceCount = count(item);
    return `
      <button class="ed-card" data-template-card="${item.key}">
        <span class="ed-visual" data-poster="${item.key}"></span>
        <span class="ed-line">
          <strong>${safe(item.name)}</strong>
          <span class="ed-arrow" aria-hidden="true">↗</span>
        </span>
        <span class="ed-spec">
          ${item.fmt} <i></i> ${item.slides.length} стр. <i></i> ${sourceCount} фото
        </span>
        <span class="ed-summary">${safe(item.desc)}</span>
      </button>
    `;
  }

  function library(reset = false) {
    if (reset) savedScroll = 0;
    selected = null;
    pending = false;
    const items = listed(group);
    const formats = [...new Set(allItems.map(t => t.fmt))];

    shell(`
      <div class="ed-top">
        <h2 id="ed-title">Шаблоны</h2>
        ${group === 'issue2' ? '<span class="ed-issue">Оптическая печать</span>' : ''}
        ${importControls()}
        <button data-modal="close" class="ed-exit" aria-label="Закрыть">×</button>
      </div>
      <div class="ed-bar">
        <div class="ed-filter" aria-label="Коллекции">
          ${groups.map(([key, label]) => `
            <button data-group="${key}" aria-pressed="${key === group}">
              ${label} <small>${listed(key).length}</small>
            </button>
          `).join('')}
        </div>
        <select aria-label="Формат" data-format>
          <option value="all">Все форматы</option>
          ${formats.map(name => '<option>' + name + '</option>').join('')}
        </select>
      </div>
      <div class="ed-list">
        <div class="ed-cards">
          ${items.map(card).join('')}
        </div>
        ${items.length ? '' : `
          <div class="ed-empty">
            <p>В этой подборке нет страниц такого формата.</p>
            <button data-ed="showall">Сбросить фильтры</button>
          </div>
        `}
      </div>
      <div class="ed-status">
        <span class="ed-message" role="status">${using === 'diagram'
          ? group === 'issue2'
            ? 'Веди мышью по обложке, чтобы листать. В макет попадут только твои фото.'
            : 'Графика обозначает фотозоны. В макет попадут только твои снимки.'
          : 'Для примерки используются первые снимки по порядку. Можно поменять их местами.'}</span>
      </div>
    `, 'ed-catalog');

    view.querySelector('[data-format]').value = format;
    view.querySelector('.ed-list').scrollTop = savedScroll;
    importState();
    lazyPosters();
    if (lastItem && !reset) {
      const card = view.querySelector('[data-template-card="' + lastItem + '"]');
      card?.focus({preventScroll: true});
    }
  }

  function opening() {
    returnTo = document.activeElement;
    existing = currentSources();
    using = 'diagram';
    picked = [];
    sourceOrder = [];
    lastItem = null;
    library(true);
  }

  function currentProof() {
    return PrintInks.variant(proof(selected, paper), printInk);
  }

  function drawSpread() {
    const host = view.querySelector('.ed-view');
    const state = currentProof();
    const all = mode === 'spread';
    const total = all ? state.n : 1;
    const pageHeight = FM[state.fmt];
    const rect = host.getBoundingClientRect();
    const max = Math.max(90, rect.height - 20);
    const available = Math.max(80, rect.width - 20);
    const gap = 5;
    const width = Math.max(1, Math.floor(Math.min(
      (available - gap * (total - 1)) / total,
      max * W / pageHeight
    )));
    const pixels = Math.min(
      1500,
      Math.max(180, Math.ceil(width * Math.min(devicePixelRatio || 1, 2)))
    );

    const strip = document.createElement('div');
    strip.className = 'ed-proof';
    strip.style.setProperty('--paper-width', width + 'px');
    strip.style.gap = gap + 'px';
    for (let j = 0; j < total; j++) {
      const index = all ? j : current;
      const frame = document.createElement('button');
      frame.type = 'button';
      frame.dataset.ed = 'page';
      frame.dataset.index = index;
      frame.setAttribute('aria-label', all
        ? 'Увеличить страницу ' + (index + 1)
        : 'Показать всю серию'
      );
      frame.append(renderPage(state, index, pixels, images()));
      strip.append(frame);
    }
    host.replaceChildren(strip);
    view.querySelector('[data-ed="spread"]').setAttribute('aria-pressed', String(all));
    view.querySelectorAll('.ed-folio').forEach((b, i) =>
      b.setAttribute('aria-pressed', String(i === current && !all))
    );
    view.querySelector('.ed-counter').textContent = all
      ? state.n + ' стр.'
      : fmt(current + 1) + ' / ' + fmt(state.n);
  }

  function inputRows() {
    const n = count(selected);
    if (!images().length) return '';
    const rows = sourceOrder.map((asset, i) => `
      <li>
        <b>${i < n ? fmt(i + 1) : '–'}</b>
        <span>${safe(asset.filename)}</span>
        <button data-ed="earlier" data-index="${i}" aria-label="Переместить выше" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button data-ed="later" data-index="${i}" aria-label="Переместить ниже" ${i === sourceOrder.length - 1 ? 'disabled' : ''}>↓</button>
      </li>
    `).join('');
    return '<ol class="ed-inputs">' + rows + '</ol>';
  }

  function instructions() {
    const total = count(selected);
    const filled = Math.min(images().length, total);
    if (!filled) return 'В серии ' + total + ' фото. Добавить их можно и после выбора шаблона.';
    if (filled < total) return 'Свободных фотозон осталось ' + (total - filled) + '.';
    if (images().length > filled) return 'Используются первые ' + filled + ' фото из списка.';
    return 'Заполнены все фотозоны.';
  }

  function inkColors(state) {
    const keys = new Set(state.L.filter(l => l.t === 'slot').map(l => l.tint));
    const strips = [];
    for (const key of keys) {
      const colors = PrintInks.colors(key);
      if (colors.length) strips.push(
        '<span style="background:linear-gradient(90deg,' + colors.join(',') + ')"></span>'
      );
    }
    return strips.join('');
  }

  function inkPicker(state) {
    const choices = [['recipe', 'По макету'], ...PrintInks.options];
    return `
      <label class="ed-print">
        <span>Краска фото</span>
        <select data-ink aria-label="Краска всех фото серии">
          ${choices.map(([key, title]) =>
            '<option value="' + key + '"' + (printInk === key ? ' selected' : '') +
            '>' + title + '</option>'
          ).join('')}
        </select>
        <span class="ed-print-colors" aria-hidden="true">${inkColors(state)}</span>
      </label>
    `;
  }

  let scaleObserver;
  function detail(item) {
    selected = item;
    const state = currentProof();
    const busy = projectIsUsed();
    const tones = item.palette;
    const swap = tones ? `
      <div class="ed-tone">
        <button data-ed="tone" aria-pressed="${paper === 'inverse'}">
          <i style="background:${tones.paper};border-color:${tones.ink}"></i>
          Поменять фон и текст
        </button>
      </div>
    ` : '';

    shell(`
      <div class="ed-top">
        <button data-ed="back" class="ed-back">← Шаблоны</button>
        ${importControls()}
        <button data-modal="close" class="ed-exit" aria-label="Закрыть">×</button>
      </div>
      <div class="ed-detail">
        <div class="ed-desk">
          <div class="ed-view"></div>
          <div class="ed-pages">
            <button data-ed="spread">Вся серия</button>
            ${state.bg.map((_, i) => `
              <button class="ed-folio" data-ed="zoom" data-index="${i}">${fmt(i + 1)}</button>
            `).join('')}
            <span class="ed-counter" aria-live="polite"></span>
          </div>
        </div>
        <aside class="ed-info">
          <div class="ed-intro">
            <div class="ed-spec">
              ${names.get(item.group)} <i></i> ${item.fmt} <i></i> ${count(item)} фото
            </div>
            <h2 id="ed-title">${safe(item.name)}</h2>
            <p>${safe(item.desc)}</p>
            ${swap}
            ${item.issue === 2 ? inkPicker(state) : ''}
            ${item.tip ? '<p class="ed-tip">' + safe(item.tip) + '</p>' : ''}
            ${inputRows()}
            <p aria-live="polite" class="ed-used">${instructions()}</p>
          </div>

          <div class="ed-apply">
            ${busy && item.group !== 'archive' ? `
              <button class="ed-primary" data-ed="append">Добавить в конец</button>
              ${S.fmt !== item.fmt ? '<small>Макет впишется в текущий формат с полями.</small>' : ''}
            ` : ''}
            ${busy ? `
              <button class="ed-replace" data-ed="replace">Заменить проект…</button>
              <div class="ed-warning" hidden>
                <p>Текущие страницы и история будут заменены. Несохранённые изменения пропадут.</p>
                <button data-ed="cancel">Отмена</button>
                <button data-modal="apply" class="ed-confirm">Заменить</button>
              </div>
            ` : '<button data-modal="apply" class="ed-primary">Применить серию</button>'}
          </div>
        </aside>
      </div>
      <div class="ed-status">
        <span class="ed-message" role="status">Нажми на страницу для увеличения. Стрелки ← → листают серию.</span>
      </div>
    `, 'ed-selection');

    scaleObserver?.disconnect();
    scaleObserver = new ResizeObserver(() => {
      if (selected && view?.isConnected) drawSpread();
    });
    scaleObserver.observe(view.querySelector('.ed-view'));
    importState();
    drawSpread();
  }

  function choose(key) {
    if (loading || !lookup.has(key)) return;
    savedScroll = view?.querySelector('.ed-list')?.scrollTop || 0;
    lastItem = key;
    current = 0;
    mode = 'spread';
    paper = 'original';
    printInk = 'recipe';
    pending = false;
    detail(lookup.get(key));
  }

  function back() {
    scaleObserver?.disconnect();
    library();
  }

  function redraw() {
    if (selected) {
      const scroller = view.querySelector('.ed-info');
      const top = scroller?.scrollTop || 0;
      pending = false;
      detail(selected);
      view.querySelector('.ed-info').scrollTop = top;
    } else {
      savedScroll = view.querySelector('.ed-list')?.scrollTop || 0;
      library();
    }
  }

  function move(index, direction) {
    const other = index + direction;
    if (!sourceOrder[other]) return;
    const [entry] = sourceOrder.splice(index, 1);
    sourceOrder.splice(other, 0, entry);
    redraw();
    const control = direction > 0 ? 'earlier' : 'later';
    view.querySelector(
      '[data-ed="' + control + '"][data-index="' + other + '"]'
    )?.focus();
  }

  // Временные уменьшенные версии остаются только в окне выбора.
  // Для проекта сохраняется исходное изображение с полным разрешением.
  async function decode(record) {
    if (record.thumb) return record;
    const src = record.src || await readPhoto(record.file);
    const image = await photoInfo(src);
    const k = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(image.naturalWidth * k));
    cv.height = Math.max(1, Math.round(image.naturalHeight * k));
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, cv.width, cv.height);
    record.iw = image.naturalWidth;
    record.ih = image.naturalHeight;
    record.thumb = cv;
    return record;
  }

  async function selectSource(type, list) {
    const tag = ++serial;
    const next = [];
    let failures = 0;
    loading = true;
    importState();

    for (const record of list.slice(0, limit())) {
      try {
        next.push(await decode(record));
      } catch {
        failures++;
      }
      if (tag !== serial) return;
    }

    if (tag !== serial) return;
    loading = false;
    if (next.length || type === 'diagram') {
      if (type === 'picked') picked = next;
      using = type;
      sourceOrder = next.slice();
    }
    redraw();
    if (failures) announce('Не удалось прочитать фото · ' + failures);
    else if (list.length > limit()) announce('Для примерки взяты первые ' + limit() + ' фото.');
  }

  function change(event) {
    const control = event.target;
    if (control.matches('[data-ink]')) {
      printInk = control.value;
      const swatch = view.querySelector('.ed-print-colors');
      swatch.innerHTML = inkColors(currentProof());
      drawSpread();
    } else if (control.matches('[data-format]')) {
      format = control.value;
      library(true);
    } else if (control.matches('[data-choose]')) {
      const kind = control.value;
      selectSource(kind, kind === 'existing' ? existing : kind === 'picked' ? picked : []);
    } else if (control.matches('[data-files]') && control.files?.length) {
      const list = Array.from(control.files, file => ({
        file,
        filename: file.name
      }));
      control.value = '';
      selectSource('picked', list);
    }
  }

  function showPage(index) {
    if (document.activeElement?.closest('.ed-proof')) {
      view.focus({preventScroll: true});
    }
    const n = selected.slides.length;
    current = (index + n) % n;
    mode = 'page';
    drawSpread();
  }

  function toggleWarning(on) {
    pending = on;
    view.querySelector('.ed-warning').hidden = !on;
    view.querySelector('.ed-replace').hidden = on;
    const add = view.querySelector('[data-ed="append"]');
    if (add) add.hidden = on;
    view.querySelector(on ? '[data-ed="cancel"]' : '.ed-replace').focus();
  }

  function click(event) {
    if (loading) return;
    const b = event.target.closest('button');
    if (!b) return;
    if (b.dataset.group) {
      group = b.dataset.group;
      library(true);
      view.querySelector('[data-group="' + group + '"]').focus();
      return;
    }

    const i = Number(b.dataset.index);
    switch (b.dataset.ed) {
      case 'showall':
        group = 'issue2';
        format = 'all';
        library(true);
        break;
      case 'pick':
        view.querySelector('[data-files]').click();
        break;
      case 'back':
        back();
        break;
      case 'tone':
        paper = paper === 'original' ? 'inverse' : 'original';
        redraw();
        view.querySelector('[data-ed="tone"]').focus();
        break;
      case 'earlier':
        move(i, -1);
        break;
      case 'later':
        move(i, 1);
        break;
      case 'page':
        view.focus({preventScroll: true});
        if (mode === 'spread') showPage(i);
        else {
          mode = 'spread';
          drawSpread();
        }
        break;
      case 'zoom':
        showPage(i);
        break;
      case 'spread':
        mode = 'spread';
        drawSpread();
        break;
      case 'append':
        apply(true);
        break;
      case 'replace':
        toggleWarning(true);
        break;
      case 'cancel':
        toggleWarning(false);
        break;
    }
  }

  function keys(event) {
    const key = event.key;
    if (key === 'Tab') {
      const controls = [...view.querySelectorAll('button:not(:disabled),select:not(:disabled)')]
        .filter(el => el.getClientRects().length);
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && (event.target === first || event.target === view)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && event.target === last) {
        event.preventDefault();
        first?.focus();
      }
      return;
    }
    if (event.target.matches('select') || !selected || loading) return;
    if (key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (pending) toggleWarning(false);
      else if (mode === 'page') {
        mode = 'spread';
        drawSpread();
      } else back();
    } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
      event.preventDefault();
      const dir = key === 'ArrowRight' ? 1 : -1;
      showPage(mode === 'spread' && dir === 1 ? 0 : current + dir);
    }
  }

  async function apply(append = false) {
    if (!selected || loading) return;
    if (!append && projectIsUsed() && !pending) {
      toggleWarning(true);
      return;
    }
    const run = ++serial;
    const choice = selected;
    const palette = choice.palette;
    const live = PrintInks.variant(named(choice, paper === 'inverse'
      ? {...palette, paper: palette.ink, ink: palette.paper}
      : palette), printInk);
    const assets = {};
    const pool = images().slice(0, count(choice));
    loading = true;
    importState();

    try {
      const frames = EditionLayout.firstSlots(live.L);
      for (const frame of frames) {
        const source = pool[frame.photoIndex - 1];
        if (!source) continue;
        const a = source.a || nid();
        assets[a] = source.src || await readPhoto(source.file);
        if (run !== serial) return;
        const data = {
          a,
          iw: source.iw,
          ih: source.ih,
          filename: source.filename,
          meta: source.meta || (source.file ? await Z.exif(source.file) : '')
        };
        if (run !== serial) return;
        EditionLayout.fill(live.L, frame, data);
      }
    } catch {
      if (run !== serial) return;
      loading = false;
      redraw();
      announce('Не удалось загрузить исходники. Проект остался без изменений.');
      return;
    }

    if (run !== serial) return;
    let index = 0;
    if (append) {
      index = EditionLayout.append(S, live, H());
      Object.assign(A, assets);
    } else {
      S = live;
      A = assets;
      hist = [];
      hi = -1;
      Edition.reset();
    }
    const blank = live.L.find(layer => layer.t === 'slot');
    sel = null;
    clip = null;
    zoomMode = 'auto';
    Z.resetView();
    push();
    closeModal();
    Z.jump(index);
    if (blank && blank.x < (index + 1) * W) {
      Z.select(blank);
      all();
    }
    $('#st').scrollTop = 0;
  }

  function dispose() {
    ++serial;
    loading = false;
    pending = false;
    stopObserver();
    scaleObserver?.disconnect();
    scaleObserver = null;
    selected = null;
    chips.clear();
    EditionStudies.clear();
    PrintInks.clear();
    layouts.clear();
    sourceOrder = [];
    picked = [];
    existing = [];
    view = null;
    if (returnTo?.isConnected) returnTo.focus({preventScroll: true});
    returnTo = null;
  }

  return {
    opening,
    choose,
    apply,
    dispose
  };
})();
