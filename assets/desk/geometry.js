// Размеры рабочего пространства. Меняются только размеры CSS, без рендера плёнки.
((desk) => {
  'use strict';
  const {
    root, layout, holder, photo, zoomBox, handle, resizer, button, clamp,
    read, write, on, q, by, shelf, inspector, controls, rail
  } = desk;

  const presets = [.29, .44, .63];
  let phoneRatio = clamp(Number(read('height', .44)) || .44, .25, .68);
  let minimized = false;
  let lastHeight = 0;
  const dimensions = {};
  const sheetButton = button(shelf.querySelector('.fd-library-top'), 'shrink',
    'Свернуть плёнки', () => setMinimized(true), false, 'fd-film-hide');
  const toolButton = q('.fd-hide');
  const grab = desk.element('span', '', handle);
  grab.setAttribute('aria-hidden', 'true');

  function viewport() {
    const visual = window.visualViewport;
    const keyboard = visual && visual.scale === 1 && window.innerHeight - visual.height > 115;
    const editing = root.contains(document.activeElement) &&
      document.activeElement?.matches('input:not([type=range],[type=checkbox]),textarea');
    const useVisual = keyboard && editing && desk.mobile;
    root.style.setProperty('--fd-height', useVisual ? Math.round(visual.height) + 'px' : '100dvh');
    root.classList.toggle('fd-keyboard', !!useVisual);
    if (useVisual) requestAnimationFrame(() => {
      const field = document.activeElement;
      const parent = field.closest('#section-right-controls,#section-presets');
      if (!parent) return;
      const r = field.getBoundingClientRect();
      const p = parent.getBoundingClientRect();
      if (r.bottom > p.bottom || r.top < p.top) {
        parent.scrollTop += r.top - p.top - 24;
      }
    });
  }

  function limits() {
    const h = layout.clientHeight || window.innerHeight - 54;
    const bar = rail.offsetHeight || 62;
    const minStage = Math.max(110, Math.min(210, h * .3));
    const max = Math.max(120, h - bar - minStage - 28);
    return {
      min: Math.min(max, Math.max(152, h * .22)),
      max,
      h
    };
  }

  function setSheet(v) {
    const {min, max} = limits();
    const height = minimized ? 0 : Math.round(clamp(v, min, max));
    lastHeight = height;
    root.style.setProperty('--fd-sheet', height + 'px');
    root.classList.toggle('fd-small-sheet', height < 276);
    handle.setAttribute('aria-valuemin', '0');
    handle.setAttribute('aria-valuemax', String(Math.round(max)));
    handle.setAttribute('aria-valuenow', String(height));
    handle.setAttribute('aria-valuetext', height ? height + ' пикселей' : 'Свёрнута');
  }

  function setMinimized(value) {
    if (desk.mode !== 'phone') return;
    minimized = value;
    root.classList.toggle('fd-minimized', minimized);
    handle.title = minimized ? 'Показать панель' : 'Изменить высоту панели';
    setSheet(limits().h * phoneRatio);
    shelf.inert = minimized || !desk.filmsOpen;
    inspector.inert = minimized || !desk.toolsOpen;
  }

  function widthBounds() {
    const stage = desk.mode === 'side' ? 214 : 370;
    const max = layout.clientWidth - (desk.mode === 'wide' ? shelf.offsetWidth : 0) -
      rail.offsetWidth - stage;
    const lower = desk.mode === 'side' ? 246 : 284;
    return {min: lower, max: Math.max(lower, Math.min(485, max))};
  }

  function setWidth(value) {
    if (desk.mode === 'phone') return;
    const {min, max} = widthBounds();
    const width = Math.round(clamp(value, min, max));
    root.style.setProperty('--fd-panel', width + 'px');
    resizer.setAttribute('aria-valuemin', min);
    resizer.setAttribute('aria-valuemax', max);
    resizer.setAttribute('aria-valuenow', width);
  }

  function resize() {
    if (!root.offsetWidth) return;
    if (desk.mode === 'phone') {
      setSheet(limits().h * phoneRatio);
    } else {
      const key = desk.mode;
      dimensions[key] ??= Number(read('width-' + key, 0)) || desk.sizes[key];
      setWidth(dimensions[key]);
    }
    frameZoom();
  }

  function saveWidth() {
    const val = Number(resizer.getAttribute('aria-valuenow'));
    dimensions[desk.mode] = val;
    write('width-' + desk.mode, val);
  }

  function saveHeight() {
    phoneRatio = clamp(lastHeight / limits().h, .22, .68);
    write('height', phoneRatio);
  }

  function dragBar(target, vertical) {
    let drag = null;
    let queued = 0;
    let latest = 0;
    const axis = event => vertical ? event.clientY : event.clientX;
    const px = () => vertical ? lastHeight : Number(resizer.getAttribute('aria-valuenow'));

    function apply() {
      queued = 0;
      if (!drag) return;
      const delta = drag.start - latest;
      if (!drag.moved && Math.abs(delta) < 4) return;
      drag.moved = true;
      const value = drag.size + delta;
      if (!vertical) {
        setWidth(value);
        return;
      }
      const {min} = limits();
      const collapsed = !root.dataset.touch && value < min * .5;
      if (minimized !== collapsed) setMinimized(collapsed);
      if (!minimized) setSheet(value);
    }

    target.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary || drag) return;
      event.preventDefault();
      target.setPointerCapture(event.pointerId);
      latest = axis(event);
      drag = {start: latest, size: px(), moved: false, id: event.pointerId, minimized};
      root.classList.add('fd-resizing');
    });
    target.addEventListener('pointermove', event => {
      if (event.pointerId !== drag?.id) return;
      latest = axis(event);
      if (!queued) queued = requestAnimationFrame(apply);
    });

    function end(event) {
      if (event.pointerId !== drag?.id) return;
      cancelAnimationFrame(queued);
      apply();
      const done = drag;
      drag = null;
      root.classList.remove('fd-resizing');
      if (target.hasPointerCapture(event.pointerId)) target.releasePointerCapture(event.pointerId);
      if (event.type !== 'pointerup') {
        if (vertical) setMinimized(done.minimized);
        resize();
        return;
      }
      if (!vertical) {
        saveWidth();
        return;
      }
      if (!done.moved) {
        if (root.dataset.touch) desk.send('sheet-tap');
        else setMinimized(!minimized);
      } else if (!minimized) {
        const height = limits().h;
        const near = presets.find(r => Math.abs(height * r - lastHeight) < 16);
        if (near) setSheet(height * near);
        saveHeight();
      }
    }
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      target.addEventListener(event, end);
    }

    target.addEventListener('keydown', e => {
      const key = e.key;
      if (key === 'Enter' || key === ' ') {
        e.preventDefault();
        if (vertical) setMinimized(!minimized);
        else {
          setWidth(desk.sizes[desk.mode]);
          saveWidth();
        }
        return;
      }
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(key)) return;
      e.preventDefault();
      const amount = e.shiftKey ? 40 : 12;
      const next = key === 'Home' ? 0 :
        key === 'End' ? 2000 : px() + (key === 'ArrowLeft' || key === 'ArrowUp' ? amount : -amount);
      if (vertical) {
        setMinimized(next <= 0);
        if (next > 0) {
          setSheet(next);
          saveHeight();
        }
      } else {
        setWidth(next);
        saveWidth();
      }
    });
  }

  dragBar(handle, true);
  dragBar(resizer, false);
  resizer.addEventListener('dblclick', () => {
    setWidth(desk.sizes[desk.mode]);
    saveWidth();
  });
  on('minimize', () => setMinimized(!minimized));
  on('expand', () => {
    if (minimized) setMinimized(false);
  });
  on('panels', () => {
    if (desk.mode === 'phone' && minimized) setMinimized(true);
    requestAnimationFrame(resize);
  });
  on('mode', () => {
    minimized = false;
    root.classList.remove('fd-minimized');
    resize();
  });
  window.visualViewport?.addEventListener('resize', viewport);
  root.addEventListener('focusin', viewport);
  root.addEventListener('focusout', () => requestAnimationFrame(viewport));

  // Все жесты сходятся в одном преобразовании превью. Масштаб считается
  // относительно режима «Вписать», а не мегапикселей экспортируемого файла.
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let scheduled = 0;
  const pointers = new Map();
  let gesture = null;
  let touchAction = null;
  let lastTap = null;
  const values = [1, 1.25, 1.5, 2, 3, 4, 6, 8];
  const out = button(zoomBox, 'minus', 'Уменьшить', () => step(-1));
  const label = button(zoomBox, '', 'Вписать', reset, true, 'fd-zoom-label');
  const plus = button(zoomBox, 'plus', 'Увеличить', () => step(1));
  const fitted = button(zoomBox, 'fit', 'Вписать фото', reset);
  const pixels = button(zoomBox, 'actual', 'Пиксель превью в пиксель экрана', () => {
    const {w} = bounds();
    const canvas = displayed();
    if (w > 0) at(canvas.width / w / (devicePixelRatio || 1), 0, 0);
  }, false, 'fd-pixels');

  const displayed = () => root.classList.contains('original') && q('.labBefore') || photo;
  function bounds() {
    const pic = displayed();
    const aspect = (pic.width || 1) / (pic.height || 1);
    const maxW = pic.clientWidth || holder.clientWidth;
    const maxH = pic.clientHeight || holder.clientHeight;
    const w = Math.min(maxW, maxH * aspect);
    const h = w / aspect;
    return {w, h};
  }

  function paint() {
    scheduled = 0;
    const {w, h} = bounds();
    const dx = Math.max(0, (w * scale - holder.clientWidth) / 2);
    const dy = Math.max(0, (h * scale - holder.clientHeight) / 2);
    tx = clamp(tx, -dx, dx);
    ty = clamp(ty, -dy, dy);
    const transform = 'translate3d(' + tx + 'px,' + ty + 'px,0) scale(' + scale + ')';
    if (photo.style.transform !== transform) photo.style.transform = transform;
    if (desk.mobile) desk.send('scale', scale);
    const text = scale === 1 ? 'Вписать' : Math.round(scale * 100) + '%';
    const output = label.firstElementChild;
    if (output.textContent !== text) output.textContent = text;
    out.disabled = scale === 1;
    plus.disabled = scale >= 8;
    holder.classList.toggle('fd-magnified', scale > 1);
  }

  function frameZoom() {
    if (!scheduled) scheduled = requestAnimationFrame(paint);
  }

  function reset() {
    touchAction?.end(true);
    touchAction = null;
    lastTap = null;
    scale = 1;
    tx = ty = 0;
    pointers.clear();
    gesture = null;
    holder.classList.remove('fd-moving');
    frameZoom();
  }

  function at(next, x, y) {
    if (!sourceImg) return;
    next = clamp(next, 1, 8);
    if (next < 1.012) next = 1;
    const ratio = next / scale;
    tx = x - (x - tx) * ratio;
    ty = y - (y - ty) * ratio;
    scale = next;
    frameZoom();
  }

  function step(direction) {
    const next = direction > 0 ? values.find(v => v > scale + .01) || 8 :
      values.slice().reverse().find(v => v < scale - .01) || 1;
    at(next, 0, 0);
  }

  function relative(event) {
    const box = holder.getBoundingClientRect();
    return {x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height / 2};
  }

  function allowed(e) {
    return sourceImg && !e.target.closest('button,input,.hist,.upload-overlay,.fd-shot') &&
      !document.querySelector('dialog[open],.crop-overlay.active') &&
      !holder.classList.contains('dr-picking');
  }

  holder.addEventListener('wheel', e => {
    if (!allowed(e) || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const p = relative(e);
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    at(scale * Math.exp(-clamp(delta, -200, 200) * .00165), p.x, p.y);
  }, {passive: false});
  holder.addEventListener('dblclick', e => {
    if (!allowed(e) || e.sourceCapabilities?.firesTouchEvents || (desk.mobile && e.pointerType === 'touch')) return;
    const p = relative(e);
    at(scale > 1 ? 1 : 2, p.x, p.y);
  });

  function gestureNow() {
    const [a,b] = pointers.values();
    if (!a) return null;
    if (!b) return {x:a.x,y:a.y,distance:0};
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      distance: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y))
    };
  }

  holder.addEventListener('pointerdown', e => {
    if (!allowed(e) || e.button !== 0 || pointers.size > 1) return;
    if (e.pointerType === 'mouse' && scale === 1 && !desk.mobile) return;
    const p = relative(e);
    pointers.set(e.pointerId, {...p, start: p, time: performance.now(), tap: pointers.size === 0});
    // Единственный владелец жеста. При появлении второго пальца
    // незаконченный сдвиг ползунка откатывается до начала масштабирования.
    if (pointers.size > 1) {
      pointers.forEach(v => v.tap = false);
      touchAction?.end(true);
      touchAction = null;
      lastTap = null;
    } else if (scale === 1 && desk.mobile) {
      touchAction = desk.finger?.(e);
      if (touchAction && holder.hasPointerCapture(e.pointerId) === false) {
        holder.setPointerCapture(e.pointerId);
      }
    }
    if (scale > 1 || pointers.size > 1) {
      holder.setPointerCapture(e.pointerId);
      holder.classList.add('fd-moving');
    }
    gesture = gestureNow();
  });
  holder.addEventListener('pointermove', e => {
    const saved = pointers.get(e.pointerId);
    if (!saved || !gesture) return;
    Object.assign(saved, relative(e));
    if (Math.hypot(saved.x - saved.start.x, saved.y - saved.start.y) > 6) saved.tap = false;
    if (touchAction && pointers.size === 1) {
      touchAction.move(e);
      gesture = gestureNow();
      return;
    }
    const next = gestureNow();
    if (next.distance && gesture.distance) {
      at(scale * next.distance / gesture.distance, gesture.x, gesture.y);
    }
    tx += next.x - gesture.x;
    ty += next.y - gesture.y;
    gesture = next;
    frameZoom();
  });

  function finish(e) {
    const point = pointers.get(e.pointerId);
    if (!point) return;
    if (touchAction) {
      const action = touchAction;
      touchAction = null;
      if (action.end(e.type !== 'pointerup')) point.tap = false;
    }
    pointers.delete(e.pointerId);
    if (e.type === 'pointerup' && point.tap && e.pointerType === 'touch' &&
        performance.now() - point.time < 260) {
      if (lastTap && point.time - lastTap.time < 340 &&
          Math.hypot(point.x - lastTap.x, point.y - lastTap.y) < 32) {
        at(scale > 1 ? 1 : 2, point.x, point.y);
        lastTap = null;
      } else lastTap = point;
    }
    if (!pointers.size) holder.classList.remove('fd-moving');
    gesture = gestureNow();
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    holder.addEventListener(type, finish);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      touchAction?.end(true);
      touchAction = null;
      lastTap = null;
      pointers.clear();
      gesture = null;
      holder.classList.remove('fd-moving');
    }
  });
  on('cancel-gesture', () => {
    touchAction?.end(true);
    touchAction = null;
    pointers.clear();
    gesture = null;
    lastTap = null;
    holder.classList.remove('fd-moving');
  });
  on('sheet-open', () => {
    if (minimized) setMinimized(false);
  });
  window.resetCanvasZoom = reset;
  on('zoom', step);
  on('file', reset);
  new ResizeObserver(resize).observe(layout);
  new ResizeObserver(frameZoom).observe(holder);
  new MutationObserver(frameZoom).observe(photo, {attributes: true, attributeFilter: ['width','height']});
  new MutationObserver(frameZoom).observe(desk.compare, {attributes: true, attributeFilter:['aria-pressed']});
  viewport();
  resize();
})(PhotoDesk);
