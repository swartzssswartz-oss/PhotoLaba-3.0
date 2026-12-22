// Небольшие графические этюды для пустых окон каталога.
// У этюдов нет записей в хранилище фотографий и в документе.
const EditionStudies = (() => {
  'use strict';

  const cache = new Map();
  const sides = 768;

  function tools(ctx) {
    function plane(color, ...points) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let n = 0; n < points.length; n += 2) {
        if (n) ctx.lineTo(points[n], points[n + 1]);
        else ctx.moveTo(points[n], points[n + 1]);
      }
      ctx.closePath();
      ctx.fill();
    }

    function block(color, x, y, w, h) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }

    function line(color, thickness, x, y, a, b) {
      ctx.strokeStyle = color;
      ctx.lineWidth = thickness;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(a, b);
      ctx.stroke();
    }

    function disk(color, x, y, radius) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }

    function gradient(x, y, x1, y1, ...colors) {
      const g = ctx.createLinearGradient(x, y, x1, y1);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
      return g;
    }

    function sky(...colors) {
      block(gradient(0, 0, 0, sides, ...colors), 0, 0, sides, sides);
    }

    return {plane, block, line, disk, gradient, sky};
  }

  // Диагональные опоры под верхней галереей.
  function shafts({sky, plane, block, gradient, line}) {
    sky('#202331', '#777879', '#eeeadf');
    plane('#deddd7', 0, 65, 768, 399, 768, 768, 0, 768);
    plane('#a4a7a7', 0, 121, 768, 410, 768, 481, 0, 371);
    plane('#202027', 0, 582, 768, 430, 768, 451, 0, 725);
    for (let i = 10; i >= 0; --i) {
      const size = .82 ** i;
      const x = 773 - 838 * size;
      const w = 113 * size;
      const y = 405 - 407 * size;
      const h = 82 + 577 * size;
      const g = gradient(x, y, x + w, y, '#f2eee6', '#afb1b0', '#3c424a');
      block(g, x, y, w, h);
      plane('#1c1e24', x + w, y, x + w * 1.36, y + w * .12,
        x + w * 1.36, y + h - w * .26, x + w, y + h);
      line('#101015', size * 5, x, y + h, x + w, y + h);
    }
    plane('#0e1017', 0, 0, 450, 0, 768, 319, 768, 375, 0, 29);
    plane('#3f444d', 0, 30, 768, 375, 768, 402, 0, 87);
    plane('#1a1c21', 9, 768, 743, 456, 768, 456, 768, 529, 334, 768);
  }

  // Полоса света между двумя пластинами.
  function embankment({sky, plane, disk, block, line, gradient}) {
    sky('#555f68', '#afb8be', '#f2e3d0', '#575d66');
    disk('#f8f1df', 486, 291, 83);
    plane('#535859', 0, 278, 141, 339, 271, 333, 523, 410, 768, 368, 768, 507, 0, 507);
    plane('#333843', 0, 411, 212, 368, 314, 412, 646, 365, 768, 346, 768, 492, 0, 492);
    block(gradient(0, 460, 0, 740, '#c0c6c9', '#969896', '#666067'), 0, 460, 768, 309);
    for (let i = 0; i < 43; i++) {
      const x = 494 + Math.sin(23 * i) * 52;
      const y = 466 + i ** 1.5;
      const w = 17 + (i * 93) % 62;
      line('#faf3e69a', 1 + i / 8, x - w, y, x + w, y);
    }
    plane('#21232b', 0, 670, 768, 550, 768, 768, 0, 768);
    line('#1a1c24', 6, 0, 534, 768, 492);
    for (let i = 0; i < 8; i++) {
      const x = 24 + i * 113;
      line('#171921', 8, x, 531 - x * .054, x, 698 - x * .14);
    }
  }

  function corners({sky, plane, line, gradient}) {
    sky('#94a2ac', '#eff1e8');
    const front = gradient(0, 92, 360, 691, '#efe3c8', '#c9bba1', '#887870');
    plane(front, 0, 301, 323, 121, 323, 768, 0, 768);
    plane('#1c2229', 323, 121, 692, 305, 692, 768, 323, 768);
    for (let r = 0; r < 7; r++) {
      const y = 159 + r * 92;
      const rise = (472 - y) * .54;
      plane('#42444a', 0, y + rise, 323, y, 323, y + 49, 0, y + rise + 26);
      plane('#787670', 323, y, 693, y + rise, 693, y + rise + 5, 323, y + 8);
      for (let i = 1; i < 6; i++) {
        const x = 323 - 175 * Math.log(1 + i);
        const yp = y + rise * (323 - x) / 323;
        line('#b6aea2', 9, x, yp, x, yp + 48);
        line('#0f1620', 12, 646 - x, yp + 10, 646 - x, yp + 43);
      }
    }
    plane('#d8c7ac', 0, 421, 768, 651, 768, 768, 0, 768);
    plane('#272531', 0, 603, 768, 678, 768, 768, 0, 768);
    plane('#64616a', 0, 421, 768, 651, 768, 663, 0, 450);
  }

  function current({sky, block, line, disk, gradient}) {
    sky('#090b1e', '#282941', '#9b604c', '#171825');
    const warm = ['#a8432b', '#f29c53', '#dad4c5', '#7c809c'];
    for (let i = 0; i < 34; i++) {
      const x = (i * 173) % 777;
      const y = 341 + Math.cos(i * 33) * 100;
      const w = 17 + i % 7 * 11;
      const tone = warm[i % 4];
      block('#181b27', x, y, w + 4, 509);
      const light = gradient(x, y, x, 612, tone, '#54474b', '#1a2133');
      block(light, x, y + 12, w, 302);
      line('#d2c7b63a', 2, x, 532, x, 755);
    }
    block('#080c18', 0, 506, 768, 57);
    block('#090c1599', 0, 613, 768, 155);
    for (let n = 0; n < 7; n++) {
      const x = n * 110;
      line('#0b0c15', 16, x, 0, x - 80, 768);
      disk('#f68547', x - 41, 411, 9);
      line('#e77d49', 4, x - 115, 411, x - 41, 411);
    }
    line('#ece1cb', 7, 0, 589, 768, 582);
    line('#bd5836', 9, 0, 603, 768, 598);
  }

  function dapple({sky, line, disk, plane}) {
    sky('#e4e5dd', '#b6c3c8', '#758596', '#495268');
    disk('#f6f4e7', 294, 272, 111);
    plane('#4d565f', 0, 531, 422, 481, 768, 451, 768, 768, 0, 768);
    function sprig(x, y, angle, length, depth, seed) {
      const xx = x + Math.cos(angle) * length;
      const yy = y + Math.sin(angle) * length;
      line(depth < 4 ? '#26272cbd' : '#1c2229', .84 + depth ** 2 * .38, x, y, xx, yy);
      if (depth === 0) return;
      const v = Math.sin(seed * 57.2);
      sprig(xx, yy, angle + .06 + .23 * v, length * .81, depth - 1, seed + 26);
      sprig(xx, yy, angle - .59 - .26 * v, length * .67, depth - 1, seed + 13);
      if (depth % 2) sprig(xx, yy, angle + .62, length * .55, depth - 1, seed + 71);
    }
    sprig(478, 792, -1.74, 165, 9, 9);
    sprig(684, 769, -1.63, 188, 8, 13);
    sprig(35, 777, -1.36, 182, 8, 76);
    plane('#1e2027', 0, 683, 500, 635, 768, 597, 768, 768, 0, 768);
  }

  function canopy({sky, line, block, plane, gradient}) {
    sky('#191820', '#72747a', '#e2e2d9', '#ac9e91');
    block('#b7b4ae', 0, 504, 768, 264);
    plane('#28252a', 0, 490, 127, 490, 545, 768, 0, 768);
    for (let i = 0; i < 7; i++) {
      const w = i * 19 + 12;
      const x = i * i * 16;
      block(gradient(x, 400, x + w, 400, '#787573', '#35373f'), x, 0, w, 500 + 25 * i);
      plane('#48454a', x, 500 + 25 * i, x + w, 500 + 25 * i, x + w + 451, 768, x + 353, 768);
      line('#323239', 7, x + w, 0, x + w, 500 + 25 * i);
    }
    plane('#181821', 0, 0, 768, 0, 768, 114, 0, 407);
    line('#d3d1bf', 9, 0, 373, 768, 53);
  }

  function switchback({sky, block, plane, line, gradient}) {
    sky('#b9bdbe', '#dedfd9');
    block(gradient(0, 0, 490, 461, '#192026', '#7b7473'), 0, 0, 300, 768);
    plane('#e4d5bf', 237, 0, 537, 0, 757, 768, 622, 768);
    for (let i = 0; i < 17; i++) {
      const x = 87 + 42 * i;
      const y = 707 - 33 * i;
      block('#15171e', x, y, 78, 96);
      plane('#41404a', x, y, x + 42, y, x + 338, y + 66, x + 294, y + 66);
      plane('#252732', x, y, x + 294, y + 66, x + 294, 768, x, 768);
      line('#a09688', 4, x, y, x + 294, y + 66);
      line('#24212b', 5, x, y, x, y - 144);
    }
    line('#191923', 15, 0, 630, 768, 27);
    plane('#13151c', 0, 0, 132, 0, 132, 768, 0, 768);
  }

  function lines({sky, line, disk, block, plane}) {
    sky('#566878', '#c4cbd0', '#e3ded0', '#63606a');
    disk('#efe5d4', 364, 386, 126);
    plane('#565362', 0, 658, 166, 590, 307, 604, 577, 562, 768, 588, 768, 768, 0, 768);
    plane('#1d1d25', 0, 685, 768, 629, 768, 768, 0, 768);
    line('#272735', 4, 0, 152, 768, 418);
    line('#272735', 4, 0, 199, 768, 441);
    line('#272735', 4, 0, 449, 768, 238);
    for (let i = 0; i < 6; i++) {
      const ratio = .68 ** i;
      const x = 782 - 579 * ratio;
      const y = 421 - 262 * ratio;
      block('#191b26', x, y, ratio * 24, 614 * ratio + 194);
      line('#141522', 13 * ratio, x - 79 * ratio, y + 24 * ratio, x + 138 * ratio, y + 59 * ratio);
    }
    line('#24232e', 12, 0, 578, 768, 507);
  }

  const drawings = [dapple, embankment, corners, current, canopy, switchback, lines, shafts];

  function get(i) {
    const n = i % drawings.length;
    if (cache.has(n)) return cache.get(n);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = sides;
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    drawings[n](tools(ctx));
    const pixels = ctx.getImageData(0, 0, sides, sides);
    const a = pixels.data;
    let seed = 18891 + n;
    for (let j = 0; j < a.length; j += 4) {
      seed = (Math.imul(1664525, seed) + 1013904223) | 0;
      const grain = (seed / 2147483648) * 16;
      a[j] += grain;
      a[j + 1] += grain;
      a[j + 2] += grain;
    }
    ctx.putImageData(pixels, 0, 0);
    cache.set(n, canvas);
    return canvas;
  }

  return {get, clear: () => cache.clear()};
})();
