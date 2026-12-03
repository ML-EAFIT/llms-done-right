/* Motor 3D mínimo en WebGL2 puro: cajas instanciadas, cámara orbital, selección por rayo y etiquetas HTML. */
(function () {
  'use strict';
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
  uniform vec3 uBg; uniform vec3 uEye; uniform vec2 uFog;
  uniform vec4 uWave;      // modo (0 nada, 1 eje Y, 2 radial XZ), posición, ancho, intensidad
  uniform vec3 uWaveCol;
  out vec4 o;
  void main(){
    vec3 n = normalize(vNor);
    // Sombreado plano por cara: basta para leer el volumen sin añadir ruido.
    float shade = n.y > 0.5 ? 1.0 : (n.y < -0.5 ? 0.6 : (abs(n.x) > 0.5 ? 0.82 : 0.91));
    vec3 d = (0.5 - abs(vLocal)) * vScale + abs(n) * 1e4;
    float m = min(d.x, min(d.y, d.z));
    float fw = fwidth(m) + 1e-6;
    // Las aristas solo se dibujan cuando la cara mide bastantes píxeles: de lejos no hay muaré.
    vec3 ext = vScale + abs(n) * 1e4;
    float thinPx = min(ext.x, min(ext.y, ext.z)) / fw;
    float edge = mix(1.0, smoothstep(0.0, fw * 1.4, m), smoothstep(5.0, 16.0, thinPx));
    vec3 col = vCol.rgb * shade;
    col = mix(col * 0.84, col, edge);
    float wv = 0.0;
    if (uWave.x > 0.5) {
      float c = uWave.x < 1.5 ? vWorld.y : length(vWorld.xz);
      float q = (c - uWave.y) / uWave.z;
      wv = exp(-q * q) * uWave.w;
    }
    float glow = clamp(vCol.a + wv, 0.0, 1.0);
    col = mix(col, uWaveCol * (0.8 + 0.2 * shade), glow * 0.8);
    float dist = length(vWorld - uEye);
    float fog = smoothstep(uFog.x, uFog.y, dist);
    o = vec4(mix(col, uBg, fog), 1.0);
  }`;

  function mat4mul(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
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
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  function lookAt(eye, target) {
    const f = norm(sub(target, eye)), s = norm(cross(f, [0, 1, 0])), u = cross(s, f);
    const o = new Float32Array(16);
    o[0] = s[0]; o[4] = s[1]; o[8] = s[2]; o[1] = u[0]; o[5] = u[1]; o[9] = u[2]; o[2] = -f[0]; o[6] = -f[1]; o[10] = -f[2];
    o[12] = -dot(s, eye); o[13] = -dot(u, eye); o[14] = dot(f, eye); o[15] = 1;
    return { m: o, f, s, u };
  }
  const hex = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; };

  function Scene3D(canvas, opts) {
    opts = opts || {};
    const DEBUG = /[?&]debug/.test(location.search);
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: DEBUG });
    const S = {
      ok: !!gl, canvas, bg: hex(opts.bg || '#faf9f5'), fog: opts.fog || [60, 220], fov: 28 * Math.PI / 180, quality: 1,
      cam: { target: [0, 0, 0], yaw: 0.6, pitch: 0.35, dist: 30 }, goal: { target: [0, 0, 0], yaw: 0.6, pitch: 0.35, dist: 30 },
      wave: [0, 0, 1, 0], waveCol: hex('#fff6ea'), minDist: 2, maxDist: 400, minPitch: -0.2, maxPitch: 1.5,
      labels: [], labelGap: 26, pickables: [], running: false, autoRotate: 0, onFrame: null, onPick: null, onHover: null, count: 0, userMoved: false,
      easeRate: 7 // velocidad con la que la cámara persigue su objetivo (más bajo, más lento)
    };
    if (!gl) return S;
    if (DEBUG) { (window.__scenes = window.__scenes || []).push(S); S.gl = gl; }

    let prog, U, vao, ib, cap = 0, lastData = null, lastCount = 0;
    function initGL() {
    function compile(type, srcTxt) {
      const s = gl.createShader(type); gl.shaderSource(s, srcTxt); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    U = {}; ['uVP', 'uBg', 'uEye', 'uFog', 'uWave', 'uWaveCol'].forEach(n => U[n] = gl.getUniformLocation(prog, n));

    // Cubo unitario: 6 caras, 36 vértices (posición + normal)
    const faces = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
    const v = [];
    faces.forEach(n => {
      const a = n[0] ? [0, 1, 0] : [1, 0, 0], b = cross(n, a);
      const q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
      q.forEach(([i, j]) => {
        v.push((n[0] + a[0] * i + b[0] * j) / 2, (n[1] + a[1] * i + b[1] * j) / 2, (n[2] + a[2] * i + b[2] * j) / 2, n[0], n[1], n[2]);
      });
    });
    vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    [[2, 3, 0], [3, 3, 12], [4, 4, 24]].forEach(([loc, n, off]) => {
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 40, off); gl.vertexAttribDivisor(loc, 1);
    });
    cap = 0;
    }
    initGL();
    // Si el navegador pierde el contexto WebGL (p. ej. al suspender el equipo), se reconstruye solo.
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { initGL(); if (lastData) S.setInstances(lastData, lastCount); });

    /** data: Float32Array con 10 floats por caja: centro xyz, tamaño xyz, color rgb, brillo */
    S.setInstances = function (data, count) {
      lastData = data; lastCount = count;
      if (gl.isContextLost()) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      if (data.length > cap) { gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); cap = data.length; }
      else gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * 10);
      S.count = count;
    };

    function eyePos(c) {
      const cp = Math.cos(c.pitch);
      return [c.target[0] + c.dist * cp * Math.sin(c.yaw), c.target[1] + c.dist * Math.sin(c.pitch), c.target[2] + c.dist * cp * Math.cos(c.yaw)];
    }
    let VP = new Float32Array(16), basis = null, eye = [0, 0, 0], W = 1, H = 1, dpr = 1;

    S.flyTo = function (g, instant) {
      Object.assign(S.goal, g);
      if (g.target) S.goal.target = g.target.slice();
      if (instant) { S.cam.target = S.goal.target.slice(); S.cam.yaw = S.goal.yaw; S.cam.pitch = S.goal.pitch; S.cam.dist = S.goal.dist; }
    };
    S.project = function (p) {
      const x = VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12], y = VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13];
      const w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15];
      return [(x / w * 0.5 + 0.5) * canvas.clientWidth, (1 - (y / w * 0.5 + 0.5)) * canvas.clientHeight, w];
    };
    S.pick = function (px, py) {
      if (!basis) return null;
      const t = Math.tan(S.fov / 2), nx = (px / canvas.clientWidth) * 2 - 1, ny = 1 - (py / canvas.clientHeight) * 2;
      const d = norm([basis.f[0] + basis.s[0] * nx * t * W / H + basis.u[0] * ny * t,
        basis.f[1] + basis.s[1] * nx * t * W / H + basis.u[1] * ny * t,
        basis.f[2] + basis.s[2] * nx * t * W / H + basis.u[2] * ny * t]);
      let best = null, bt = Infinity;
      for (const b of S.pickables) {
        let t0 = 0, t1 = Infinity, hit = true;
        for (let i = 0; i < 3; i++) {
          const inv = 1 / (d[i] || 1e-9); let a = (b.min[i] - eye[i]) * inv, c = (b.max[i] - eye[i]) * inv;
          if (a > c) { const s = a; a = c; c = s; }
          if (a > t0) t0 = a; if (c < t1) t1 = c;
          if (t0 > t1) { hit = false; break; }
        }
        if (hit && t0 < bt) { bt = t0; best = b; }
      }
      return best;
    };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2) * S.quality;
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      W = w; H = h;
    }
    let last = 0, slow = 0;
    function frame(ts) {
      if (!S.running) return;
      requestAnimationFrame(frame);
      const raw = (ts - last) / 1000 || 0.016, dt = Math.min(0.05, raw); last = ts;
      // Calidad adaptable: si el equipo no llega a ~30 fps, se reduce la resolución interna.
      slow = raw > 0.034 ? slow + 1 : Math.max(0, slow - 2);
      if (slow > 40 && S.quality > 0.55) { S.quality -= 0.15; slow = 0; }
      resize();
      if (canvas.clientWidth < 2 || gl.isContextLost()) return;
      const k = 1 - Math.exp(-dt * S.easeRate), c = S.cam, g = S.goal;
      if (S.autoRotate && !dragging) g.yaw += S.autoRotate * dt;
      for (let i = 0; i < 3; i++) c.target[i] += (g.target[i] - c.target[i]) * k;
      c.yaw += (g.yaw - c.yaw) * k; c.pitch += (g.pitch - c.pitch) * k; c.dist += (g.dist - c.dist) * k;
      eye = eyePos(c);
      const view = lookAt(eye, c.target); basis = view;
      VP = mat4mul(perspective(S.fov, W / H, Math.max(0.05, c.dist * 0.02), c.dist * 12 + 400), view.m);
      if (S.onFrame) S.onFrame(ts / 1000, dt);
      gl.viewport(0, 0, W, H);
      gl.clearColor(S.bg[0], S.bg[1], S.bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
      gl.useProgram(prog); gl.bindVertexArray(vao);
      gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform3fv(U.uBg, S.bg); gl.uniform3fv(U.uEye, eye);
      gl.uniform2f(U.uFog, S.fog[0] + c.dist * 0.6, S.fog[1] + c.dist * 2.2); gl.uniform4fv(U.uWave, S.wave); gl.uniform3fv(U.uWaveCol, S.waveCol);
      if (S.count) gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, S.count);
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      for (const l of S.labels) {
        const p = S.project(l.p), vis = p[2] > 0 && (!l.maxDist || p[2] < l.maxDist) && p[0] > -80 && p[0] < cw + 80 && p[1] > -30 && p[1] < ch + 30 && !l.hidden;
        l._x = p[0]; l._y = p[1];
        if (vis && !l.col) l.el.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)';
        if (l._v !== vis) { l.el.style.visibility = vis ? 'visible' : 'hidden'; l._v = vis; }
      }
      // Las etiquetas de una misma columna (l.col) se separan en vertical para que nunca se pisen
      const cols = {}; for (const l of S.labels) if (l.col && l._v) (cols[l.col] = cols[l.col] || []).push(l);
      for (const k in cols) {
        const a = cols[k].sort((p, q) => p._y - q._y), gap = S.labelGap;
        for (let i = 1; i < a.length; i++) if (a[i]._y < a[i - 1]._y + gap) a[i]._y = a[i - 1]._y + gap;
        if (a.length && a[a.length - 1]._y > ch - 14) { a[a.length - 1]._y = ch - 14; for (let i = a.length - 2; i >= 0; i--) if (a[i]._y > a[i + 1]._y - gap) a[i]._y = a[i + 1]._y - gap; }
        for (const l of a) l.el.style.transform = 'translate(' + l._x.toFixed(1) + 'px,' + l._y.toFixed(1) + 'px)';
      }
    }
    S.start = function () { if (!S.running) { S.running = true; last = performance.now(); requestAnimationFrame(frame); } };
    S.stop = function () { S.running = false; };

    // ---- Controles ----
    let dragging = false, moved = 0, lx = 0, ly = 0, btn = 0; const ptrs = new Map(); let pinch = 0;
    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      dragging = true; moved = 0; lx = e.clientX; ly = e.clientY; btn = e.button || (e.shiftKey ? 2 : 0);
      if (ptrs.size === 2) { const a = [...ptrs.values()]; pinch = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); }
    });
    canvas.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      if (!dragging) { if (S.onHover) S.onHover(S.pick(e.clientX - r.left, e.clientY - r.top), e.clientX - r.left, e.clientY - r.top); return; }
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      const g = S.goal;
      if (ptrs.size === 2) {
        const a = [...ptrs.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]);
        if (pinch) g.dist = Math.min(S.maxDist, Math.max(S.minDist, g.dist * pinch / d)); pinch = d; moved = 9; return;
      }
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 4) S.userMoved = true;
      if (btn === 2 || btn === 1) {
        const sc = g.dist * 0.0016;
        if (basis) for (let i = 0; i < 3; i++) g.target[i] += (-basis.s[i] * dx + basis.u[i] * dy) * sc;
      } else {
        g.yaw -= dx * 0.006; g.pitch = Math.min(S.maxPitch, Math.max(S.minPitch, g.pitch + dy * 0.005));
      }
    });
    const up = e => {
      ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0;
      if (dragging && ptrs.size === 0) {
        dragging = false;
        if (moved < 5 && S.onPick) { const r = canvas.getBoundingClientRect(); S.onPick(S.pick(e.clientX - r.left, e.clientY - r.top)); }
      }
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('pointerleave', () => { if (!dragging && S.onHover) S.onHover(null, 0, 0); });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('wheel', e => {
      e.preventDefault(); S.userMoved = true;
      S.goal.dist = Math.min(S.maxDist, Math.max(S.minDist, S.goal.dist * Math.exp(e.deltaY * 0.0012)));
    }, { passive: false });
    return S;
  }

  /** Acumulador de cajas → Float32Array */
  function BoxBuffer(n) { this.a = new Float32Array((n || 1024) * 10); this.n = 0; }
  BoxBuffer.prototype.reset = function () { this.n = 0; };
  BoxBuffer.prototype.add = function (x, y, z, w, h, d, c, glow) {
    if ((this.n + 1) * 10 > this.a.length) { const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b; }
    const i = this.n++ * 10, a = this.a;
    a[i] = x; a[i + 1] = y; a[i + 2] = z; a[i + 3] = w; a[i + 4] = h; a[i + 5] = d; a[i + 6] = c[0]; a[i + 7] = c[1]; a[i + 8] = c[2]; a[i + 9] = glow || 0;
    return i;
  };
  window.Scene3D = Scene3D; window.BoxBuffer = BoxBuffer; window.hexRGB = hex;
})();
