// Программный свет для двух наборных литер.
// Геометрия передаётся один раз, в движении меняются только позы слоёв.
const LabMetal = (() => {
  'use strict';

  const vertex = `#version 300 es
    precision highp float;

    layout(location=0) in vec3 point;
    layout(location=1) in vec3 normal;
    layout(location=2) in float radiusMix;
    layout(location=3) in vec3 axisX;
    layout(location=4) in vec3 axisY;
    layout(location=5) in vec3 axisZ;
    layout(location=6) in vec3 origin;

    uniform vec2 projection;
    uniform float layers;

    out vec3 eyePoint;
    out vec3 eyeNormal;
    out vec3 local;
    out vec3 sourceNormal;
    out float rim;

    flat out vec3 tangent;
    flat out vec3 vertical;
    flat out float layer;
    flat out float number;

    void main() {
      mat3 axes = mat3(axisX, axisY, axisZ);
      vec3 p = axes * point + origin;

      // Слабая перспектива длиннофокусной оптики.
      // Центр вращения находится в середине стопки.
      float camera = 1.0 - p.z * 0.067;
      gl_Position = vec4(
        p.xy * projection,
        -p.z * 0.29,
        camera
      );

      local = point;
      sourceNormal = normal;
      eyePoint = p;
      eyeNormal = axes * normal;
      tangent = axisX;
      vertical = axisY;
      rim = radiusMix;
      number = float(gl_InstanceID);
      layer = number / (layers - 1.0);
    }
  `;

  const fragment = `#version 300 es
    precision highp float;

    in vec3 eyePoint;
    in vec3 eyeNormal;
    in vec3 local;
    in vec3 sourceNormal;
    in float rim;

    flat in vec3 tangent;
    flat in vec3 vertical;
    flat in float layer;
    flat in float number;

    uniform vec2 lamp;
    uniform float time;
    uniform float open;
    uniform float pressure;
    uniform float silver;
    uniform float pulse;

    out vec4 pixel;

    // Мелкое зерно привязано к поверхности, а не к номеру кадра.
    float hash(vec2 uv) {
      vec3 p = fract(uv.xyx * vec3(.1031, .11369, .13787));
      p += dot(p, p.yzx + 19.19);
      return fract((p.x + p.y) * p.z);
    }

    float grain(vec2 point) {
      vec2 cell = floor(point);
      vec2 u = fract(point);
      u = u * u * (3.0 - 2.0 * u);
      float a = hash(cell);
      float b = hash(cell + vec2(1., 0.));
      float c = hash(cell + vec2(0., 1.));
      float d = hash(cell + vec2(1.));
      return mix(
        mix(a, b, u.x),
        mix(c, d, u.x),
        u.y
      ) - 0.5;
    }

    float band(float x, float centre, float width) {
      float edge = (x - centre) / width;
      return exp(-edge * edge);
    }

    float panel(
      float x,
      float start,
      float end,
      float penumbra
    ) {
      float a = smoothstep(
        start - penumbra,
        start + penumbra,
        x
      );
      float b = smoothstep(
        end - penumbra,
        end + penumbra,
        x
      );
      return a * (1.0 - b);
    }

    // Матовая шлифовка проката. Верхняя частота затухает при
    // уменьшении проекции, чтобы штрихи не мерцали при вращении.
    vec2 surface(vec2 sheet) {
      vec2 sampleSize = fwidth(sheet);
      float footprint = max(sampleSize.x, sampleSize.y);
      float fade = 1.0 - smoothstep(.003, .012, footprint);
      float lines = grain(sheet * vec2(5., 255.));
      float rough = grain(sheet * vec2(9., 730.));
      float dots = grain(sheet * vec2(284., 310.));
      float fine = grain(sheet * vec2(610., 610.));
      float enamel = dots * .41 + fine * .59 * fade;
      float rolled = lines * .36 + rough * .44 * fade;
      return vec2(enamel, rolled) * (.62 + fade * .38);
    }

    // Условная студия из двух софтбоксов, светлой стены
    // и узких чёрных флагов. Отражение оборачивается вокруг фаски.
    vec3 surround(vec3 r, vec3 pos) {
      float wall = r.y + .12 * pos.y - .12 * lamp.y;
      float ceiling = smoothstep(-.22, .75, wall);
      float floorLight = band(wall, -.85, .18);
      vec3 field = mix(
        vec3(.029, .034, .044),
        vec3(.46, .51, .63),
        ceiling
      );
      field += vec3(.41, .42, .43) * floorLight;

      float x = r.x + r.y * .20 + pos.x * .08;
      float key = panel(x, -.92, -.64, .043);
      float door = panel(x, .24, .51, .09);
      float strip = panel(wall, .27, .36, .04);
      float black = panel(x, -.18, -.06, .05);

      field += vec3(.87, .9, .98) * key;
      field += vec3(.73, .7, .65) * door;
      field += vec3(.7, .73, .79) * strip;
      field *= 1. - .88 * black;

      float rimLight = band(x, .83, .055);
      field += vec3(.88, .92, 1.) * rimLight;
      return field;
    }

    // Основные плоскости остаются читаемыми в любом положении.
    // На голубой эмали свет рассеян, на алюминии видны границы флагов.
    vec3 blueFace(vec2 p, float q, float glint, vec2 toothMap) {
      vec3 midnight = vec3(.018, .077, .41);
      vec3 cobalt = vec3(.047, .255, .921);
      vec3 ultramarine = vec3(.092, .381, 1.);
      vec3 ice = vec3(.38, .69, 1.);

      float high = .5 + .32 * p.y - .20 * p.x;
      float w = smoothstep(-.46, 1.04, high);
      vec3 colour = mix(midnight, cobalt, .41 + .59 * w);

      float arc = p.x * .78 + p.y * .39 + glint;
      float shoulder = band(arc, -.49, .65);
      colour = mix(colour, ultramarine, shoulder * .78);

      float blueLight = band(q, .48, .48);
      colour.gb += vec2(.062, .07) * blueLight;
      colour *= 1. - .16 * band(arc, .27, .28);

      float thin = band(q, -.485, .076);
      float wide = band(q, -.5, .34);
      float edge = band(arc, -.94, .2);
      colour += ice * (
        thin * .065 +
        wide * .133 +
        edge * .119
      );

      colour += toothMap.x * vec3(.095, .127, .13);
      return colour;
    }

    vec3 silverFace(vec2 p, float q, float glint, vec2 toothMap) {
      float direction = p.x * .76 + p.y * .46 + glint;
      float cloud = band(direction, -.68, .54);
      float high = band(q, .42, .43);
      float shade = band(q, -.15, .37);

      float light = .71;
      light += .115 * cloud;
      light += .22 * high;
      light += .062 * p.y;
      light -= .194 * shade;
      light -= .175 * band(direction, .33, .3);
      light += .10 * panel(direction, .58, 1.20, .21);
      light += .081 * band(q, -.82, .083);

      vec3 metal = vec3(.991, .997, 1.013) * light;
      vec3 bounce = vec3(.105, .112, .124);
      metal += bounce * band(direction, -.99, .24);
      metal += vec3(.04, .026, .007) * cloud;
      metal += vec3(.014, .024, .045) * shade;

      float tooth = toothMap.x * .091 + toothMap.y * .129;
      metal += vec3(tooth);
      return metal;
    }

    // Чем дальше слой от передней крышки, тем меньше прямого света.
    vec3 cutSurface(
      vec3 reflection,
      vec3 n,
      float side,
      float facing,
      float q
    ) {
      float back = smoothstep(.32, 1., layer);
      float fill = .97 - .33 * back;
      float wrap = .45 + .55 * max(0., n.y);
      float fraction = smoothstep(-.017, .018, local.z);
      float contact = .26 + .74 * fraction;
      float light = dot(reflection, vec3(.26, .59, .15));

      float brush = band(
        local.z,
        .0152,
        .0049
      );
      float reflectionLine = band(
        q - layer * 1.1,
        -.68,
        .19
      );

      float profile = .17 + wrap * .22;
      profile += .29 * light;
      profile += brush * .16;
      profile += .12 * reflectionLine;
      profile *= contact * fill;

      vec3 steel = vec3(.899, .925, .97) * profile;
      vec3 edge = vec3(.014, .114, .712) * (profile + .25);
      edge += vec3(.02, .08, .21) * reflectionLine;
      vec3 result = mix(edge, steel, silver);

      float key = 1.0 - facing;
      result *= .85 + side * .15;
      result += reflection * key * .075;
      return result;
    }

    vec3 shadePlates(
      vec3 face,
      vec3 walls,
      vec3 reflection,
      float side,
      float facing,
      float q
    ) {
      float front = 1. - step(.5, number);
      float contact = .47 + .27 * open;
      float taper = mix(1., .56, layer);
      float reflectionLine = band(
        q + layer * .8,
        -.12,
        .27
      );

      vec3 inner = face * taper * contact;
      inner += reflectionLine * mix(
        vec3(.023, .117, .283),
        vec3(.24, .24, .25),
        silver
      );

      // Фронтальные грани соседних пластин окрашены более плотно.
      vec3 base = mix(inner, face, front);
      vec3 colour = mix(base, walls, side);

      vec3 enamel = vec3(.108, .368, .996);
      vec3 foil = vec3(.958, .976, .997);
      vec3 crest = mix(enamel, foil, silver);
      float shine = rim * (.51 + .49 * facing);
      float mirror = .46 + reflection.g * .65;

      colour += crest * shine * mirror * (.76 - .19 * layer);
      float fresnel = pow(1.0 - facing, 3.);
      colour += fresnel * reflection * mix(.15, .30, silver);
      return colour;
    }

    void main() {
      vec3 n = normalize(eyeNormal);
      vec3 view = normalize(vec3(.0, .0, 15.) - eyePoint);
      float facing = clamp(dot(n, view), 0., 1.);
      float side = 1. - abs(normalize(sourceNormal).z);
      vec3 reflected = reflect(-view, n);
      vec3 reflection = surround(reflected, eyePoint);

      vec2 p = local.xy;
      vec2 uv = p + vec2(number * 1.4, 0.);
      vec2 toothMap = surface(uv);

      float displacement = dot(lamp, vec2(.21, -.19));
      float drift = .146 * sin(.68 * time + silver * 1.7);
      float glint = displacement + drift;
      float lean = dot(view, tangent) + dot(view, vertical);
      glint += (lean + .26) * .14;

      float q = p.x * .56 - p.y * .84;
      q += glint;
      q += .044 * p.x * p.x;

      vec3 face = silver < .5
        ? blueFace(p, q, glint, toothMap)
        : silverFace(p, q, glint, toothMap);

      float streak = band(
        q,
        -1.31 + 2.62 * pulse,
        .20
      );
      face += streak * (.14 - .095 * silver);
      face *= 1. + .036 * open - .07 * pressure;

      vec3 walls = cutSurface(
        reflection,
        n,
        side,
        facing,
        q
      );

      vec3 colour = shadePlates(
        face,
        walls,
        reflection,
        side,
        facing,
        q
      );

      // Слабый дизеринг 8-битного вывода.
      float dither = hash(gl_FragCoord.xy) - .5;
      colour += dither * (1. / 255.);
      pixel = vec4(clamp(colour, 0., 1.), 1.);
    }
  `;

  function compile(gl, kind, source) {
    const shader = gl.createShader(kind);
    if (!shader) throw new Error('Не удалось создать шейдер');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }

  function link(gl) {
    const program = gl.createProgram();
    if (!program) throw new Error('Не удалось создать программу');

    const stages = [];
    try {
      stages.push(compile(gl, gl.VERTEX_SHADER, vertex));
      stages.push(compile(gl, gl.FRAGMENT_SHADER, fragment));
      for (const stage of stages) {
        gl.attachShader(program, stage);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const details = stages
          .map(s => gl.getShaderInfoLog(s))
          .filter(Boolean)
          .join('\n');
        throw new Error(details || gl.getProgramInfoLog(program));
      }
      return program;
    } catch (err) {
      gl.deleteProgram(program);
      throw err;
    } finally {
      for (const shader of stages) {
        gl.deleteShader(shader);
      }
    }
  }

  function attributes(gl, index, size, stride, offset, instanced) {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(
      index,
      size,
      gl.FLOAT,
      false,
      stride,
      offset
    );
    if (instanced) {
      gl.vertexAttribDivisor(index, 1);
    }
  }

  function buffer(gl, target, data, usage) {
    const item = gl.createBuffer();
    if (!item) throw new Error('Не хватает памяти для графики');
    gl.bindBuffer(target, item);
    gl.bufferData(target, data, usage);
    return item;
  }

  function locations(gl, program) {
    const names = [
      'layers',
      'projection',
      'silver',
      'lamp',
      'time',
      'open',
      'pressure',
      'pulse'
    ];
    const result = {};
    for (const name of names) {
      result[name] = gl.getUniformLocation(program, name);
    }
    return result;
  }

  class Engine {
    constructor(canvas, letter) {
      const gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
        powerPreference: 'low-power',
        depth: true,
        stencil: false,
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: true
      });

      if (!gl) {
        throw new Error('WebGL 2 недоступен');
      }

      this.gl = gl;
      this.letter = letter;
      this.canvas = canvas;
      this.mesh = LabType.mesh(letter);
      this.configure();
    }

    configure() {
      const {gl, mesh, letter} = this;
      this.program = link(gl);
      this.locations = locations(gl, this.program);
      this.array = gl.createVertexArray();
      gl.bindVertexArray(this.array);

      this.geometry = buffer(
        gl,
        gl.ARRAY_BUFFER,
        mesh.vertices,
        gl.STATIC_DRAW
      );
      attributes(gl, 0, 3, mesh.stride, 0, false);
      attributes(gl, 1, 3, mesh.stride, 12, false);
      attributes(gl, 2, 1, mesh.stride, 24, false);

      this.indices = buffer(
        gl,
        gl.ELEMENT_ARRAY_BUFFER,
        mesh.indices,
        gl.STATIC_DRAW
      );
      const stride = 12 * Float32Array.BYTES_PER_ELEMENT;
      this.transforms = buffer(
        gl,
        gl.ARRAY_BUFFER,
        letter.count * stride,
        gl.DYNAMIC_DRAW
      );

      for (let i = 0; i < 4; i++) {
        attributes(
          gl,
          i + 3,
          3,
          stride,
          i * 12,
          true
        );
      }

      gl.bindVertexArray(null);
      gl.useProgram(this.program);
      gl.uniform1f(this.locations.layers, letter.count);
      gl.uniform1f(this.locations.silver, letter.metal);
      gl.clearColor(0, 0, 0, 0);
      gl.clearDepth(1);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.frontFace(gl.CCW);
    }

    draw(pose, frames) {
      const {
        gl,
        locations,
        letter,
        mesh
      } = this;

      const w = gl.drawingBufferWidth;
      const h = gl.drawingBufferHeight;
      if (!w || !h || gl.isContextLost()) return;

      const scale = LabType.projection(
        letter,
        w,
        h,
        pose
      );

      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.program);
      gl.bindVertexArray(this.array);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.transforms);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, frames);

      gl.uniform2f(
        locations.projection,
        2 * scale / w,
        2 * scale / h
      );
      gl.uniform2f(locations.lamp, pose.x, pose.y);
      gl.uniform1f(locations.time, pose.time);
      gl.uniform1f(locations.open, pose.open);
      gl.uniform1f(locations.pressure, pose.pressure);
      gl.uniform1f(locations.pulse, pose.wave);
      gl.drawElementsInstanced(
        gl.TRIANGLES,
        mesh.indices.length,
        gl.UNSIGNED_SHORT,
        0,
        letter.count
      );
      gl.bindVertexArray(null);
    }

    dispose() {
      const gl = this.gl;
      if (gl.isContextLost()) return;
      gl.deleteBuffer(this.transforms);
      gl.deleteBuffer(this.geometry);
      gl.deleteBuffer(this.indices);
      gl.deleteVertexArray(this.array);
      gl.deleteProgram(this.program);
    }
  }

  return Engine;
})();
