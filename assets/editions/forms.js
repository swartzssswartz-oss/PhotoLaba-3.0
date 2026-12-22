// Печатные формы второго выпуска. Каждая форма остаётся одним слоем.
// Координаты заданы в долях рамки, контур одинаковый на экране и при печати.
const EditionForms = (() => {
  'use strict';

  const cuts = Object.create(null);
  const anchors = Object.create(null);
  const tau = Math.PI * 2;
  const round = n => Math.round(n * 10000) / 10000;
  const sheet = [[0, 0], [100, 0], [100, 100], [0, 100]];

  // Пары одинаковых отрезков между контурами гасятся правилом evenodd.
  // Это позволяет поддерживать отверстия и островки в CSS polygon().
  function shape(key, name, anchor, ...paths) {
    const [first] = paths[0];
    const points = [];
    for (const path of paths) {
      points.push(...path, path[0], first);
    }
    cuts[key] = [name, points.map(([x, y]) => [round(x), round(y)])];
    anchors[key] = anchor;
  }

  function rect(x, y, w, h) {
    return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  }

  function sample(steps, point) {
    return Array.from({length: steps + 1}, (_, i) => point(i / steps));
  }

  function arc(cx, cy, rx, ry, start = 0, end = 1, steps = 144) {
    return sample(steps, fraction => {
      const a = tau * (start + fraction * (end - start));
      return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    });
  }

  function capsule(x, y, w, h, rx, ry) {
    return [
      ...arc(x + rx, y + ry, rx, ry, .5, .75, 32),
      ...arc(x + w - rx, y + ry, rx, ry, .75, 1, 32),
      ...arc(x + w - rx, y + h - ry, rx, ry, 0, .25, 32),
      ...arc(x + rx, y + h - ry, rx, ry, .25, .5, 32)
    ];
  }

  function radial(key, name, inner, outer, start, end) {
    const middle = tau * (start + end) / 2;
    const radius = (inner + outer) / 2;
    const anchor = [
      50 + radius * Math.cos(middle),
      50 + radius * Math.sin(middle)
    ];
    shape(key, name, anchor, [
      ...arc(50, 50, outer, outer, start, end),
      ...arc(50, 50, inner, inner, end, start)
    ]);
  }

  shape('irisHole', 'Обратный круг', [50, 9], sheet, arc(50, 50, 32, 32));
  shape('irisRing', 'Кольцо', [50, 15], arc(50, 50, 50, 50), arc(50, 50, 22, 22));
  shape('irisBands', 'Линза Френеля', [50, 50],
    ...[50, 46, 42, 38, 34, 30, 26, 22, 18].map(r => arc(50, 50, r, r))
  );
  radial('irisFan', 'Азимут', 12, 50, -.25, .39);
  radial('irisBow', 'Свод', 24, 50, .5, 1);
  radial('irisWake', 'Кильватер', 24, 50, 0, .5);
  radial('irisTail', 'Поворот', 19, 50, .04, .72);
  shape('irisDawn', 'Восход', [50, 63], arc(50, 100, 50, 100, .5, 1));
  shape('irisDusk', 'Закат', [50, 37], arc(50, 0, 50, 100, 0, .5));
  shape('irisRoof', 'Верх арки', [50, 10], [
    [0, 100], [0, 0], [100, 0], [100, 100], ...arc(50, 100, 50, 76, 1, .5)
  ]);
  shape('irisGate', 'Глубокая арка', [50, 57], [
    ...arc(50, 39, 50, 39, .5, 1), [100, 100], [0, 100]
  ]);
  shape('irisMoon', 'Лунный край', [21, 50], [
    ...arc(50, 50, 50, 50, .25, .75),
    ...arc(50, 50, 13, 50, .75, 1.25)
  ]);

  // Два края одной линии. Изображения сохраняют независимую точку фокусировки.
  function horizon(key, name, y, amplitude, phase, drift) {
    const line = sample(132, u => {
      const wave = Math.sin(tau * u + phase);
      const ripple = Math.cos(u * 4.5 * Math.PI + phase);
      return [100 * u, y + drift * (u - .5) + amplitude * (wave + .23 * ripple)];
    });
    shape(key + 'Sky', name + ' · верх', [50, y / 2], [
      [0, 0], [100, 0], ...line.slice().reverse()
    ]);
    shape(key + 'Land', name + ' · низ', [50, 50 + y / 2], [
      ...line, [100, 100], [0, 100]
    ]);
  }
  horizon('thaw', 'Проталина', 38, 11, .25, -15);
  horizon('tide', 'Половодье', 64, 14, 2.25, 7);
  horizon('wind', 'Ветер', 52, 21, 1.4, -2);
  shape('ribbon', 'Лента', [50, 50], [
    ...sample(128, t => [t * 100, 28 + Math.sin(t * tau) * 24]),
    ...sample(128, t => [100 - t * 100, 72 - Math.sin(t * tau) * 24])
  ]);

  function ribs(n, fraction, horizontal = false) {
    const width = 100 / n;
    return Array.from({length: n}, (_, i) => horizontal
      ? rect(0, i * width, 100, fraction * width)
      : rect(i * width, 0, fraction * width, 100)
    );
  }

  for (const n of [3, 7, 17]) {
    shape('slats' + n, 'Переплёт · ' + n, [50 - 25 / n, 50, 30 / n], ...ribs(n, .5));
  }
  shape('sweep', 'Створки', [78, 50],
    rect(0, 0, 6, 100),
    rect(16, 0, 9, 100),
    rect(33, 0, 18, 100),
    rect(56, 0, 44, 100)
  );
  shape('shutter', 'Развёртка', [50, 48.4, 11], ...ribs(13, .58, true));
  shape('shutterWide', 'Выдержка', [50, 47],
    rect(0, 0, 100, 8),
    rect(0, 12, 100, 15),
    rect(0, 31, 100, 42),
    rect(0, 77, 100, 12),
    rect(0, 93, 100, 7)
  );
  shape('venetian', 'Под углом', [50, 50, 16],
    ...Array.from({length: 7}, (_, i) => {
      const y = i * 12;
      return [[0, y + 19], [100, y], [100, y + 9], [0, y + 28]];
    })
  );

  shape('glass', 'Стекло', [50, 50], capsule(0, 0, 100, 100, 10, 22));
  shape('bullet', 'Тоннель', [50, 50], capsule(0, 0, 100, 100, 50, 26));
  shape('port', 'Окно вагона', [50, 50], capsule(0, 0, 100, 100, 13, 12));
  shape('station', 'Три пролёта', [50, 50],
    capsule(0, 0, 20, 100, 9, 8),
    capsule(24, 0, 52, 100, 9, 8),
    capsule(80, 0, 20, 100, 9, 8)
  );
  shape('twinGlass', 'Бинокль', [28, 50],
    capsule(0, 0, 48, 100, 24, 38),
    capsule(52, 0, 48, 100, 24, 38)
  );
  shape('louvres', 'Фонарь', [50, 50, 12],
    ...Array.from({length: 5}, (_, n) => {
      const y = [24, 9, 0, 9, 24][n];
      return capsule(n * 21, y, 16, 100 - y * 2, 8, 9);
    })
  );
  shape('loggia', 'Лоджии', [50, 39],
    rect(0, 0, 22, 19), rect(25, 0, 75, 19),
    rect(0, 22, 75, 35), rect(78, 22, 22, 35),
    rect(0, 60, 22, 18), rect(25, 60, 75, 18),
    rect(0, 81, 75, 19), rect(78, 81, 22, 19)
  );

  shape('letterP', 'Литера П', [50, 13], [
    [0, 0], [100, 0], [100, 100], [69, 100],
    [69, 27], [31, 27], [31, 100], [0, 100]
  ]);
  shape('letterI', 'Литера И', [50, 50], [
    [0, 0], [28, 0], [28, 56], [72, 0], [100, 0],
    [100, 100], [72, 100], [72, 44], [28, 100], [0, 100]
  ]);
  shape('letterT', 'Литера Т', [50, 49], [
    [0, 0], [100, 0], [100, 28], [66, 28],
    [66, 100], [34, 100], [34, 28], [0, 28]
  ]);
  shape('letterO', 'Литера О', [50, 13],
    capsule(0, 0, 100, 100, 49, 39),
    capsule(33, 24, 34, 52, 17, 16)
  );
  shape('letterK', 'Литера К', [20, 50], [
    [0, 0], [30, 0], [30, 40], [63, 0], [99, 0],
    [58, 47], [100, 100], [62, 100], [30, 58], [30, 100], [0, 100]
  ]);
  shape('letterM', 'Литера М', [50, 51], [
    [0, 100], [0, 0], [29, 0], [50, 35], [71, 0], [100, 0],
    [100, 100], [73, 100], [73, 47], [50, 82], [27, 47], [27, 100]
  ]);
  shape('arrowTurn', 'Разворот', [50, 38], [
    [1, 27], [46, 27], [46, 0], [100, 50], [46, 100],
    [46, 73], [1, 73], [21, 50]
  ]);
  shape('fork', 'Развилка', [50, 59], [
    [0, 0], [34, 0], [50, 34], [66, 0], [100, 0],
    [66, 61], [66, 100], [34, 100], [34, 61]
  ]);
  shape('oblique', 'Полоса отчуждения', [50, 50], [
    [53, 0], [100, 0], [47, 100], [0, 100]
  ]);
  shape('spire', 'Треугольник', [50, 63], [[50, 0], [100, 100], [0, 100]]);
  shape('illuminator', 'Ближний свет', [55, 50], [
    [0, 45], [100, 0], [100, 100], [0, 55]
  ]);
  shape('drift', 'Дрейф', [50, 50], [
    ...sample(72, t => [t * 100, 14 + Math.sin(t * tau) * 13]),
    ...sample(72, t => [100 - t * 100, 86 + Math.sin(t * tau) * 13])
  ]);
  return {cuts, anchors};
})();
