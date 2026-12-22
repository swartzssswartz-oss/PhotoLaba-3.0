// Краски задаются кривой из sRGB-образцов от чёрной точки до бумаги.
// На столе тот же набор точек работает как SVG-фильтр, в печати — как таблица.
const PrintInks = (() => {
  'use strict';

  const recipes = {
    cobalt: ['Кобальт', '#060b2f', '#0b259f', '#1649ed', '#8fa9f5', '#e8eaf0'],
    carbon: ['Уголь', '#090908', '#30302f', '#706f6a', '#b8b6ae', '#efece4'],
    silver: ['Серебро', '#090d13', '#323942', '#858b90', '#c8ccce', '#f3f4f1'],
    oxide: ['Киноварь', '#390e16', '#ab2118', '#ed4e29', '#f5997c', '#fcf2df'],
    deep: ['Синяя ночь', '#060714', '#122038', '#324873', '#8396bd', '#e0e8f5'],
    violet: ['Ирис', '#191330', '#493d79', '#7961b7', '#b9a6e7', '#ede6f1'],
    sand: ['Умбра', '#211411', '#55332d', '#97715f', '#cdb29c', '#f5e9d6'],
    ice: ['Стекло', '#041624', '#164456', '#358093', '#91c0cd', '#edf8f7'],
    wine: ['Кармин', '#1b0913', '#5b1227', '#a12642', '#cd7e8b', '#f2dedd'],
    chalk: ['Меловой негатив', '#f7f5e9', '#d0cec7', '#939aa2', '#474857', '#101524']
  };

  const options = [
    ['plain', 'Цвет оригинала'],
    ...Object.entries(recipes).map(([key, [name]]) => [key, name])
  ];
  const get = key => Object.hasOwn(recipes, key) ? recipes[key] : null;
  const curves = new Map();
  const tables = new Map();
  const filters = new Set();
  const weights = [.2126, .7152, .0722];

  function curve(key) {
    if (!curves.has(key)) {
      const colors = recipes[key].slice(1);
      curves.set(key, [1, 3, 5].map(pos => colors.map(color =>
        parseInt(color.slice(pos, pos + 2), 16)
      )));
    }
    return curves.get(key);
  }

  function lookup(key) {
    if (!tables.has(key)) {
      const channels = curve(key);
      const n = channels[0].length - 1;
      const table = new Uint8ClampedArray(256 * 3);
      for (let i = 0; i < 256; ++i) {
        const x = i * n / 255;
        const left = Math.min(n - 1, Math.floor(x));
        const mix = x - left;
        channels.forEach((channel, c) => {
          table[3 * i + c] = channel[left] * (1 - mix) + channel[left + 1] * mix;
        });
      }
      tables.set(key, table);
    }
    return tables.get(key);
  }

  // Фильтр создаётся один раз для всех экземпляров одной краски.
  function attach(img, key) {
    if (!get(key)) return;
    const id = 'svema-ink-' + key;
    if (!filters.has(key)) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('width', '0');
      svg.setAttribute('height', '0');
      svg.style.cssText = 'position:absolute;pointer-events:none';
      const row = [...weights, 0, 0].join(' ');
      const functions = curve(key).map((values, i) =>
        '<feFunc' + 'RGB'[i] + ' type="table" tableValues="' +
        values.map(value => (value / 255).toFixed(6)).join(' ') + '"/>'
      ).join('');
      svg.innerHTML = '<defs><filter id="' + id +
        '" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">' +
        '<feColorMatrix type="matrix" values="' + [row, row, row, '0 0 0 1 0'].join(' ') + '"/>' +
        '<feComponentTransfer>' + functions + '</feComponentTransfer></filter></defs>';
      document.body.append(svg);
      filters.add(key);
    }
    img.style.filter = 'url(#' + id + ')';
  }

  function tint(ctx, width, height, table) {
    // Не держим копию несжатого RAW или целого печатного листа.
    for (let y = 0; y < height; y += 128) {
      const pixels = ctx.getImageData(0, y, width, Math.min(height - y, 128));
      const data = pixels.data;
      for (let i = 0; i < data.length; i += 4) {
        const k = 3 * Math.round(
          data[i] * weights[0] + data[i + 1] * weights[1] + data[i + 2] * weights[2]
        );
        data[i] = table[k];
        data[i + 1] = table[k + 1];
        data[i + 2] = table[k + 2];
      }
      ctx.putImageData(pixels, 0, y);
    }
  }

  // Небольшие оттиски переиспользуются в галерее, ленте и разворотах.
  const cache = new Map();
  const limit = 5 * 1024 * 1024;
  let used = 0;
  let counter = 0;
  const ids = new WeakMap();

  function clear() {
    cache.clear();
    used = 0;
  }

  function raster(im, key, w, h) {
    if (!ids.has(im)) ids.set(im, ++counter);
    const hash = [ids.get(im), key, w, h].join('/');
    const saved = cache.get(hash);
    if (saved) {
      cache.delete(hash);
      cache.set(hash, saved);
      return saved;
    }
    while (used + w * h > limit && cache.size) {
      const oldest = cache.keys().next().value;
      const entry = cache.get(oldest);
      used -= entry.width * entry.height;
      cache.delete(oldest);
    }
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const temp = cv.getContext('2d', {willReadFrequently: true});
    temp.imageSmoothingQuality = 'high';
    temp.drawImage(im, 0, 0, w, h);
    tint(temp, w, h, lookup(key));
    cache.set(hash, cv);
    used += w * h;
    return cv;
  }

  function draw(ctx, im, layer, width, height) {
    const key = layer.tint;
    if (!get(key)) {
      ctx.drawImage(im, -width / 2, -height / 2, width, height);
      return;
    }
    const iw = im.naturalWidth || im.width;
    const ih = im.naturalHeight || im.height;
    if (!iw || !ih) return;

    const tr = ctx.getTransform();
    const scaleX = Math.hypot(tr.a, tr.b);
    const scaleY = Math.hypot(tr.c, tr.d);
    const w = Math.min(iw, Math.max(1, Math.ceil(width * scaleX)));
    const h = Math.min(ih, Math.max(1, Math.ceil(height * scaleY)));

    if (w * h <= 1500000 && Math.max(w, h) <= 4096) {
      ctx.drawImage(raster(im, key, w, h), -width / 2, -height / 2, width, height);
      return;
    }

    // На печати обрабатываем видимый участок оригинала без понижения
    // разрешения. Для наклонного изображения берём габариты повёрнутой рамки.
    const angle = (layer.angle || 0) * Math.PI / 180;
    const cos = Math.abs(Math.cos(angle));
    const sin = Math.abs(Math.sin(angle));
    const halfX = (.5 + Math.abs(layer.dx || 0) / 100) * layer.w;
    const halfY = (.5 + Math.abs(layer.dy || 0) / 100) * layer.h;
    const marginX = Math.min(.5, (cos * halfX + sin * halfY) / width);
    const marginY = Math.min(.5, (sin * halfX + cos * halfY) / height);
    const left = Math.max(0, Math.floor((.5 - marginX) * w) - 2);
    const top = Math.max(0, Math.floor((.5 - marginY) * h) - 2);
    const endX = w - left;
    const endY = h - top;
    const cv = document.createElement('canvas');
    cv.width = endX - left;
    cv.height = endY - top;
    const temp = cv.getContext('2d', {willReadFrequently: true});
    temp.imageSmoothingQuality = 'high';
    temp.drawImage(im, -left, -top, w, h);
    tint(temp, cv.width, cv.height, lookup(key));
    const dw = width * cv.width / w;
    const dh = height * cv.height / h;
    ctx.drawImage(cv, -dw / 2, -dh / 2, dw, dh);
    cv.width = cv.height = 0;
  }

  // Возвращаем отдельную версию. Возврат к авторским краскам и отмена
  // примерки не меняют основной каталог или изображения проекта.
  function variant(state, key) {
    if (key !== 'plain' && !get(key)) return state;
    return {
      ...state,
      L: state.L.map(l => l.t === 'slot' || l.t === 'img' ? {...l, tint: key} : l)
    };
  }

  function colors(key) {
    const recipe = get(key);
    return recipe ? recipe.slice(1) : [];
  }

  return {options, attach, clear, draw, variant, colors};
})();
