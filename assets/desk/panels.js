// Поведение коротких панелей и горизонтальных лент на узких экранах.
((desk) => {
  'use strict';
  const {root, shelf, button, by, q, all, pressed, reveal, on} = desk;
  const top = q('.fd-library-top', shelf);
  const input = by('findFilm');
  const searchRow = q('.findFilm', shelf);
  const strips = q('.fd-filter-strip', shelf);
  const cards = by('presetsList');
  const clear = by('clearFilm');
  const grid = q('.fd-grid-switch', top);
  const search = button(top, 'find', 'Поиск плёнки', () => {
    if (searchRow.hidden) toggleSearch(true, true);
    else {
      if (input.value) clear.click();
      toggleSearch(false);
      search.focus({preventScroll: true});
    }
  }, false, 'fd-film-search');
  top.insertBefore(search, by('btnSavePreset'));
  search.setAttribute('aria-controls', input.id);
  let isSearching = !!input.value;

  function toggleSearch(enabled, focus = false) {
    isSearching = enabled;
    const compact = desk.mobile;
    search.hidden = !compact;
    searchRow.hidden = compact && !enabled;
    shelf.classList.toggle('fd-lookup', compact && enabled);
    pressed(search, enabled);
    search.setAttribute('aria-expanded', String(!searchRow.hidden));
    const hint = enabled ? 'Закрыть поиск плёнки' : 'Поиск плёнки';
    search.setAttribute('aria-label', hint);
    search.title = hint;
    search.replaceChildren(DeskIcon(enabled ? 'close' : 'find'));
    if (focus) input.focus({preventScroll: true});
  }

  function viewActive() {
    const active = q('.stock-top [aria-pressed=true]', strips) || q('.tab-item.active', strips);
    reveal(strips, active, 8);
  }

  function centerFilm() {
    if (!cards.offsetHeight) return;
    const row = q('.preset-row.active', cards);
    if (!row) return;
    const bounds = cards.getBoundingClientRect();
    const item = row.getBoundingClientRect();
    if (item.top < bounds.top || item.bottom > bounds.bottom) {
      cards.scrollTop += item.top - bounds.top - (bounds.height - item.height) / 2;
    }
  }

  function syncSearch() {
    if (desk.mobile && !input.value && document.activeElement !== input) toggleSearch(false);
  }

  on('mode', () => {
    toggleSearch(!!input.value || document.activeElement === input);
    requestAnimationFrame(viewActive);
  });
  on('panels', info => {
    if (!info.filmsOpen) return;
    if (desk.mobile && !input.value && isSearching && document.activeElement !== input) {
      toggleSearch(false);
    }
    requestAnimationFrame(viewActive);
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (input.value) clear.click();
      else if (desk.mobile) {
        toggleSearch(false);
        search.focus({preventScroll:true});
      }
    }
    if (e.key === 'Enter') {
      const first = q('.preset-row:not([hidden]) .stock-choose', cards);
      if (first) {
        e.preventDefault();
        first.focus({preventScroll:true});
        cards.scrollTop = 0;
      }
    }
  });
  strips.addEventListener('click', () => requestAnimationFrame(() => {
    syncSearch();
    viewActive();
  }));
  grid.addEventListener('click', () => requestAnimationFrame(centerFilm));
  cards.addEventListener('keydown', e => {
    const item = e.target.closest('.stock-choose');
    if (!item || e.altKey || e.metaKey || e.ctrlKey) return;
    const keys = ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'];
    if (!keys.includes(e.key)) return;
    const cells = all('.stock-choose', cards).filter(node => node.offsetWidth);
    const at = cells.indexOf(item);
    if (at < 0) return;
    const firstRow = cells[0].closest('.stock-row');
    const across = cells.findIndex(node => node.closest('.stock-row').offsetTop > firstRow.offsetTop + 1);
    const pitch = across < 1 ? cells.length : across;
    const moves = {
      ArrowLeft: -1, ArrowRight: 1,
      ArrowUp: -pitch, ArrowDown: pitch,
      Home: -at, End: cells.length - at - 1
    };
    const dest = desk.clamp(at + moves[e.key], 0, cells.length - 1);
    e.preventDefault();
    e.stopPropagation();
    cells[dest].focus({preventScroll:true});
    const cell = cells[dest].closest('.stock-row').getBoundingClientRect();
    const viewport = cards.getBoundingClientRect();
    if (cell.bottom > viewport.bottom) cards.scrollTop += cell.bottom - viewport.bottom + 5;
    else if (cell.top < viewport.top) cards.scrollTop += cell.top - viewport.top - 5;
  });
  toggleSearch(isSearching);
  const findCurrent = q('.fd-current');
  findCurrent.addEventListener('click', () => requestAnimationFrame(centerFilm));
  q('.fd-films-toggle').addEventListener('click', () => requestAnimationFrame(centerFilm));

  // Видимость продолжения ленты пересчитывается только при изменении её
  // размеров или прокрутке. Не подписываемся на каждый кадр проявки.
  function follow(strip) {
    if (!strip) return;
    let queued = 0;
    const update = () => {
      queued = 0;
      const overflow = strip.scrollWidth - strip.clientWidth;
      const offset = strip.scrollLeft;
      strip.classList.toggle('fd-over-left', offset > 2);
      strip.classList.toggle('fd-over-right', overflow - offset > 2);
    };
    const schedule = () => {
      if (!queued) queued = requestAnimationFrame(update);
    };
    strip.addEventListener('scroll', schedule, {passive:true});
    strip.addEventListener('focusin', e => reveal(strip, e.target, 12));
    new ResizeObserver(schedule).observe(strip);
    new MutationObserver(schedule).observe(strip, {childList:true});
    schedule();
  }
  [desk.rail, strips].forEach(follow);

  const raw = by('rawPanel');
  const refresh = () => {
    if (desk.active === 'pins') desk.send('tool', 'pins');
  };
  new MutationObserver(refresh).observe(raw, {attributes:true, attributeFilter:['hidden']});
})(PhotoDesk);
