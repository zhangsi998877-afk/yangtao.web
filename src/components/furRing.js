// Adapted from the supplied Fuzzhollow WebGL ring. Limit tilt so the photo stays in the opening.
const TAU = Math.PI * 2,
  HALF = 3.35;
const R = 0.343,
  TUBE = 0.063,
  CAM = 3.6,
  SEG = 4,
  FU = 96,
  FV = 28;

// ---------- motion: one 3.35 s move, played forward then back ----------
// time, tilt (deg), roll (deg), drop, fur length, starting lean, bend, outward sweep
const KEYS = [
  [0.0, 2, 0, 0.0, 1.0, 0.5, 0.7, 0.1],
  [0.3, 2, 0, 0.004, 0.86, 0.45, 0.8, 0.1],
  [0.6, 3, 0, 0.006, 0.62, 0.95, 0.85, 0.15],
  [0.8, 5, 1, 0.008, 0.62, 0.9, 0.8, 0.55],
  [1.0, 8, 3, 0.006, 0.88, 0.62, 0.75, 2.3],
  [1.2, 23, 10, -0.008, 0.88, 0.6, 0.75, 2.3],
  [1.4, 43, 19, -0.014, 0.78, 0.48, 0.72, 1.2],
  [1.6, 56, 18, -0.006, 0.72, 0.52, 0.75, 0.8],
  [2.0, 62, 10, 0.012, 0.84, 0.35, 0.65, 0.5],
  [2.4, 65, 4, 0.016, 0.88, 0.3, 0.6, 0.5],
  [2.8, 73, 1, 0.02, 0.8, 0.4, 0.65, 0.4],
  [3.1, 82, -2, 0.034, 0.72, 0.45, 0.7, 0.35],
  [3.35, 88, -5, 0.052, 0.66, 0.5, 0.7, 0.3],
];
const slopes = KEYS[0].map((_, c) => {
  const n = KEYS.length,
    d = [],
    m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((KEYS[i + 1][c] - KEYS[i][c]) / (KEYS[i + 1][0] - KEYS[i][0]));
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  return m;
});
function pose(time) {
  let p = time % (HALF * 2);
  if (p < 0) p += HALF * 2;
  if (p > HALF) p = HALF * 2 - p;
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
  const a = KEYS[i],
    b = KEYS[i + 1],
    h = b[0] - a[0],
    s = (p - a[0]) / h,
    s2 = s * s,
    s3 = s2 * s;
  return a.map(
    (v, c) =>
      (2 * s3 - 3 * s2 + 1) * v +
      (s3 - 2 * s2 + s) * h * slopes[c][i] +
      (3 * s2 - 2 * s3) * b[c] +
      (s3 - s2) * h * slopes[c][i + 1],
  );
}

// ---------- shaders ----------
const COMMON = `#version 300 es
precision highp float;
uniform mat3 uRot; uniform vec3 uMove; uniform float uAspect, uZoom;
vec4 project(vec3 p){ p = uRot * p * uZoom + uMove; float w = ${CAM.toFixed(2)} - p.z; return vec4(p.x * 2. / uAspect * ${CAM.toFixed(2)}, p.y * 2. * ${CAM.toFixed(2)}, -p.z * .5 * w, w); }`;
const PAINT = `
uniform vec3 uA, uB, uRootA, uRootB, uTipA, uTipB; uniform float uFrost; uniform vec2 uFade;
float hue(vec3 e, float n){ return (1. - smoothstep(-.45, .55, dot(e.xy, uFade) + n)); }`;
const STRAND_V = `${COMMON}${PAINT}
layout(location=0) in vec2 aSide;
layout(location=1) in vec4 aRoot;
layout(location=2) in vec4 aRand;
layout(location=3) in vec2 aGather;
uniform vec2 uClip; uniform float uLen, uLean, uBendA, uSweep, uWidth, uPx; uniform sampler2D uBrush; uniform vec3 uLight;
out vec3 vCol; out float vAlpha;
void main(){
  float t = aSide.y, u = aRoot.x, v = aRoot.y;
  vec3 E = vec3(cos(u), sin(u), 0.), T = vec3(-sin(u), cos(u), 0.), Z = vec3(0., 0., 1.);
  vec3 N = E * cos(v) + Z * sin(v), B = -E * sin(v) + Z * cos(v);
  vec3 wn = uRot * N;
  if (wn.z < -.45) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec3 P0 = E * ${R.toFixed(3)} + N * ${TUBE.toFixed(3)};
  vec4 r0 = project(P0); vec2 rq = r0.xy / r0.w; if (rq.x < uClip.x || rq.x > uClip.y) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float flow = sin(u * 3. + 1.3) * .35 + sin(u * 7. - v * 2. + .4) * .30 + sin(v * 3. + u * 11.) * .22 + (aRoot.w - .5) * 1.1 + (aRand.x - .5) * .34;
  vec3 F = normalize(-T * cos(flow) * .62 + B * (sin(flow) - cos(v) * 1.05 - sin(v) * uSweep * 1.3));
  float fly = step(.93, aRand.w);
  float L = .106 * uLen * (.45 + .68 * aRand.y) * (.82 + .36 * aRoot.w) * (1. + fly * .42);
  float a0 = uLean * (.75 + .5 * aRand.z), a = max(.05, uBendA * (.6 + .8 * aRand.x)), s = a0 + a * t;
  vec3 p = P0 + L * (N * (sin(s) - sin(a0)) + F * (cos(a0) - cos(s))) / a;
  float gather = t * t * (1. - fly * .8) * mix(.62, 1., smoothstep(.25, .5, uLean));
  p += (T * aGather.x + B * aGather.y) * gather;
  p += (T * sin(t * 5. + aRand.x * 40.) + B * cos(t * 4. + aRand.y * 40.)) * L * .035 * t;
  vec3 down = vec3(0., -1., 0.) * uRot;
  p += down * L * t * t * .12;
  vec2 br = texture(uBrush, vec2(u / ${TAU.toFixed(5)}, v / ${TAU.toFixed(5)})).xy;
  float bl = min(1., length(br));
  // stroking turns a strand, it never makes it longer
  float len = length(p - P0); p += (T * br.x + B * br.y) * L * t * (.9 + .5 * t) * .95 - N * L * t * bl * .62;
  p = P0 + (p - P0) * min(1., len * (1. + .08 * bl) / max(length(p - P0), 1e-5));
  gl_Position = project(p);
  // face the ribbon to the screen
  vec3 dirv = N * cos(s) * (1. - .6 * bl) + F * sin(s) + (T * br.x + B * br.y) * (.9 + t) + (T * aGather.x + B * aGather.y) * 2. * t / L;
  vec4 q = project(p + dirv * .004);
  vec2 d = q.xy / q.w - gl_Position.xy / gl_Position.w; d.x *= uAspect; d = normalize(d + 1e-6);
  float w = uWidth * (.75 + .5 * aRand.z) * (1. - .78 * t * t), wmin = uPx * .85;
  vAlpha = min(1., w / wmin) * (1. - smoothstep(.6, 1., t) * .8);
  w = max(w, wmin);
  vec2 off = vec2(-d.y, d.x) * aSide.x * w; off.x /= uAspect;
  gl_Position.xy += off * gl_Position.w;
  // paint
  float h = hue(P0 * 2.7, (aRoot.w - .5) * .16 + (aRand.x - .5) * .08);
  vec3 base = mix(uA, uB, h), root = mix(uRootA, uRootB, h), tip = mix(uTipA, uTipB, h);
  float up = smoothstep(.0, .6, t), core = 1. - smoothstep(.15, 1., length(aGather) / .014);
  vec3 c = mix(root, base, mix(up * (.55 + .45 * core), 1., smoothstep(.5, .9, t))) * mix(.74 + .42 * core, 1.06, smoothstep(.35, .85, t));
  vec3 wt = normalize(uRot * dirv);
  float lit = clamp(dot(wn, uLight) * .5 + .5, 0., 1.), tl = dot(wt, uLight), th = dot(wt, normalize(uLight + vec3(0., 0., 1.)));
  c *= .86 + .30 * lit + .12 * sqrt(max(0., 1. - tl * tl));
  c *= .90 + .22 * aRand.y;
  c *= 1. - .30 * bl * (1. - smoothstep(.1, .7, t));
  c = mix(c, tip, step(.72, aRand.z) * .52 * up);
  float rim = pow(1. - clamp(wn.z, 0., 1.), 2.2);
  float halo = (1. - smoothstep(-.1, .45, wn.z));
  c = mix(c, mix(base, tip, .78) * 1.05, halo * smoothstep(.05, .5, t) * .85);
  c = mix(c, tip, clamp(smoothstep(.4, 1., t) * (.30 + uFrost + .55 * rim) * (.55 + .6 * lit), 0., .92));
  c += tip * pow(sqrt(max(0., 1. - th * th)), 40.) * .08 * up * (.4 + aRand.z);
  vCol = c;
}`;
const STRAND_F = `#version 300 es
precision highp float; in vec3 vCol; in float vAlpha; out vec4 o; void main(){ o = vec4(vCol, vAlpha); }`;
const BODY_V = `${COMMON}${PAINT}
layout(location=0) in vec2 aUV; uniform vec3 uLight; out vec3 vCol;
void main(){ float u = aUV.x, v = aUV.y; vec3 E = vec3(cos(u), sin(u), 0.), N = E * cos(v) + vec3(0., 0., 1.) * sin(v);
  gl_Position = project(E * ${R.toFixed(3)} + N * ${(TUBE * 0.98).toFixed(4)});
  float h = hue((E * ${R.toFixed(3)} + N * .09) * 2.7, 0.); vCol = mix(uRootA, uRootB, h) * (.5 + .5 * clamp(dot(uRot * N, uLight) * .5 + .5, 0., 1.)); }`;
const BODY_F = `#version 300 es
precision highp float; in vec3 vCol; out vec4 o; void main(){ o = vec4(vCol, 1.); }`;
const QUAD_V = `#version 300 es
out vec2 uv; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2. - 1., .999, 1.); }`;
const BG_F = `#version 300 es
precision highp float; in vec2 uv; uniform vec3 uBg; uniform float uAspect; out vec4 o;
void main(){ vec2 q = (uv - vec2(.62, .62)) * vec2(uAspect, 1.); o = vec4(uBg * (1.004 - .004 * smoothstep(.1, 1.1, length(q))), 1.); }`;
const BLUR_F = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D uTex; uniform vec2 uStep; uniform float uSigma; out vec4 o;
void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -14; i <= 14; i++){ float g = exp(-.5 * float(i * i) / (uSigma * uSigma)); c += texture(uTex, uv + uStep * float(i)).rgb * g; w += g; } o = vec4(c / w, 1.); }`;
const MIX_F = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D uSharp, uSoft; uniform vec4 uGlass; uniform vec3 uPanel; out vec4 o;
float n(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){ bool g = uv.x >= uGlass.x && uv.x < uGlass.z && uv.y >= uGlass.y && uv.y < uGlass.w;
  vec3 c = g ? mix(texture(uSoft, uv).rgb, uPanel, .10) : texture(uSharp, uv).rgb;
  o = vec4(c + (n(gl_FragCoord.xy) - .5) / 160., 1.); }`;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255);

function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function grow(count) {
  const r = rng(7),
    GU = 62,
    GV = 19,
    tufts = [];
  for (let j = 0; j < GV; j++)
    for (let i = 0; i < GU; i++)
      tufts.push([((i + (j % 2) * 0.5 + (r() - 0.5) * 0.9) / GU) * TAU, ((j + (r() - 0.5) * 0.9) / GV) * TAU, r()]);
  const root = new Float32Array(count * 4),
    rand = new Float32Array(count * 4),
    gather = new Float32Array(count * 2);
  const wrap = (d) => d - TAU * Math.round(d / TAU);
  const seeds = [];
  for (let k = 0; k < count; k++) {
    let u, v;
    do {
      u = r() * TAU;
      v = r() * TAU;
    } while (r() > (R + TUBE * Math.cos(v)) / (R + TUBE));
    seeds.push([u, v]);
  }
  seeds.sort((a, b) => Math.cos(b[0]) - Math.cos(a[0]));
  const near = seeds.findIndex((q) => Math.cos(q[0]) < -0.36);
  for (let i = near - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1)),
      t = seeds[i];
    seeds[i] = seeds[j];
    seeds[j] = t;
  }
  for (let k = 0; k < count; k++) {
    const [u, v] = seeds[k];
    const cu = Math.floor((u / TAU) * GU),
      cv = Math.floor((v / TAU) * GV),
      ru = R + TUBE * Math.cos(v);
    let best = 9,
      bt = null,
      bx = 0,
      by = 0;
    for (let dj = -2; dj <= 2; dj++)
      for (let di = -2; di <= 2; di++) {
        const tf = tufts[((cv + dj + GV) % GV) * GU + ((cu + di + GU) % GU)],
          x = wrap(tf[0] - u) * ru,
          y = wrap(tf[1] - v) * TUBE,
          d = x * x + y * y;
        if (d < best) {
          best = d;
          bt = tf;
          bx = x;
          by = y;
        }
      }
    root.set([u, v, 0, bt[2]], k * 4);
    rand.set([r(), r(), r(), r()], k * 4);
    const g = 0.7 + 0.28 * r();
    gather.set([bx * g, by * g], k * 2);
  }
  return { root, rand, gather, near };
}

export const createFurRing = (canvas, options = {}) => {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const make = (vs, fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const loc = {},
      n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(p, i);
      loc[a.name] = gl.getUniformLocation(p, a.name);
    }
    return { p, loc };
  };
  const strand = make(STRAND_V, STRAND_F),
    body = make(BODY_V, BODY_F),
    bg = make(QUAD_V, BG_F),
    blur = make(QUAD_V, BLUR_F),
    mixer = make(QUAD_V, MIX_F);
  const COUNT = options.count || 42000,
    hair = grow(COUNT),
    THIN = 7500,
    thin = grow(THIN);
  const buf = (data, target = gl.ARRAY_BUFFER) => {
    const b = gl.createBuffer();
    gl.bindBuffer(target, b);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    return b;
  };

  const ribbon = [];
  for (let i = 0; i <= SEG; i++) ribbon.push(-1, i / SEG, 1, i / SEG);
  const coat = (h) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    buf(new Float32Array(ribbon));
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    [
      [1, h.root, 4],
      [2, h.rand, 4],
      [3, h.gather, 2],
    ].forEach(([l, d, n]) => {
      buf(d);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(l, 1);
    });
    return vao;
  };
  const strandVao = coat(hair),
    thinVao = coat(thin);
  const bodyVao = gl.createVertexArray();
  gl.bindVertexArray(bodyVao);
  const bv = [],
    bi = [],
    MU = 120,
    MV = 32;
  for (let i = 0; i <= MU; i++) for (let j = 0; j <= MV; j++) bv.push((i / MU) * TAU, (j / MV) * TAU);
  for (let i = 0; i < MU; i++)
    for (let j = 0; j < MV; j++) {
      const a = i * (MV + 1) + j,
        b = a + MV + 1;
      bi.push(a, b, a + 1, b, b + 1, a + 1);
    }
  buf(new Float32Array(bv));
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  buf(new Uint16Array(bi), gl.ELEMENT_ARRAY_BUFFER);
  const emptyVao = gl.createVertexArray();
  gl.bindVertexArray(null);

  const texture = (
    w,
    h,
    filter,
    data = null,
    internal = gl.RGBA8,
    type = gl.UNSIGNED_BYTE,
    wrap = gl.CLAMP_TO_EDGE,
  ) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, gl.RGBA, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };
  const target = (w, h, msaa) => {
    const tex = texture(w, h, gl.LINEAR),
      fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const o = { w, h, tex, fbo };
    if (msaa) {
      o.ms = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, o.ms);
      const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
      o.rbs = [
        [gl.RGBA8, gl.COLOR_ATTACHMENT0],
        [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT],
      ].map(([f, a]) => {
        const rb = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, rb);
        return rb;
      });
    }
    return o;
  };
  const drop = (o) => {
    if (!o) return;
    gl.deleteTexture(o.tex);
    gl.deleteFramebuffer(o.fbo);
    if (o.ms) {
      gl.deleteFramebuffer(o.ms);
      o.rbs.forEach((r) => gl.deleteRenderbuffer(r));
    }
  };

  // brush field: how far each patch of fur is pushed, with its own spring
  const field = new Float32Array(FU * FV * 4),
    speed = new Float32Array(FU * FV * 2);
  const brushTex = texture(FU, FV, gl.NEAREST, field, gl.RGBA16F, gl.FLOAT, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  let W = 0,
    H = 0,
    sharp,
    low,
    blurA,
    blurB,
    awake = false;
  const S = { zoom: 1, x: 0.007, y: 0.012, glass: [0, 0, 0.5, 1], look: null, pointer: null, density: 1 };
  const setLook = (l) => {
    S.look = {};
    for (const k of ["bg", "panel", "a", "b", "rootA", "rootB", "tipA", "tipB"])
      S.look[k] = typeof l[k] === "string" ? hex(l[k]) : l[k];
    S.look.frost = l.frost || 0;
  };
  const resize = (w, h) => {
    if (w === W && h === H) return;
    W = canvas.width = w;
    H = canvas.height = h;
    [sharp, low, blurA, blurB].forEach(drop);
    sharp = target(W, H, true);
    const lw = Math.max(64, Math.round((W * 200) / H)),
      lh = 200;
    low = target(lw, lh, true);
    blurA = target(lw, lh);
    blurB = target(lw, lh);
  };

  let rot = new Float32Array(9),
    move = [0, 0, 0];
  const place = (q) => {
    const x = (q[1] * 0.16 * Math.PI) / 180,
      z = (q[2] * Math.PI) / 180,
      cx = Math.cos(x),
      sx = Math.sin(x),
      cz = Math.cos(z),
      sz = Math.sin(z);
    rot = new Float32Array([cz, sz, 0, -sz * cx, cz * cx, sx, sz * sx, -cz * sx, cx]);
    move = [S.x, S.y - q[3] * 0.12, 0];
  };
  const brush = (dt) => {
    const P = S.pointer,
      asp = W / H,
      reach = 0.135 * S.zoom,
      m = rot;
    let busy = false;
    for (let j = 0; j < FV; j++) {
      const v = ((j + 0.5) / FV) * TAU,
        cv = Math.cos(v),
        sv = Math.sin(v);
      for (let i = 0; i < FU; i++) {
        const k = j * FU + i,
          f = k * 4,
          s = k * 2;
        let fx = 0,
          fy = 0;
        if (P && P.on) {
          const u = ((i + 0.5) / FU) * TAU,
            cu = Math.cos(u),
            su = Math.sin(u),
            n = [cu * cv, su * cv, sv];
          const nz = m[2] * n[0] + m[5] * n[1] + m[8] * n[2];
          if (nz > -0.2) {
            const rr = TUBE + 0.06,
              p = [cu * R + n[0] * rr, su * R + n[1] * rr, n[2] * rr],
              px = (m[0] * p[0] + m[3] * p[1] + m[6] * p[2]) * S.zoom + move[0],
              py = (m[1] * p[0] + m[4] * p[1] + m[7] * p[2]) * S.zoom + move[1];
            const dx = px - P.x * asp,
              dy = py - P.y,
              d = Math.hypot(dx, dy);
            if (d < reach) {
              const w = 1 - d / reach,
                g = w * w * (3 - 2 * w),
                ax = (dx / (d + 0.02)) * 0.9 * P.push + P.vx * 2.2,
                ay = (dy / (d + 0.02)) * 0.9 * P.push + P.vy * 2.2;
              const T = [-su, cu, 0],
                B = [-cu * sv, -su * sv, cv],
                dot = (V) =>
                  ax * (m[0] * V[0] + m[3] * V[1] + m[6] * V[2]) + ay * (m[1] * V[0] + m[4] * V[1] + m[7] * V[2]);
              fx = dot(T) * g * 330;
              fy = dot(B) * g * 330;
            }
          }
        }
        speed[s] += (fx - field[f] * 150 - speed[s] * 13) * dt;
        speed[s + 1] += (fy - field[f + 1] * 150 - speed[s + 1] * 13) * dt;
        field[f] = Math.max(-1.8, Math.min(1.8, field[f] + speed[s] * dt));
        field[f + 1] = Math.max(-1.8, Math.min(1.8, field[f + 1] + speed[s + 1] * dt));
        if (Math.abs(field[f]) + Math.abs(field[f + 1]) > 0.002) busy = true;
      }
    }
    if (busy || awake) {
      gl.bindTexture(gl.TEXTURE_2D, brushTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, FU, FV, gl.RGBA, gl.FLOAT, field);
    }
    awake = busy;
  };

  const LIGHT = [0.42, 0.62, 0.66];
  const scene = (o, q, bgColor, vao, count, width, scissor, clip = [-2, 2]) => {
    const L = S.look,
      asp = W / H;
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.ms);
    gl.viewport(0, 0, o.w, o.h);
    if (scissor) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(...scissor);
    }
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(bg.p);
    gl.bindVertexArray(emptyVao);
    gl.depthMask(false);
    gl.uniform3fv(bg.loc.uBg, bgColor);
    gl.uniform1f(bg.loc.uAspect, asp);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.depthMask(true);
    for (const pr of [body, strand]) {
      const l = pr.loc;
      gl.useProgram(pr.p);
      gl.uniformMatrix3fv(l.uRot, false, rot);
      gl.uniform3fv(l.uMove, move);
      gl.uniform1f(l.uAspect, asp);
      gl.uniform1f(l.uZoom, S.zoom);
      gl.uniform3fv(l.uLight, LIGHT);
      const fa = q[1] * 0.0145;
      gl.uniform2f(l.uFade, -Math.sin(fa), Math.cos(fa));
      gl.uniform3fv(l.uRootA, L.rootA);
      gl.uniform3fv(l.uRootB, L.rootB);
      if (l.uA) {
        gl.uniform3fv(l.uA, L.a);
        gl.uniform3fv(l.uB, L.b);
        gl.uniform3fv(l.uTipA, L.tipA);
        gl.uniform3fv(l.uTipB, L.tipB);
        gl.uniform1f(l.uFrost, L.frost);
      }
    }
    gl.useProgram(body.p);
    gl.bindVertexArray(bodyVao);
    gl.drawElements(gl.TRIANGLES, bi.length, gl.UNSIGNED_SHORT, 0);
    const l = strand.loc;
    gl.useProgram(strand.p);
    gl.uniform1f(l.uLen, q[4]);
    gl.uniform1f(l.uLean, q[5]);
    gl.uniform1f(l.uBendA, q[6]);
    gl.uniform1f(l.uSweep, q[7]);
    gl.uniform1f(l.uWidth, Math.max(width * S.zoom, 0.68 / o.h));
    gl.uniform1f(l.uPx, 1 / o.h);
    gl.uniform2fv(l.uClip, clip);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, brushTex);
    gl.uniform1i(l.uBrush, 0);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.bindVertexArray(vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2, count);
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, o.ms);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, o.fbo);
    gl.blitFramebuffer(0, 0, o.w, o.h, 0, 0, o.w, o.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  };
  const pass = (pr, o, tex) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.fbo : null);
    gl.viewport(0, 0, o ? o.w : W, o ? o.h : H);
    gl.useProgram(pr.p);
    gl.bindVertexArray(emptyVao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
  };

  const render = (time, dt = 0) => {
    if (!W || !H) return;
    const q = pose(time),
      G = S.glass;
    place(q);
    for (let n = Math.min(4, Math.ceil(dt / 0.009)), i = 0; i < n; i++) brush(Math.min(0.036, dt) / n);
    // the sharp half skips everything the glass covers
    let sc = null,
      clip = [-2, 2];
    if (G[1] <= 0 && G[3] >= 1) sc = G[0] <= 0 ? [Math.floor(G[2] * W), 0, W, H] : [0, 0, Math.ceil(G[0] * W), H];
    else if (G[0] <= 0 && G[2] >= 1)
      sc = G[1] <= 0 ? [0, Math.floor(G[3] * H), W, H] : [0, 0, W, Math.ceil(G[1] * H)];
    if (sc && G[1] <= 0 && G[3] >= 1) {
      const pad = ((0.26 * S.zoom * H) / W) * 2;
      clip = G[0] <= 0 ? [G[2] * 2 - 1 - pad, 2] : [-2, G[0] * 2 - 1 + pad];
    }
    scene(
      sharp,
      q,
      S.look.bg,
      strandVao,
      Math.floor((sc && G[0] <= 0 && G[1] <= 0 && G[3] >= 1 ? hair.near : COUNT) * S.density),
      0.00125 / Math.sqrt(S.density),
      sc,
      clip,
    );
    scene(low, q, S.look.panel, thinVao, THIN, 0.003, null);
    let src = low;
    for (let i = 0; i < 2; i++) {
      for (const [o, sx, sy] of [
        [blurA, 1, 0],
        [blurB, 0, 1],
      ]) {
        pass(blur, o, src.tex);
        gl.uniform1i(blur.loc.uTex, 0);
        gl.uniform2f(blur.loc.uStep, sx / o.w, sy / o.h);
        gl.uniform1f(blur.loc.uSigma, 3.6);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        src = o;
      }
    }
    pass(mixer, null, sharp.tex);
    gl.uniform1i(mixer.loc.uSharp, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, blurB.tex);
    gl.uniform1i(mixer.loc.uSoft, 1);
    gl.uniform4fv(mixer.loc.uGlass, G);
    gl.uniform3fv(mixer.loc.uPanel, S.look.panel);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return { state: S, setLook, resize, render, destroy: () => gl.getExtension("WEBGL_lose_context")?.loseContext() };
};
