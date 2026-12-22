// СВЕМА ЛАБ / наборный разворот. Вне начальной страницы не рендерим.
(() => {
  'use strict';

  const home = document.getElementById('landingPage');
  if (!home) return;

  const find = selector => home.querySelector(selector);
  const button = find('#dropZone');
  const raw = find('#btnLandingUploadRaw');
  const layout = find('.lab-zine .lab-actions a');
  const resume = find('#resume');
  const history = find('.press-history');
  const expand = find('#posterExpand');
  const guide = find('#pressGuide');
  const shortcuts = find('#pressShortcuts');
  const loading = find('.press-progress');
  const label = find('.press-progress-label');
  const overlay = document.getElementById('uploadOverlay');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const visible = () => Boolean(
    home.offsetWidth &&
    home.offsetHeight &&
    !document.hidden
  );

  // Независимые пружины. Состояние не сбрасывается, если мышь
  // пересекает границу между разворотами во время движения.
  class Spring {
    constructor(rate) {
      this.rate = rate;
      this.value = 0;
      this.velocity = 0;
      this.target = 0;
    }

    settle() {
      this.value = this.target;
      this.velocity = 0;
    }

    get active() {
      return Math.abs(this.velocity) > 0.004 ||
        Math.abs(this.target - this.value) > 0.001;
    }

    step(seconds) {
      // Аналитическое решение для критического затухания.
      const rate = this.rate;
      const distance = this.value - this.target;
      const impulse = this.velocity + distance * rate;
      const decay = Math.exp(-seconds * rate);

      this.value = this.target + (distance + seconds * impulse) * decay;
      this.velocity = (this.velocity - seconds * rate * impulse) * decay;

      if (!this.active) {
        this.settle();
      }
      return this.value;
    }
  }

  class Gesture {
    constructor(section, wake) {
      this.section = section;
      this.wake = wake;
      this.inside = false;
      this.focused = false;
      this.held = false;
      this.x = new Spring(14);
      this.y = new Spring(14);
      this.open = new Spring(10);
      this.pressure = new Spring(26);
      this.wave = 2;
      this.time = 0;
      this.cursor = null;
      this.events = new AbortController();
      this.pose = {
        time: 0,
        x: 0,
        y: 0,
        open: 0,
        pressure: 0,
        wave: 2
      };
      this.listen();
    }

    listen() {
      const {section} = this;
      const options = {
        signal: this.events.signal,
        passive: true
      };

      const point = event => {
        if (event.isPrimary === false) return;
        if (event.pointerType === 'touch') return;
        this.cursor = [event.clientX, event.clientY];

        if (!this.inside) {
          this.inside = true;
          this.engage();
        }
        this.wake();
      };

      section.addEventListener('pointerenter', point, options);
      section.addEventListener('pointermove', point, options);

      section.addEventListener('pointerleave', () => {
        this.inside = false;
        this.centre();
        this.release();
        this.engage();
      }, options);

      section.addEventListener('pointerdown', event => {
        if (event.button !== 0 || !event.isPrimary) return;
        this.held = true;
        this.pressure.target = 1;
        this.wake();
      }, options);

      window.addEventListener('pointerup', () => {
        this.release();
      }, options);

      window.addEventListener('pointercancel', () => {
        this.reset();
      }, options);

      section.addEventListener('focusin', event => {
        this.focused = event.target.matches(':focus-visible');
        this.engage();
      }, options);

      section.addEventListener('focusout', () => {
        this.focused = false;
        this.engage();
      }, options);
    }

    centre() {
      this.cursor = null;
      this.x.target = 0;
      this.y.target = 0;
    }

    release() {
      if (!this.held) return;
      this.held = false;
      this.pressure.target = 0;
      this.wake();
    }

    engage() {
      const target = this.inside || this.focused;
      if (target && !this.open.target) {
        this.wave = -0.42;
      }
      this.open.target = target ? 1 : 0;
      this.section.classList.toggle('is-engaged', target);
      this.wake();
    }

    reset() {
      this.inside = false;
      this.focused = false;
      this.centre();
      this.release();
      this.engage();
      this.wave = 2;
    }

    get active() {
      return Boolean(
        this.cursor ||
        this.x.active ||
        this.y.active ||
        this.open.active ||
        this.pressure.active ||
        this.wave < 1.55
      );
    }

    readPointer() {
      if (!this.cursor) return;
      const [x, y] = this.cursor;
      const rect = this.section.getBoundingClientRect();
      this.cursor = null;
      if (!rect.width || !rect.height) return;

      this.x.target = clamp(
        (x - rect.left) * 2 / rect.width - 1,
        -1,
        1
      );
      this.y.target = clamp(
        (y - rect.top) * 2 / (rect.height * 0.82) - 1,
        -1,
        1
      );
    }

    step(dt, still) {
      const pose = this.pose;
      if (still) {
        this.centre();
        this.x.settle();
        this.y.settle();
        this.open.settle();
        this.pressure.settle();
        this.wave = 2;
        pose.time = 0;
        pose.x = 0;
        pose.y = 0;
        pose.open = 0;
        pose.pressure = 0;
        pose.wave = 2;
      } else {
        this.time += dt;
        this.wave = Math.min(2, this.wave + dt * 1.6);
        pose.time = this.time;
        pose.x = this.x.step(dt);
        pose.y = this.y.step(dt);
        pose.open = this.open.step(dt);
        pose.pressure = this.pressure.step(dt);
        pose.wave = this.wave;
      }
      return pose;
    }

    dispose() {
      this.events.abort();
      this.section.classList.remove('is-engaged');
    }
  }

  // Область рисования отделена от подписей и кнопок. Если видеодрайвер
  // недоступен, листы продолжают двигаться на 2D-холсте.
  class Sculpture {
    constructor(section, letter, refresh) {
      this.section = section;
      this.letter = letter;
      this.refresh = refresh;
      this.gesture = new Gesture(section, refresh);
      this.frames = new Float32Array(letter.count * 12);
      this.values = new Map();
      this.width = 0;
      this.height = 0;
      this.flat = false;
      this.dirty = true;
      this.last = 0;

      const stage = document.createElement('div');
      stage.className = 'press-stage';
      stage.setAttribute('aria-hidden', 'true');
      this.stage = stage;
      section.querySelector('.art').append(stage);

      this.resize = new ResizeObserver(entries => {
        const size = entries[0].contentRect;
        this.measure(size.width, size.height);
      });
      this.resize.observe(stage);
      this.measure(stage.clientWidth, stage.clientHeight);
    }

    measure(w, h) {
      if (!w || !h) return;
      this.width = w;
      this.height = h;
      this.dirty = true;
      this.refresh();
    }

    makeCanvas() {
      const canvas = document.createElement('canvas');
      this.stage.replaceChildren(canvas);
      this.canvas = canvas;
      this.dirty = true;
      return canvas;
    }

    useCanvas() {
      this.engine?.dispose();
      this.flat = true;
      const canvas = this.makeCanvas();
      this.engine = new LabPaper(canvas, this.letter);
      this.resizeCanvas();
    }

    start() {
      try {
        const canvas = this.makeCanvas();
        this.engine = new LabMetal(canvas, this.letter);

        // При потере контекста показываем новую поверхность немедленно.
        // Не удерживаем два буфера глубины в ожидании драйвера.
        canvas.addEventListener('webglcontextlost', () => {
          if (canvas !== this.canvas) return;
          this.useCanvas();
          this.last = 0;
          this.refresh();
        }, {once: true});
      } catch {
        this.useCanvas();
      }
    }

    resizeCanvas() {
      const {width, height, flat} = this;
      const dpr = window.devicePixelRatio || 1;
      const maxPixels = flat ? 620000 : 1450000;
      const budget = Math.sqrt(maxPixels / (width * height));
      const scale = Math.min(
        budget,
        flat ? 1.35 : 2,
        Math.max(1, dpr)
      );
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));

      if (this.canvas.width !== w) this.canvas.width = w;
      if (this.canvas.height !== h) this.canvas.height = h;
      this.dpr = dpr;
      this.dirty = false;
    }

    set(name, value) {
      const amount = value.toFixed(3);
      if (this.values.get(name) === amount) return;
      this.section.style.setProperty(name, amount);
      this.values.set(name, amount);
    }

    frame(now, still, force) {
      if (!this.width || !this.height) return;
      const dt = this.last ? now - this.last : 0;
      const moving = this.gesture.active;
      const rate = this.flat
        ? (moving ? 30 : 15)
        : (moving ? 60 : 24);
      const limit = 1000 / rate - 1;

      if (!force && !this.dirty && this.last && dt < limit) {
        return;
      }

      if (!this.engine) this.start();
      if (this.dirty || this.dpr !== window.devicePixelRatio) {
        this.resizeCanvas();
      }

      const interval = clamp(dt / 1000, 0, 0.075);
      const pose = this.gesture.step(interval, still);
      this.last = now;

      LabType.arrange(this.letter, pose, this.frames);
      this.set('--amount', pose.open);
      this.set('--force', pose.pressure);
      this.set('--x', pose.x);
      this.set('--y', pose.y);

      try {
        this.engine.draw(pose, this.frames);
      } catch (error) {
        if (this.flat) throw error;
        this.useCanvas();
        this.engine.draw(pose, this.frames);
      }
    }

    pause() {
      this.gesture.reset();
      this.last = 0;
    }

    release() {
      const canvas = this.canvas;
      this.canvas = null;
      this.engine?.dispose();
      this.engine = null;
      this.flat = false;
      this.dirty = true;
      this.last = 0;
      if (canvas) {
        // Освобождаем большой буфер перед длительной работой в редакторе.
        canvas.width = 1;
        canvas.height = 1;
        canvas.remove();
      }
    }

    dispose() {
      this.release();
      this.resize.disconnect();
      this.gesture.dispose();
      this.stage.remove();
      for (const name of this.values.keys()) {
        this.section.style.removeProperty(name);
      }
    }
  }

  // Оба холста синхронизированы одним таймером. В фоне и под
  // модальным окном работа полностью останавливается.
  class Spread {
    constructor() {
      this.works = [];
      this.schedule = this.schedule.bind(this);
      this.tick = this.tick.bind(this);
      this.enabled = false;
      this.disposed = false;
      this.force = true;
      this.pending = null;
      this.releaseTimer = null;

      this.works.push(
        new Sculpture(
          find('.lab-photo'),
          LabType.letters.optical,
          this.schedule
        ),
        new Sculpture(
          find('.lab-zine'),
          LabType.letters.composition,
          this.schedule
        )
      );
    }

    schedule() {
      if (this.disposed || !this.enabled) return;
      if (this.pending !== null) return;
      if (motion.matches && !this.force &&
        this.works.every(item => !item.dirty)) {
        return;
      }
      this.pending = requestAnimationFrame(this.tick);
    }

    tick(now) {
      this.pending = null;
      if (this.disposed || !this.enabled) return;
      const still = motion.matches;

      // Сначала считываем геометрию обеих колонок, затем пишем стили.
      for (const work of this.works) {
        work.gesture.readPointer();
      }
      for (const work of this.works) {
        work.frame(now, still, this.force);
      }
      this.force = false;
      if (!still) this.schedule();
    }

    reset() {
      for (const work of this.works) {
        work.pause();
      }
    }

    sleep() {
      this.enabled = false;
      if (this.pending !== null) {
        cancelAnimationFrame(this.pending);
        this.pending = null;
      }
      this.reset();
      clearTimeout(this.releaseTimer);
      if (!home.offsetWidth) {
        this.releaseTimer = setTimeout(() => {
          if (this.enabled || this.disposed) return;
          for (const work of this.works) {
            work.release();
          }
        }, 1200);
      }
    }

    sync() {
      if (this.disposed) return;
      if (!visible() || guide.open) {
        this.sleep();
        return;
      }
      clearTimeout(this.releaseTimer);
      this.enabled = true;
      this.force = true;
      this.schedule();
    }

    dispose() {
      this.disposed = true;
      this.sleep();
      clearTimeout(this.releaseTimer);
      for (const work of this.works) {
        work.dispose();
      }
      this.works = [];
    }
  }

  let spread = null;
  let arrived = false;
  let arrivalTimer;
  let dragDepth = 0;
  let dropTimer;
  let pickerObserver;
  const layoutLabel = layout.querySelector('span');
  const originalLabel = layoutLabel.textContent;

  function continuation() {
    if (!resume.hidden) return resume;
    const saved = document.getElementById('studioResume');
    if (saved && !saved.hidden) return saved;
    return null;
  }

  // Сама кнопка принадлежит модулю проектов. Перемещаем её вместе
  // с исходным обработчиком и возвращаем на место в компактной версии.
  function placeHistory() {
    const saved = document.getElementById('studioResume');
    if (!saved) return;

    if (labDesktop.matches) {
      if (saved.parentElement !== history) {
        history.append(saved);
      }
    } else if (saved.parentElement === history) {
      button.parentElement.after(saved);
    }
  }

  function refreshProgress() {
    const status = document.getElementById('uploadStatusText');
    const message = status?.textContent.trim() || '';
    const show = Boolean(
      message &&
      spread &&
      !overlay.classList.contains('hidden')
    );

    if (label.textContent !== message) {
      label.textContent = message;
    }
    loading.hidden = !show;
  }

  function watchProgress() {
    pickerObserver = new MutationObserver(refreshProgress);
    pickerObserver.observe(overlay, {
      childList: true,
      attributes: true,
      attributeFilter: ['class'],
      subtree: true,
      characterData: true
    });
    refreshProgress();
  }

  function activateGuide() {
    if (!spread || !visible()) return;
    if (guide.open) {
      guide.close();
      return;
    }
    find('.press-guide-fullscreen').hidden = expand.hidden;
    find('.press-guide-resume').hidden = !continuation();
    guide.showModal();
    spread.sync();
  }

  shortcuts.addEventListener('click', activateGuide);

  guide.addEventListener('close', () => {
    spread?.sync();
  });

  guide.addEventListener('click', event => {
    if (event.target !== guide) return;
    const box = guide.getBoundingClientRect();
    const outside =
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom;
    if (outside) guide.close();
  });

  // Клавиши с физической раскладкой работают и на кириллице.
  // Перехват до старых комбинаций редактора нужен только на старте.
  function shortcut(event) {
    if (!spread || !visible()) return;
    if (event.defaultPrevented || event.isComposing) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.target.closest?.(
      'input,textarea,select,[contenteditable="true"]'
    )) return;

    if (guide.open) {
      event.stopPropagation();
      if (event.key === '?' && !event.repeat) {
        event.preventDefault();
        guide.close();
      }
      return;
    }
    if (document.querySelector('dialog[open]')) return;

    // Нативные элементы сохраняют свои Enter и Space.
    const control = event.target.closest?.('a,button,summary');
    let action;
    if (event.key === '?' || event.code === 'Slash') {
      action = shortcuts;
    } else if (!event.shiftKey) {
      switch (event.code) {
        case 'Digit1':
        case 'Numpad1':
          action = button;
          break;
        case 'Digit2':
        case 'Numpad2':
          action = layout;
          break;
        case 'KeyR':
          action = raw;
          break;
        case 'KeyF':
          if (!expand.hidden) action = expand;
          break;
        case 'Enter':
        case 'NumpadEnter':
          if (!control) action = continuation();
          break;
      }
    }

    if (!action) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!event.repeat) action.click();
  }

  window.addEventListener('keydown', shortcut, true);

  function fileDrag(event) {
    if (!spread || guide.open || !visible()) return false;
    const types = event.dataTransfer?.types;
    return types && Array.from(types).includes('Files');
  }

  function endDrag() {
    clearTimeout(dropTimer);
    dragDepth = 0;
    home.classList.remove('is-receiving');
  }

  function showDrag() {
    if (!home.classList.contains('is-receiving')) {
      home.classList.add('is-receiving');
    }
    clearTimeout(dropTimer);
    dropTimer = setTimeout(endDrag, 1300);
  }

  // События drop идут дальше в handleFileSelected. Здесь только индикация.
  home.addEventListener('dragenter', event => {
    if (!fileDrag(event)) return;
    dragDepth++;
    showDrag();
  }, true);

  home.addEventListener('dragover', event => {
    if (!fileDrag(event)) return;
    showDrag();
  }, true);

  home.addEventListener('dragleave', event => {
    if (!spread) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0 && !home.contains(event.relatedTarget)) {
      endDrag();
    }
  }, true);

  home.addEventListener('drop', endDrag, true);
  window.addEventListener('dragend', endDrag, true);

  // Установленные клавиатурные подсказки описывают только этот вид.
  const commands = [
    [button, '1'],
    [raw, 'R'],
    [layout, '2'],
    [shortcuts, 'Shift+/'],
    [expand, 'F']
  ];

  function entry() {
    if (arrived || motion.matches || !visible()) return;
    arrived = true;
    home.classList.add('press-arrival');
    arrivalTimer = setTimeout(() => {
      home.classList.remove('press-arrival');
    }, 1100);
  }

  function leave() {
    if (!spread) return;
    endDrag();
    clearTimeout(arrivalTimer);
    home.classList.remove('press-arrival');
    if (guide.open) guide.close();
    spread.dispose();
    spread = null;
    pickerObserver?.disconnect();
    pickerObserver = null;
    loading.hidden = true;
    label.textContent = '';
    layoutLabel.textContent = originalLabel;
    for (const [control] of commands) {
      control.removeAttribute('aria-keyshortcuts');
    }
    home.removeAttribute('data-press');
    placeHistory();
  }

  function start() {
    if (!labDesktop.matches) {
      leave();
      return;
    }
    if (spread) {
      spread.sync();
      return;
    }

    home.setAttribute('data-press', '');
    placeHistory();
    layoutLabel.textContent = 'Создать макет';
    for (const [control, key] of commands) {
      control.setAttribute('aria-keyshortcuts', key);
    }
    spread = new Spread();
    watchProgress();
    spread.sync();
    entry();
  }

  function sync() {
    if (!spread) return;
    if (!visible()) {
      endDrag();
      if (guide.open) guide.close();
    }
    spread.sync();
    entry();
  }

  // Начальное меню скрывается через display, без смены документа.
  const page = new MutationObserver(sync);
  page.observe(home, {
    attributes: true,
    attributeFilter: ['style', 'hidden']
  });

  // Кнопка сохранённого кадра монтируется после загрузки модуля студии.
  const restore = new MutationObserver(placeHistory);
  restore.observe(button.parentElement.parentElement, {
    childList: true
  });

  labDesktop.addEventListener('change', start);
  motion.addEventListener('change', sync);

  document.addEventListener('visibilitychange', sync);
  document.addEventListener('fullscreenchange', sync);
  window.addEventListener('pageshow', sync);
  window.addEventListener('pagehide', () => spread?.sleep());
  window.addEventListener('resize', sync, {passive: true});
  window.addEventListener('blur', () => {
    endDrag();
    spread?.reset();
  });

  start();
})();
