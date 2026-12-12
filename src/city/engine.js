const VS = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNor;
layout(location=2) in vec3 iPos;
layout(location=3) in vec3 iScale;
layout(location=4) in vec4 iColor;
uniform mat4 uVP;
out vec3 vNor; out vec4 vCol; out vec3 vLocal; out vec3 vScale; out vec3 vWorld;
void main(){
  vec3 w = aPos * iScale + iPos;
  vNor = aNor; vCol = iColor; vLocal = aPos; vScale = iScale; vWorld = w;
  gl_Position = uVP * vec4(w, 1.0);
}`;
const FS = `#version 300 es
precision highp float;
in vec3 vNor; in vec4 vCol; in vec3 vLocal; in vec3 vScale; in vec3 vWorld;
uniform vec3 uBg; uniform vec3 uEye; uniform vec2 uFog; uniform vec4 uWave; uniform vec3 uWaveCol;
out vec4 o;
void main(){
  vec3 n = normalize(vNor);
  float shade = n.y > 0.5 ? 1.0 : (n.y < -0.5 ? 0.6 : (abs(n.x) > 0.5 ? 0.82 : 0.91));
  vec3 d = (0.5 - abs(vLocal)) * vScale + abs(n) * 1e4;
  float m = min(d.x, min(d.y, d.z));
  float fw = fwidth(m) + 1e-6;
  vec3 ext = vScale + abs(n) * 1e4;
  float edge = mix(1.0, smoothstep(0.0, fw * 1.4, m), smoothstep(5.0, 16.0, min(ext.x, min(ext.y, ext.z)) / fw));
  vec3 col = vCol.rgb * shade;
  col = mix(col * 0.84, col, edge);
  float wv = 0.0;
  if (uWave.x > 0.5) {
    float q = ((uWave.x < 1.5 ? vWorld.y : length(vWorld.xz)) - uWave.y) / uWave.z;
    wv = exp(-q * q) * uWave.w;
  }
  col = mix(col, uWaveCol * (0.8 + 0.2 * shade), clamp(vCol.a + wv, 0.0, 1.0) * 0.8);
  o = vec4(mix(col, uBg, smoothstep(uFog.x, uFog.y, length(vWorld - uEye))), 1.0);
}`;

function mat4mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
function perspective(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), o = new Float32Array(16);
  o[0] = f / aspect; o[5] = f; o[10] = (far + near) / (near - far); o[11] = -1; o[14] = 2 * far * near / (near - far);
  return o;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
function lookAt(eye, target) {
  const f = norm(sub(target, eye)), s = norm(cross(f, [0, 1, 0])), u = cross(s, f), o = new Float32Array(16);
  o.set([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1]);
  return { m: o, f, s, u };
}
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function Scene3D(canvas, opts) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  const S = {
    ok: !!gl, canvas, bg: hex(opts.bg), fog: opts.fog, fov: 28 * Math.PI / 180, quality: 1,
    cam: { target: [0, 0, 0], yaw: 0.6, pitch: 0.35, dist: 30 }, goal: { target: [0, 0, 0], yaw: 0.6, pitch: 0.35, dist: 30 },
    wave: [0, 0, 1, 0], minDist: 2, maxDist: 400, minPitch: -0.2, maxPitch: 1.5,
    labels: [], pickables: [], running: false, autoRotate: 0, count: 0, easeRate: 7
  };
  if (!gl) return S;

  let prog, U, vao, ib, cap = 0, lastData = null;
  function initGL() {
    const compile = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    U = {}; ['uVP', 'uBg', 'uEye', 'uFog', 'uWave', 'uWaveCol'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
    const v = [];
    [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]].forEach(n => {
      const a = n[0] ? [0, 1, 0] : [1, 0, 0], b = cross(n, a);
      [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(([i, j]) =>
        v.push(...[0, 1, 2].map(k => (n[k] + a[k] * i + b[k] * j) / 2), ...n));
    });
    vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    [[2, 3, 0], [3, 3, 12], [4, 4, 24]].forEach(([loc, n, off]) => {
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 40, off); gl.vertexAttribDivisor(loc, 1);
    });
    cap = 0;
  }
  initGL();
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { initGL(); if (lastData) S.setInstances(...lastData); });

  S.setInstances = function (data, count) {
    lastData = [data, count];
    if (gl.isContextLost()) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    if (data.length > cap) { gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); cap = data.length; }
    else gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * 10);
    S.count = count;
  };

  let VP = new Float32Array(16), basis = null, eye = [0, 0, 0], W = 1, H = 1;
  S.flyTo = function (g, instant) {
    Object.assign(S.goal, g);
    if (g.target) S.goal.target = g.target.slice();
    if (instant) Object.assign(S.cam, S.goal, { target: S.goal.target.slice() });
  };
  S.project = function (p) {
    const x = VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12], y = VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13];
    const w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15];
    return [(x / w * 0.5 + 0.5) * canvas.clientWidth, (1 - (y / w * 0.5 + 0.5)) * canvas.clientHeight, w];
  };
  S.pick = function (px, py) {
    if (!basis) return null;
    const t = Math.tan(S.fov / 2), nx = ((px / canvas.clientWidth) * 2 - 1) * t * W / H, ny = (1 - (py / canvas.clientHeight) * 2) * t;
    const d = norm([0, 1, 2].map(i => basis.f[i] + basis.s[i] * nx + basis.u[i] * ny));
    let best = null, bt = Infinity;
    for (const b of S.pickables) {
      let t0 = 0, t1 = Infinity;
      for (let i = 0; i < 3 && t0 <= t1; i++) {
        const inv = 1 / (d[i] || 1e-9), a = (b.min[i] - eye[i]) * inv, c = (b.max[i] - eye[i]) * inv;
        t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c));
      }
      if (t0 <= t1 && t0 < bt) { bt = t0; best = b; }
    }
    return best;
  };

  let last = 0, slow = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    const raw = (ts - last) / 1000 || 0.016, dt = Math.min(0.05, raw); last = ts;
    slow = raw > 0.034 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 40 && S.quality > 0.55) { S.quality -= 0.15; slow = 0; }
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * S.quality;
    W = Math.max(1, Math.round(canvas.clientWidth * dpr)); H = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    if (canvas.clientWidth < 2 || gl.isContextLost()) return;
    const k = 1 - Math.exp(-dt * S.easeRate), c = S.cam, g = S.goal;
    if (S.autoRotate && !dragging) g.yaw += S.autoRotate * dt;
    for (let i = 0; i < 3; i++) c.target[i] += (g.target[i] - c.target[i]) * k;
    for (const key of ['yaw', 'pitch', 'dist']) c[key] += (g[key] - c[key]) * k;
    const cp = Math.cos(c.pitch);
    eye = [c.target[0] + c.dist * cp * Math.sin(c.yaw), c.target[1] + c.dist * Math.sin(c.pitch), c.target[2] + c.dist * cp * Math.cos(c.yaw)];
    basis = lookAt(eye, c.target);
    VP = mat4mul(perspective(S.fov, W / H, Math.max(0.05, c.dist * 0.02), c.dist * 12 + 400), basis.m);
    if (S.onFrame) S.onFrame(ts / 1000, dt);
    gl.viewport(0, 0, W, H);
    gl.clearColor(S.bg[0], S.bg[1], S.bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    gl.useProgram(prog); gl.bindVertexArray(vao);
    gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform3fv(U.uBg, S.bg); gl.uniform3fv(U.uEye, eye);
    gl.uniform2f(U.uFog, S.fog[0] + c.dist * 0.6, S.fog[1] + c.dist * 2.2); gl.uniform4fv(U.uWave, S.wave); gl.uniform3fv(U.uWaveCol, WAVE);
    if (S.count) gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, S.count);
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    for (const l of S.labels) {
      const p = S.project(l.p), vis = p[2] > 0 && p[0] > -80 && p[0] < cw + 80 && p[1] > -30 && p[1] < ch + 30 && !l.hidden;
      if (vis) l.el.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)';
      if (l.v !== vis) { l.el.style.visibility = vis ? 'visible' : 'hidden'; l.v = vis; }
    }
  }
  S.start = function () { if (!S.running) { S.running = true; last = performance.now(); requestAnimationFrame(frame); } };

  let dragging = false, moved = 0, lx = 0, ly = 0, btn = 0, pinch = 0; const ptrs = new Map();
  const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const spread = () => { const a = [...ptrs.values()]; return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); };
  canvas.addEventListener('pointerdown', e => {
    canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; btn = e.button || (e.shiftKey ? 2 : 0);
    if (ptrs.size === 2) pinch = spread();
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) { if (S.onHover) { const [x, y] = local(e); S.onHover(S.pick(x, y), x, y); } return; }
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    const g = S.goal;
    if (ptrs.size === 2) {
      const d = spread();
      if (pinch) g.dist = clamp(g.dist * pinch / d, S.minDist, S.maxDist); pinch = d; moved = 9; return;
    }
    const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (btn === 2 || btn === 1) {
      if (basis) for (let i = 0; i < 3; i++) g.target[i] += (-basis.s[i] * dx + basis.u[i] * dy) * g.dist * 0.0016;
    } else {
      g.yaw -= dx * 0.006; g.pitch = clamp(g.pitch + dy * 0.005, S.minPitch, S.maxPitch);
    }
  });
  const up = e => {
    ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0;
    if (dragging && ptrs.size === 0) {
      dragging = false;
      if (moved < 5 && S.onPick) S.onPick(S.pick(...local(e)));
    }
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', () => { if (!dragging && S.onHover) S.onHover(null, 0, 0); });
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    S.goal.dist = clamp(S.goal.dist * Math.exp(e.deltaY * 0.0012), S.minDist, S.maxDist);
  }, { passive: false });
  return S;
}
const WAVE = hex('#fff6ea');

export class BoxBuffer {
  a = new Float32Array(120000); n = 0;
  add(x, y, z, w, h, d, c, glow = 0) {
    if ((this.n + 1) * 10 > this.a.length) { const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b; }
    this.a.set([x, y, z, w, h, d, c[0], c[1], c[2], glow], this.n++ * 10);
  }
}
