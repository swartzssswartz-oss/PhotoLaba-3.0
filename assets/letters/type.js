// СВЕМА ЛАБ / литеры. Все координаты заданы в плоскости печати.
// X направлен вправо, Y вверх, положительный Z — к зрителю.
const LabType = (() => {
  'use strict';

  const PI = Math.PI;
  const EPS = 1e-7;

  // Наружный контур идёт по часовой стрелке, просветы — против.
  // За счёт этого у любой кромки металл находится справа от касательной.
  class Contour {
    constructor(x, y) {
      this.points = [[x, y]];
    }

    line(x, y) {
      const p = this.points[this.points.length - 1];
      if (Math.hypot(x - p[0], y - p[1]) > EPS) {
        this.points.push([x, y]);
      }
      return this;
    }

    cubic(ax, ay, bx, by, x, y, steps = 20) {
      const [sx, sy] = this.points[this.points.length - 1];
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const u = 1 - t;
        const a = u * u * u;
        const b = 3 * u * u * t;
        const c = 3 * u * t * t;
        const d = t * t * t;
        this.line(
          a * sx + b * ax + c * bx + d * x,
          a * sy + b * ay + c * by + d * y
        );
      }
      return this;
    }

    close() {
      const points = this.points;
      const origin = points[0];
      const end = points[points.length - 1];
      const dx = end[0] - origin[0];
      const dy = end[1] - origin[1];
      if (Math.hypot(dx, dy) < EPS) {
        points.pop();
      }
      return points;
    }
  }

  // Широкая Ф с короткими выносными штрихами и оптически
  // выровненными просветами. В вершинах оставлена почти плоская дуга.
  function optical() {
    const body = new Contour(-0.238, 1.04)
      .line(0.238, 1.04)
      .line(0.238, 0.842)
      .cubic(
        0.836, 0.825,
        1.164, 0.524,
        1.164, 0
      )
      .cubic(
        1.164, -0.524,
        0.836, -0.825,
        0.238, -0.842
      )
      .line(0.238, -1.04)
      .line(-0.238, -1.04)
      .line(-0.238, -0.842)
      .cubic(
        -0.836, -0.825,
        -1.164, -0.524,
        -1.164, 0
      )
      .cubic(
        -1.164, 0.524,
        -0.836, 0.825,
        -0.238, 0.842
      )
      .close();

    const left = new Contour(-0.231, 0.445)
      .cubic(
        -0.512, 0.437,
        -0.671, 0.294,
        -0.671, 0,
        15
      )
      .cubic(
        -0.671, -0.294,
        -0.512, -0.437,
        -0.231, -0.445,
        15
      )
      .close();

    const right = left
      .map(([x, y]) => [-x, y])
      .reverse();

    return [body, left, right];
  }

  // Наборная К. Внутренние углы не сходятся в одной точке:
  // короткий горизонтальный штрих удерживает диагонали при повороте.
  function composition() {
    const body = new Contour(-0.929, 0.965)
      .line(-0.388, 0.965)
      .line(-0.388, 0.238)
      .line(-0.242, 0.238)
      .line(0.286, 0.965)
      .line(0.92, 0.965)
      .line(0.192, 0.049)
      .line(0.976, -0.965)
      .line(0.308, -0.965)
      .line(-0.247, -0.221)
      .line(-0.388, -0.221)
      .line(-0.388, -0.965)
      .line(-0.929, -0.965)
      .close();
    return [body];
  }

  // Профиль рёбер отличается от плоской графики тем, что даже
  // на большой глубине каждый экземпляр имеет собственную фаску.
  const letters = {
    optical: {
      paths: optical(),
      count: 19,
      thickness: 0.039,
      bevel: 0.0108,
      depth: 1.016,
      tilt: 0.225,
      pitch: 0.333,
      yaw: -0.463,
      size: 2.965,
      shift: 0.009,
      metal: 0
    },
    composition: {
      paths: composition(),
      count: 17,
      thickness: 0.042,
      bevel: 0.0092,
      depth: 0.96,
      tilt: -0.155,
      pitch: 0.292,
      yaw: 0.436,
      size: 3.17,
      shift: -0.019,
      metal: 1
    }
  };

  function normal(a, b) {
    const x = a[1] - b[1];
    const y = b[0] - a[0];
    const length = Math.hypot(x, y);
    return [x / length, y / length];
  }

  function border(path) {
    const n = path.length;
    return path.map((point, i) => {
      const prev = path[(i + n - 1) % n];
      const next = path[(i + 1) % n];
      const incoming = normal(prev, point);
      const outgoing = normal(point, next);
      const x = incoming[0] + outgoing[0];
      const y = incoming[1] + outgoing[1];
      const length = Math.hypot(x, y);
      const nx = x / length;
      const ny = y / length;
      const cosine = nx * outgoing[0] + ny * outgoing[1];
      const miter = Math.min(3.5, 1 / cosine);

      return {
        point,
        dx: nx * miter,
        dy: ny * miter,
        incoming,
        outgoing,
        smooth: cosine > 0.998 ? [nx, ny] : null
      };
    });
  }

  function offset(corner, inset) {
    return [
      corner.point[0] - corner.dx * inset,
      corner.point[1] - corner.dy * inset
    ];
  }

  // Трапеции между соседними горизонталями. Каждая горизонталь
  // проходит через вершину, поэтому порядок пересечений внутри полосы
  // постоянен. Один и тот же алгоритм покрывает обе буквы с просветами.
  function fillStrips(paths, emit) {
    const edges = [];
    const levels = new Set();

    for (const path of paths) {
      const count = path.length;
      for (let i = 0; i < count; i++) {
        const a = path[i];
        const b = path[(i + 1) % count];
        const dy = b[1] - a[1];
        levels.add(a[1]);
        if (Math.abs(dy) < EPS) continue;

        const slope = (b[0] - a[0]) / dy;
        edges.push({
          bottom: Math.min(a[1], b[1]),
          top: Math.max(a[1], b[1]),
          x: y => a[0] + slope * (y - a[1])
        });
      }
    }

    const y = Array.from(levels).sort((a, b) => a - b);
    for (let i = 1; i < y.length; i++) {
      const bottom = y[i - 1];
      const top = y[i];
      if (top - bottom < EPS) continue;
      const mid = (top + bottom) / 2;
      const active = edges
        .filter(edge => edge.bottom < mid && mid < edge.top)
        .sort((a, b) => a.x(mid) - b.x(mid));

      for (let j = 0; j + 1 < active.length; j += 2) {
        const left = active[j];
        const right = active[j + 1];
        emit(
          [left.x(bottom), bottom],
          [right.x(bottom), bottom],
          [right.x(top), top],
          [left.x(top), top]
        );
      }
    }
  }

  class Plate {
    constructor(letter) {
      this.vertices = [];
      this.indices = [];
      this.radius = letter.bevel;
      this.half = letter.thickness / 2;
      this.edges = letter.paths.map(border);
    }

    vertex(position, z, nx, ny, nz, bevel) {
      const index = this.vertices.length / 7;
      this.vertices.push(
        position[0],
        position[1],
        z,
        nx,
        ny,
        nz,
        bevel
      );
      return index;
    }

    quad(a, b, c, d) {
      this.indices.push(
        a, b, c,
        c, d, a
      );
    }

    caps() {
      const outlines = this.edges.map(path =>
        path.map(p => offset(p, this.radius))
      );
      const top = pos => this.vertex(
        pos,
        this.half,
        0, 0, 1,
        0
      );
      const bottom = pos => this.vertex(
        pos,
        -this.half,
        0, 0, -1,
        0
      );
      fillStrips(outlines, (a, b, c, d) => {
        this.quad(
          top(a),
          top(b),
          top(c),
          top(d)
        );
        this.quad(
          bottom(d),
          bottom(c),
          bottom(b),
          bottom(a)
        );
      });
    }

    // Профиль скругления задан в плоскости нормали к контуру.
    profile(angle, direction) {
      const nx = Math.sin(angle);
      const nz = Math.cos(angle);
      const shift = this.radius * (1 - nx);
      const height = this.half - this.radius * (1 - nz);
      return {
        inset: shift,
        height: height * direction,
        radial: nx,
        vertical: direction * nz,
        shine: Math.sin(2 * angle)
      };
    }

    sidePoint(edge, incoming, section) {
      const [nx, ny] = edge.smooth || (
        incoming ? edge.incoming : edge.outgoing
      );
      return this.vertex(
        offset(edge, section.inset),
        section.height,
        section.radial * nx,
        section.radial * ny,
        section.vertical,
        section.shine
      );
    }

    sides() {
      const steps = 4;
      const sweep = [];
      const step = PI / (steps * 2);
      for (let i = 0; i <= steps; i++) {
        sweep.push(this.profile(step * i, 1));
      }
      for (let i = steps; i >= 0; i--) {
        sweep.push(this.profile(step * i, -1));
      }

      for (const path of this.edges) {
        for (let i = 0; i < path.length; i++) {
          const a = path[i];
          const b = path[(i + 1) % path.length];
          let left = this.sidePoint(a, false, sweep[0]);
          let right = this.sidePoint(b, true, sweep[0]);

          for (let j = 1; j < sweep.length; j++) {
            const row = sweep[j];
            const nextLeft = this.sidePoint(a, false, row);
            const nextRight = this.sidePoint(b, true, row);
            this.quad(
              left,
              right,
              nextRight,
              nextLeft
            );
            left = nextLeft;
            right = nextRight;
          }
        }
      }
    }

    build() {
      this.caps();
      this.sides();
      return {
        vertices: new Float32Array(this.vertices),
        indices: new Uint16Array(this.indices),
        stride: 7 * Float32Array.BYTES_PER_ELEMENT
      };
    }
  }

  // Вычисляем позу каждой пластины один раз на кадр и передаём
  // её как атрибут экземпляра. Резервный 2D-рендер берёт те же числа.
  function arrange(letter, pose, frames) {
    const {
      time,
      x,
      y,
      open,
      pressure,
      wave
    } = pose;
    const angular = letter.metal === 1;
    const sign = angular ? 1 : -1;
    const breath = Math.sin(time * 0.71 + sign * 0.84);
    const orbit = Math.cos(time * 0.48 + sign * 2.23);
    const rise = Math.sin(time * 0.97 + sign * 1.42);
    const spread = 1 + open * 0.29 - pressure * 0.23;
    const depth = letter.depth * spread;
    const yaw = letter.yaw + 0.045 * orbit + 0.157 * x;
    const pitch = letter.pitch + 0.029 * breath + 0.104 * y;
    const tilt = letter.tilt + 0.033 * rise + 0.058 * x;
    const hover = open * 0.043 - pressure * 0.052;

    for (let i = 0; i < letter.count; i++) {
      const f = i / (letter.count - 1);
      const t = 0.5 - f;
      const edge = 4 * f * (1 - f);
      const roll = time * 0.92 + f * 3.55;
      const offset = wave - f;
      const ripple = Math.exp(-offset * offset * 13.0);
      const rippleWeight = ripple * Math.sin(offset * 7.0);
      const flight = edge * Math.sin(roll) * 0.022;
      const away = 0.068 * rippleWeight;
      const lift = 0.017 * breath + hover + away;
      const separation = open * (0.056 + 0.05 * Math.abs(y));
      const bend = (angular ? -1 : 1) * t * separation;
      const rz = tilt + bend + flight;
      const rx = pitch + 0.055 * t * y;
      const ry = yaw + 0.065 * t * x;

      const cs = Math.cos(rz);
      const sn = Math.sin(rz);
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);

      // Матрица Rz · Ry · Rx. Столбцы — направления локальных осей.
      const row = i * 12;
      frames[row] = cs * cy;
      frames[row + 1] = sn * cy;
      frames[row + 2] = -sy;
      frames[row + 3] = cs * sy * sx - sn * cx;
      frames[row + 4] = sn * sy * sx + cs * cx;
      frames[row + 5] = cy * sx;
      frames[row + 6] = cs * sy * cx + sn * sx;
      frames[row + 7] = sn * sy * cx - cs * sx;
      frames[row + 8] = cy * cx;

      const z = depth * t;
      const wind = edge * open * (angular ? 0.058 : 0.094);
      const arc = angular ? 0 : 0.036 * edge * orbit;
      const glide = t * sign * open * 0.14;

      frames[row + 9] =
        frames[row + 6] * z +
        glide +
        arc +
        wind * sign +
        x * 0.043;
      frames[row + 10] =
        frames[row + 7] * z +
        letter.shift +
        lift +
        flight -
        wind * y -
        y * 0.038;
      frames[row + 11] = frames[row + 8] * z;
    }
    return frames;
  }

  // Номинальный размер относится к высоте. Для узких окон ограничиваем
  // проекцию и по ширине, чтобы крайняя пластина оставалась в кадре.
  function projection(letter, width, height, pose) {
    const available = Math.min(
      width * 0.953,
      height
    );
    const factor = 1 + pose.open * 0.022 - pose.pressure * 0.027;
    return available / letter.size * factor;
  }

  return Object.freeze({
    letters,
    arrange,
    projection,
    mesh: letter => new Plate(letter).build()
  });
})();
