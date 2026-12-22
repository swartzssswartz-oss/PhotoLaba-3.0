// Проекция тех же пластин средствами Canvas 2D для браузеров без WebGL.
// Все контуры построены из тех же опорных точек, что и объёмная модель.
const LabPaper = (() => {
  'use strict';

  const cobalt = {
    cover: [
      [0, '#0b258b'],
      [0.14, '#1242df'],
      [0.30, '#1359ff'],
      [0.37, '#3477ff'],
      [0.44, '#1c5cff'],
      [0.62, '#103ce1'],
      [0.75, '#1035bd'],
      [0.87, '#164df3'],
      [1, '#0d2ca3']
    ],
    edge: [
      [0, '#1534cc'],
      [0.17, '#498aff'],
      [0.23, '#9fcaff'],
      [0.31, '#2263fc'],
      [0.49, '#112da4'],
      [0.57, '#284ef3'],
      [0.78, '#0448e6'],
      [0.86, '#66a0ff'],
      [1, '#1229a0']
    ],
    inside: [
      [0, '#081552'],
      [0.25, '#1434af'],
      [0.44, '#0a207e'],
      [0.59, '#071348'],
      [0.84, '#103ec5'],
      [1, '#0b226c']
    ],
    wall: '#061340',
    dark: '#030a23',
    shine: '#ceeeff',
    texture: 0.047
  };

  const silver = {
    cover: [
      [0, '#858994'],
      [0.08, '#b7bac0'],
      [0.21, '#f1f0ec'],
      [0.29, '#d4d4d4'],
      [0.42, '#999ca1'],
      [0.51, '#8a8d94'],
      [0.64, '#dddedf'],
      [0.69, '#f4f4ef'],
      [0.79, '#c3c6cb'],
      [1, '#8e929a']
    ],
    edge: [
      [0, '#818795'],
      [0.09, '#eceef2'],
      [0.23, '#696d77'],
      [0.32, '#fafafa'],
      [0.47, '#898c95'],
      [0.62, '#c2c2c7'],
      [0.74, '#fafafa'],
      [0.92, '#8b8c92'],
      [1, '#e2e3ea']
    ],
    inside: [
      [0, '#2d3037'],
      [0.13, '#8b8e96'],
      [0.24, '#32353c'],
      [0.46, '#75777e'],
      [0.58, '#43444a'],
      [0.79, '#24262a'],
      [0.89, '#a1a3a8'],
      [1, '#44474e']
    ],
    wall: '#1a1b20',
    dark: '#07080a',
    shine: '#ffffff',
    texture: 0.062
  };

  function gradient(ctx, stops, x1, y1, x2, y2) {
    const field = ctx.createLinearGradient(x1, y1, x2, y2);
    for (const [at, colour] of stops) {
      field.addColorStop(at, colour);
    }
    return field;
  }

  // Одна небольшая текстура на материал, без чтения кадров назад из GPU.
  function makeGrain(ctx, brushed) {
    const tile = document.createElement('canvas');
    tile.width = 192;
    tile.height = 192;
    const brush = tile.getContext('2d');
    if (!brush) return null;

    const pixels = brush.createImageData(192, 192);
    const data = pixels.data;
    let seed = 2731;
    const random = () => {
      seed = Math.imul(1664525, seed) + 1013904223 | 0;
      return (seed >>> 0) / 4294967296;
    };

    for (let y = 0; y < tile.height; y++) {
      const row = (random() - 0.5) * (brushed ? 100 : 10);
      for (let x = 0; x < tile.width; x++) {
        const i = 4 * (tile.width * y + x);
        const value = random() * 255 + row;
        data[i] = value;
        data[i + 1] = value;
        data[i + 2] = value;
        data[i + 3] = 255;
      }
    }

    brush.putImageData(pixels, 0, 0);
    return ctx.createPattern(tile, 'repeat');
  }

  function outline(paths) {
    const shape = new Path2D();
    for (const path of paths) {
      const [startX, startY] = path[0];
      shape.moveTo(startX, startY);
      for (let i = 1; i < path.length; i++) {
        const [x, y] = path[i];
        shape.lineTo(x, y);
      }
      shape.closePath();
    }
    return shape;
  }

  class Print {
    constructor(canvas, letter) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', {
        alpha: true
      });
      this.letter = letter;
      this.stock = letter.metal ? silver : cobalt;
      this.outline = outline(letter.paths);
      this.texture = makeGrain(this.ctx, !!letter.metal);
    }

    inks(pose) {
      const {ctx, stock} = this;
      const movement =
        Math.cos(pose.time * 0.62) * 0.11 +
        pose.x * 0.25 -
        pose.y * 0.18;

      this.cover = gradient(
        ctx,
        stock.cover,
        -1.12 + movement,
        0.96 - movement,
        1.1 + movement,
        -0.83 - movement
      );
      this.edge = gradient(
        ctx,
        stock.edge,
        -0.29 + movement,
        -1.15,
        0.47 + movement,
        1.12
      );
      this.inside = gradient(
        ctx,
        stock.inside,
        -1.24,
        0.9 + movement,
        1.25,
        -0.68 + movement
      );

      const shine = -1.8 + 3.6 * pose.wave;
      if (shine > -1.76 && shine < 1.76) {
        this.highlight = gradient(
          ctx,
          [
            [0, 'rgba(255,255,255,0)'],
            [0.5, 'rgba(255,255,255,.22)'],
            [1, 'rgba(255,255,255,0)']
          ],
          shine - 0.43,
          0.25,
          shine + 0.43,
          -0.25
        );
      } else {
        this.highlight = null;
      }
    }

    transform(matrix, i, z) {
      const a = i * 12;
      const depth = matrix[a + 11] + matrix[a + 8] * z;
      const scale = this.scale / (1 - depth * 0.067);
      const u = matrix[a + 9] + matrix[a + 6] * z;
      const v = matrix[a + 10] + matrix[a + 7] * z;

      this.ctx.setTransform(
        scale * matrix[a],
        -scale * matrix[a + 1],
        scale * matrix[a + 3],
        -scale * matrix[a + 4],
        this.canvas.width / 2 + scale * u,
        this.canvas.height / 2 - scale * v
      );
    }

    paint(fill) {
      this.ctx.fillStyle = fill;
      this.ctx.fill(this.outline, 'evenodd');
    }

    stroke(colour, width) {
      this.ctx.strokeStyle = colour;
      this.ctx.lineWidth = width;
      this.ctx.stroke(this.outline);
    }

    // Разделяем внутреннюю тень, боковую грань и блестящий кант.
    // Дальние пластины выводятся первыми, просветы остаются сквозными.
    plate(matrix, i) {
      const {letter, stock, ctx} = this;
      const z = letter.thickness * 0.5;
      const depth = i / (letter.count - 1);

      this.transform(matrix, i, -z);
      this.paint(stock.dark);
      this.stroke(stock.dark, 0.009);
      this.transform(matrix, i, 0);
      this.paint(stock.wall);
      this.stroke(stock.wall, 0.013);

      this.transform(matrix, i, z);
      this.paint(i === 0 ? this.cover : this.inside);
      if (depth > 0) {
        ctx.globalAlpha = depth * 0.43;
        this.paint(stock.dark);
        ctx.globalAlpha = 1;
      }

      this.stroke(this.edge, 0.009);
      ctx.globalAlpha = i ? 0.26 : 0.57;
      this.stroke(stock.shine, 0.0036);
      ctx.globalAlpha = 1;
    }

    finish() {
      const {ctx, stock} = this;
      if (this.highlight) {
        this.paint(this.highlight);
      }
      if (!this.texture) return;
      ctx.save();
      ctx.clip(this.outline, 'evenodd');
      ctx.resetTransform();
      ctx.globalAlpha = stock.texture;
      ctx.fillStyle = this.texture;
      ctx.fillRect(
        0,
        0,
        this.canvas.width,
        this.canvas.height
      );
      ctx.restore();
    }

    draw(pose, matrices) {
      const {ctx, canvas, letter} = this;
      ctx.resetTransform();
      ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );
      ctx.lineJoin = 'round';
      this.scale = LabType.projection(
        letter,
        canvas.width,
        canvas.height,
        pose
      );

      this.inks(pose);
      for (let i = letter.count - 1; i >= 0; i--) {
        this.plate(matrices, i);
      }
      this.finish();
    }

    dispose() {
      this.texture = null;
    }
  }

  return Print;
})();
