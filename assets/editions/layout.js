// Вырезы в процентах. Один контур обслуживает холст, миниатюры и печать.
const EditionLayout = (() => {
  'use strict';

  const cuts = {
    blind: [
      'Слепое пятно',
      [
        [0, 0], [100, 0], [100, 100], [0, 100], [0, 0],
        [52, 34], [52, 64], [84, 64], [84, 34], [52, 34], [0, 0]
      ]
    ],
    corner: [
      'Комната',
      [[0, 0], [100, 0], [100, 68], [64, 68], [64, 100], [0, 100]]
    ],
    shelfTop: [
      'Разлом сверху',
      [[0, 0], [100, 0], [100, 38], [62, 38], [62, 51], [33, 51], [33, 62], [0, 62]]
    ],
    shelfBottom: [
      'Разлом снизу',
      [[0, 62], [33, 62], [33, 51], [62, 51], [62, 38], [100, 38], [100, 100], [0, 100]]
    ],
    stairDown: [
      'Три ступени слева',
      [[0, 0], [33, 0], [33, 33], [66, 33], [66, 66], [100, 66], [100, 100], [0, 100]]
    ],
    stairUp: [
      'Три ступени справа',
      [[0, 0], [100, 0], [100, 100], [67, 100], [67, 67], [34, 67], [34, 34], [0, 34]]
    ],
    stairsFloor: [
      'Пролёт снизу',
      [[0, 48], [34, 48], [34, 32], [68, 32], [68, 16], [100, 16], [100, 100], [0, 100]]
    ],
    stairsRoof: [
      'Пролёт сверху',
      [[0, 0], [100, 0], [100, 52], [67, 52], [67, 60], [34, 60], [34, 67], [0, 67]]
    ]
  };

  for (const [key, label, left, right] of [
    ['east', 'Верхняя', 88, 60],
    ['transit', 'Средняя', 64, 36],
    ['west', 'Нижняя', 40, 12]
  ]) {
    cuts[key] = [
      label + ' диагональ · I',
      [[0, 0], [left, 0], [right, 100], [0, 100]]
    ];
    cuts[key + 'Rest'] = [
      label + ' диагональ · II',
      [[left + 1, 0], [100, 0], [100, 100], [right + 1, 100]]
    ];
  }

  Object.assign(cuts, EditionForms.cuts);
  const styles = new Map();
  const options = Object.entries(cuts).map(([key, [label]]) => [key, label]);
  const path = mask => Object.hasOwn(cuts, mask) ? cuts[mask][1] : null;

  function style(mask) {
    if (styles.has(mask)) return styles.get(mask);
    const points = path(mask);
    if (!points) return '';
    const coordinates = points
      .map(([x, y]) => x + '% ' + y + '%')
      .join(',');
    const css = 'polygon(evenodd,' + coordinates + ')';
    styles.set(mask, css);
    return css;
  }

  // У фигур с отверстием геометрический центр бывает вне изображения.
  function label(layer) {
    const [x, y, width = 100] = EditionForms.anchors[layer.mask] || [50, 50];
    return {x, y, width: layer.w * width / 100};
  }

  function clip(ctx, layer) {
    const {w, h, mask} = layer;
    const points = path(mask);

    ctx.beginPath();
    if (points) {
      points.forEach(([x, y], index) => {
        if (!index) ctx.moveTo(x * w / 100, y * h / 100);
        else ctx.lineTo(x * w / 100, y * h / 100);
      });
      ctx.closePath();
    } else if (mask === 'circle' || layer.t === 'circle') {
      ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 2 * Math.PI);
    } else if (mask === 'diamond') {
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w, h / 2);
      ctx.lineTo(w / 2, h);
      ctx.lineTo(0, h / 2);
      ctx.closePath();
    } else {
      ctx.rect(0, 0, w, h);
    }
    ctx.clip('evenodd');
  }

  const fonts = {
    sans: 'Arial',
    mono: 'Consolas',
    serif: 'Georgia',
    symbol: 'Segoe UI Symbol'
  };

  const count = item => Math.max(
    ...item.pages.flatMap(page => page.layers.map(layer => layer.photo || 0))
  );

  const catalog = [
    ...SecondEditions.map(item => ({...item, issue: 2})),
    ...PhotoEditions.map(item => ({...item, issue: 1}))
  ].map(item => ({
    ...item,
    slots: count(item),
    slides: item.pages
  }));

  // В паре перекрывающихся рамок одной серой заливки недостаточно.
  // Сохраняем различие пластин, даже когда снимки ещё не выбраны.
  function placeholder(spec, palette) {
    const steps = PrintInks.colors(spec.tint);
    if (steps.length) return steps[2];
    if (spec.photo % 2) return palette.gray;
    const rgb = hex => [1, 3, 5].map(n => parseInt(hex.slice(n, n + 2), 16));
    const gray = rgb(palette.gray);
    const bright = gray[0] * .21 + gray[1] * .72 + gray[2] * .07 > 135;
    const mix = gray.map(v => Math.round(.6 * v + (bright ? 0 : 102)));
    return '#' + mix.map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function layerFrom(spec, page, palette, prefix, index, issue) {
    const isText = spec.type === 'text';
    const object = {
      id: prefix + '_' + index,
      x: W * page + spec.x,
      y: spec.y,
      w: spec.w,
      h: spec.h ?? Math.ceil(spec.fs * 1.1),
      r: spec.r || 0,
      o: spec.o ?? 1,
      t: spec.type,
      col: palette[spec.color || 'ink']
    };

    if (spec.mask) object.mask = spec.mask;
    if (spec.blend) object.blend = spec.blend;
    if (isText) {
      const leading = 1.05;
      Object.assign(object, {
        txt: spec.text,
        fs: spec.fs,
        ff: fonts[spec.face] || fonts.sans,
        weight: spec.weight || 400,
        tracking: spec.tracking || 0,
        italic: Boolean(spec.italic),
        ta: spec.ta || 'left',
        leading
      });
    } else if (spec.photo) {
      const code = String(spec.photo).padStart(2, '0');
      Object.assign(object, {
        t: 'slot',
        photoIndex: spec.photo,
        tint: spec.tint || 'plain',
        angle: spec.angle || 0,
        sourceKey: prefix + '_source_' + spec.photo,
        name: 'Фото ' + code,
        col: issue === 2 ? placeholder(spec, palette) : palette.gray,
        labelColor: palette.paper,
        fit: 'cover',
        zoom: spec.zoom || 1,
        dx: spec.dx || 0,
        dy: spec.dy || 0,
        flipX: Boolean(spec.flipX),
        flipY: Boolean(spec.flipY)
      });
    }
    return object;
  }

  // Ключи источников уникальны в пределах каждого добавления.
  // Повторная вставка одной серии не связывает два независимых проекта.
  function compose(item, palette = item.palette, prefix = nid()) {
    const state = {
      fmt: item.fmt,
      n: item.pages.length,
      bg: [],
      L: []
    };

    item.pages.forEach((page, i) => {
      state.bg.push(palette[page.background]);
      for (const spec of page.layers) {
        const layer = layerFrom(spec, i, palette, prefix, state.L.length, item.issue);
        state.L.push(layer);
      }
    });
    return state;
  }

  function firstSlots(layers, target = null) {
    const list = [];
    const seen = new Set();

    const put = l => {
      if (!l || l.t !== 'slot' || l.locked) return;
      if (l.sourceKey && seen.has(l.sourceKey)) return;
      if (l.sourceKey) seen.add(l.sourceKey);
      list.push(l);
    };

    put(target);
    layers.forEach(put);
    return list;
  }

  function fill(layers, target, data) {
    const key = target.sourceKey;
    for (const layer of layers) {
      if (layer === target || (
        key &&
        layer.sourceKey === key &&
        !layer.locked &&
        layer.t === 'slot'
      )) {
        Object.assign(layer, data, {t: 'img'});
      }
    }
  }

  function sourceLayers(layers, target) {
    if (!target?.sourceKey) return [];
    return layers.filter(l =>
      l.sourceKey === target.sourceKey &&
      !l.locked &&
      l.t === target.t &&
      (l.t === 'slot' || l.a === target.a)
    );
  }

  // Для вставки в другой формат сохраняем пропорции всех объектов.
  // Лишнее место распределяется поровну между противоположными полями.
  function append(project, pages, targetHeight) {
    const height = FM[pages.fmt];
    const scale = Math.min(1, targetHeight / height);
    const offsetX = (W - W * scale) / 2;
    const offsetY = (targetHeight - height * scale) / 2;
    const start = project.n;

    for (const layer of pages.L) {
      const page = Math.max(0, Math.min(
        pages.n - 1,
        Math.floor((layer.x + layer.w / 2) / W)
      ));
      const x = layer.x - page * W;
      layer.x = (start + page) * W + offsetX + x * scale;
      layer.y = offsetY + layer.y * scale;
      layer.w *= scale;
      layer.h *= scale;
      if (layer.fs) layer.fs *= scale;
      if (layer.tracking) layer.tracking *= scale;
      project.L.push(layer);
    }

    project.bg.push(...pages.bg);
    project.n += pages.n;
    return start;
  }

  return {
    catalog,
    fonts,
    options,
    style,
    clip,
    label,
    compose,
    fill,
    firstSlots,
    sourceLayers,
    append
  };
})();
