/* Conceptos: explicaciones y animaciones en canvas 2D (espacio virtual de 340 × 190). */
(function () {
  'use strict';
  // Paleta del curso. "clay" es el azul marino principal y "sky" el naranja de contraste, los nombres se conservan para no tocar cada animación.
  const C = { ink: '#141416', ink2: '#4a4b52', mute: '#7a7b82', faint: '#b3b2ab', line: '#e1dfd6', oat: '#eeede6', paper: '#fffffd', clay: '#3e567a', clayL: '#c9d5e6', sky: '#d08a3c', skyL: '#f3dfc4', olive: '#6f8f7a', oliveL: '#cfdcd3', fig: '#b5493a', heather: '#8f8cc4', kraft: '#d9b48f', manilla: '#ead3b6' };
  const SANS = 'system-ui, -apple-system, "Segoe UI", "Noto Sans", sans-serif', MONO = 'ui-monospace, "DejaVu Sans Mono", Menlo, monospace', SERIF = '"Iowan Old Style", Charter, "Bitstream Charter", "Linux Libertine O", Georgia, serif';
  const TAU = Math.PI * 2;
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function rr(g, x, y, w, h, r, fill, stroke) {
    r = Math.min(r, w / 2, h / 2); g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); }
  }
  function tx(g, s, x, y, size, color, align, font, weight) {
    g.font = (weight || 400) + ' ' + size + 'px ' + (font || SANS); g.fillStyle = color || C.ink; g.textAlign = align || 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y);
  }
  function line(g, x1, y1, x2, y2, color, w) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = color; g.lineWidth = w || 1; g.stroke(); }
  function dot(g, x, y, r, color) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = color; g.fill(); }
  function arrow(g, x1, y1, x2, y2, color, w) {
    line(g, x1, y1, x2, y2, color, w || 1.5); const a = Math.atan2(y2 - y1, x2 - x1), s = 5;
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)); g.lineTo(x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)); g.closePath(); g.fillStyle = color; g.fill();
  }

  const D = {};
  D.tokens = function (g, t) {
    const parts = ['Los', ' transform', 'ers', ' leen', ' tokens', '.'], ids = [5643, 7133, 364, 13249, 11460, 13], cols = [C.clayL, C.skyL, C.oliveL, C.manilla, '#e3d3e6', C.oat];
    const p = (t % 7) / 7, shown = Math.min(parts.length, Math.floor(p * 9));
    tx(g, '«Los transformers leen tokens.»', 170, 38, 17, C.ink, 'center', SERIF);
    arrow(g, 170, 54, 170, 72, C.faint);
    g.font = '500 13px ' + SANS; const ws = parts.map(s => g.measureText(s.trim()).width + 14), tot = ws.reduce((a, b) => a + b + 5, -5);
    let x = 170 - tot / 2;
    parts.forEach((s, i) => {
      const a = ease((p * 9 - i) * 1.5);
      g.globalAlpha = i < shown + 1 ? a : 0;
      rr(g, x, 82 - (1 - a) * 8, ws[i], 26, 6, cols[i], C.line); tx(g, s.trim(), x + ws[i] / 2, 95 - (1 - a) * 8, 13, C.ink, 'center', SANS, 500);
      tx(g, String(ids[i]), x + ws[i] / 2, 124, 9.5, C.mute, 'center', MONO);
      g.globalAlpha = 1; x += ws[i] + 5;
    });
    tx(g, 'texto → trozos → números (ID de token)', 170, 160, 11, C.mute);
  };
  D.embed = function (g, t) {
    const rows = 8, cols = 12, row = Math.floor(t / 1.6) % rows, x0 = 108, y0 = 34, cw = 9, ch = 13;
    const names = ['el', 'gato', 'leen', 'sol', 'azul', 'come', 'tres', 'y'];
    rr(g, 14, 78, 62, 26, 6, C.manilla, C.line); tx(g, names[row], 45, 91, 13, C.ink, 'center', SANS, 500);
    tx(g, 'ID ' + (row * 1731 + 412), 45, 116, 9, C.mute, 'center', MONO);
    arrow(g, 80, 91, 102, y0 + row * ch + ch / 2, C.clay);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const v = rnd(r * 31 + c * 7), on = r === row;
      g.fillStyle = on ? (v > 0.5 ? C.clay : C.clayL) : (v > 0.5 ? '#d5d2c6' : '#e8e6dc'); g.fillRect(x0 + c * cw, y0 + r * ch, cw - 1, ch - 1);
    }
    g.strokeStyle = C.ink; g.lineWidth = 1.5; g.strokeRect(x0 - 1.5, y0 + row * ch - 1.5, cols * cw + 2, ch + 2);
    tx(g, 'tabla de embeddings', x0 + cols * cw / 2, y0 - 11, 10, C.mute); tx(g, 'V filas × d columnas', x0 + cols * cw / 2, y0 + rows * ch + 11, 9.5, C.mute, 'center', MONO);
    arrow(g, x0 + cols * cw + 6, y0 + row * ch + ch / 2, 244, 91, C.clay);
    const k = ease((t % 1.6) / 0.5);
    for (let c = 0; c < cols; c++) { const v = (rnd(row * 31 + c * 7) - 0.5) * 2 * k, h = v * 32; g.fillStyle = v > 0 ? C.clay : C.sky; g.fillRect(252 + c * 6.4, 91 - Math.max(h, 0), 5, Math.abs(h)); }
    line(g, 250, 91, 330, 91, C.faint); tx(g, 'vector de d números', 291, 140, 10, C.mute);
  };
  D.pos = function (g, t) {
    const th = 0.55 + 0.25 * Math.sin(t * 0.7), n = 6;
    tx(g, 'RoPE: cada posición gira el vector un poco más', 170, 20, 11.5, C.ink2);
    for (let i = 0; i < n; i++) {
      const cx = 38 + i * 53, cy = 82, a = -i * th, r = 20;
      g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.strokeStyle = C.line; g.lineWidth = 1; g.stroke();
      const hi = i === 1 || i === 3 || i === 2 || i === 4;
      arrow(g, cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, (i === 1 || i === 3) ? C.clay : (i === 2 || i === 4) ? C.sky : C.faint, hi ? 2.2 : 1.5);
      tx(g, 'pos ' + i, cx, cy + 34, 10, C.mute, 'center', MONO);
    }
    const deg = Math.round(2 * th * 180 / Math.PI);
    rr(g, 40, 136, 122, 24, 6, C.clayL); tx(g, 'pos 1 ↔ pos 3: ' + deg + '°', 101, 148, 11, C.ink, 'center', MONO);
    rr(g, 178, 136, 122, 24, 6, C.skyL); tx(g, 'pos 2 ↔ pos 4: ' + deg + '°', 239, 148, 11, C.ink, 'center', MONO);
    tx(g, 'misma distancia → mismo ángulo: la attention ve posiciones relativas', 170, 176, 10, C.mute);
  };
  D.attn = function (g, t, m) {
    const w = ['El', 'gato', 'se', 'sentó', 'porque', 'estaba', 'cansado'];
    const W = [[1], [.7, .3], [.2, .6, .2], [.1, .55, .25, .1], [.05, .2, .1, .55, .1], [.05, .6, .05, .15, .1, .05], [.03, .55, .02, .1, .05, .2, .05]];
    g.font = '500 12px ' + SANS; const ws = w.map(s => g.measureText(s).width + 12), tot = ws.reduce((a, b) => a + b + 5, -5); let x = 170 - tot / 2; const xs = [];
    ws.forEach(v => { xs.push(x + v / 2); x += v + 5; });
    let f = 1 + Math.floor(t / 1.8) % 6;
    if (m && m.y > 60 && m.y < 150) { let b = 0; xs.forEach((cx, i) => { if (Math.abs(cx - m.x) < Math.abs(xs[b] - m.x)) b = i; }); f = Math.max(1, b); }
    const k = m && m.y > 60 && m.y < 150 ? 1 : ease((t % 1.8) / 0.5), y = 112;
    W[f].forEach((a, i) => {
      if (i === f) return; const x1 = xs[f], x2 = xs[i], mid = (x1 + x2) / 2, hgt = Math.min(70, 18 + Math.abs(x1 - x2) * 0.32);
      g.beginPath(); g.moveTo(x1, y - 13); g.quadraticCurveTo(mid, y - 13 - hgt * 1.5, x2, y - 13);
      g.strokeStyle = 'rgba(217,119,87,' + (0.25 + a * 0.75) * k + ')'; g.lineWidth = 0.6 + a * 7 * k; g.stroke();
    });
    w.forEach((s, i) => {
      const fut = i > f; rr(g, xs[i] - ws[i] / 2, y - 12, ws[i], 24, 6, i === f ? C.ink : fut ? C.oat : C.paper, fut ? C.oat : C.line);
      tx(g, s, xs[i], y, 12, i === f ? '#faf9f5' : fut ? C.faint : C.ink, 'center', SANS, 500);
      if (i <= f) { const a = W[f][i] * k; g.fillStyle = C.clay; g.fillRect(xs[i] - 8, y + 20, 16, a * 34); tx(g, Math.round(W[f][i] * 100) + '%', xs[i], y + 62, 8.5, C.mute, 'center', MONO); }
    });
    tx(g, '«' + w[f] + '» reparte su attention entre los tokens anteriores', 170, 16, 11, C.ink2);
  };
  D.heads = function (g, t) {
    const P = [['MHA', 4, 'cada head guarda su K y V', '100 %'], ['GQA', 2, 'grupos comparten K y V', '50 %'], ['MLA', 0, 'K y V comprimidos en un latente', '≈ 10 %']];
    P.forEach((p, j) => {
      const cx = 60 + j * 110; tx(g, p[0], cx, 20, 15, C.ink, 'center', SERIF);
      const qx = i => cx - 36 + i * 24, qy = 52, ky = 112;
      for (let i = 0; i < 4; i++) {
        const kx = p[1] === 4 ? qx(i) : p[1] === 2 ? cx - 24 + Math.floor(i / 2) * 48 : cx;
        line(g, qx(i), qy + 9, kx, ky - 9, C.line, 1.2);
        const u = (t * 0.6 + i * 0.25) % 1; dot(g, kx + (qx(i) - kx) * u, ky - 9 + (qy + 18 - ky) * u, 2.2, C.clay);
        rr(g, qx(i) - 9, qy - 9, 18, 18, 4, C.clay); tx(g, 'Q', qx(i), qy, 9, '#fff', 'center', SANS, 600);
      }
      if (p[1] === 4) for (let i = 0; i < 4; i++) { rr(g, qx(i) - 9, ky - 9, 18, 18, 4, C.kraft); tx(g, 'KV', qx(i), ky, 8, '#fff', 'center', SANS, 600); }
      else if (p[1] === 2) for (let i = 0; i < 2; i++) { rr(g, cx - 45 + i * 48, ky - 9, 42, 18, 4, C.kraft); tx(g, 'KV', cx - 24 + i * 48, ky, 8, '#fff', 'center', SANS, 600); }
      else { rr(g, cx - 16, ky - 7, 32, 14, 4, C.fig); tx(g, 'latente', cx, ky, 7.5, '#fff', 'center', SANS, 600); }
      tx(g, 'KV cache: ' + p[3], cx, 140, 10, C.ink, 'center', MONO); tx(g, p[2], cx, 156, 8.2, C.mute);
    });
  };
  D.pattern = function (g, t) {
    const n = 9, cs = 9, row = Math.floor(t * 3) % n;
    const P = [['Global', (r, c) => true, 'O(n²)', C.clay], ['Sliding window', (r, c) => r - c < 3, 'O(n × w)', '#e0a273'], ['Sparse', (r, c) => r - c < 2 || rnd(r * 13 + c * 5) > 0.78, 'O(n × k)', C.heather]];
    P.forEach((p, j) => {
      const x0 = 60 + j * 110 - n * cs / 2, y0 = 40; tx(g, p[0], x0 + n * cs / 2, 20, 15, C.ink, 'center', SERIF);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const on = c <= r && p[1](r, c);
        g.fillStyle = c > r ? '#eceae0' : on ? p[3] : '#dcd9cc'; g.globalAlpha = on ? (r === row ? 1 : 0.55) : 1;
        g.fillRect(x0 + c * cs, y0 + r * cs, cs - 1, cs - 1); g.globalAlpha = 1;
      }
      g.strokeStyle = C.ink; g.lineWidth = 1.2; g.strokeRect(x0 - 1, y0 + row * cs - 1, n * cs + 1, cs + 1);
      tx(g, p[2], x0 + n * cs / 2, y0 + n * cs + 14, 10.5, C.ink, 'center', MONO);
    });
    tx(g, 'fila: token que pregunta, columna: token al que mira', 170, 162, 10, C.mute);
    tx(g, 'el triángulo vacío es el futuro: no se puede mirar', 170, 176, 10, C.mute);
  };
  D.norm = function (g, t) {
    const n = 14, ph = (t % 5) / 5, k = ease((ph - 0.3) * 3.5) * (1 - ease((ph - 0.92) * 12));
    const raw = []; let ss = 0; for (let i = 0; i < n; i++) { const v = (rnd(i * 3.3) - 0.5) * (i % 5 === 2 ? 9 : 2.4); raw.push(v); ss += v * v; }
    const rms = Math.sqrt(ss / n), base = 96;
    line(g, 40, base, 300, base, C.faint);
    g.setLineDash([3, 3]); line(g, 40, base - 22, 300, base - 22, C.line); line(g, 40, base + 22, 300, base + 22, C.line); g.setLineDash([]);
    for (let i = 0; i < n; i++) {
      const v = raw[i] * (1 - k) + raw[i] / rms * k, h = Math.max(-62, Math.min(62, v * 22));
      g.fillStyle = v > 0 ? C.clay : C.sky; g.fillRect(48 + i * 18, base - Math.max(h, 0), 12, Math.abs(h));
    }
    tx(g, k < 0.5 ? 'activaciones desbocadas' : 'después de RMSNorm: escala estable', 170, 18, 12, C.ink2, 'center', SANS, 500);
    tx(g, 'x ÷ √media(x²)', 170, 172, 11, C.mute, 'center', MONO);
  };
  D.ffn = function (g, t) {
    const L = [[30, 4], [84, 9], [138, 4]], ys = (n, i) => 92 + (i - (n - 1) / 2) * (n > 5 ? 14 : 22);
    for (let a = 0; a < 2; a++) for (let i = 0; i < L[a][1]; i++) for (let j = 0; j < L[a + 1][1]; j++) line(g, L[a][0], ys(L[a][1], i), L[a + 1][0], ys(L[a + 1][1], j), 'rgba(176,174,165,.35)', 0.7);
    const u = (t * 0.5) % 1, a = u < 0.5 ? 0 : 1, uu = (u % 0.5) * 2;
    for (let i = 0; i < 4; i++) { const j = Math.floor(rnd(i + Math.floor(t * 0.5) * 7) * 9), x1 = L[a][0], x2 = L[a + 1][0], y1 = a ? ys(9, j) : ys(4, i), y2 = a ? ys(4, i) : ys(9, j); dot(g, x1 + (x2 - x1) * uu, y1 + (y2 - y1) * uu, 2.4, C.clay); }
    L.forEach(([x, n], k) => { for (let i = 0; i < n; i++) dot(g, x, ys(n, i), 5, k === 1 ? C.clay : C.ink); });
    tx(g, 'd', 30, 168, 10, C.mute, 'center', MONO); tx(g, '4d', 84, 168, 10, C.mute, 'center', MONO); tx(g, 'd', 138, 168, 10, C.mute, 'center', MONO);
    tx(g, 'expandir → activar → comprimir', 84, 18, 10.5, C.ink2);
    const ox = 252, oy = 112, sx = 16, sy = 18; line(g, ox - 70, oy, ox + 70, oy, C.line); line(g, ox, oy - 78, ox, oy + 30, C.line);
    const gelu = x => 0.5 * x * (1 + Math.tanh(0.79788 * (x + 0.044715 * x * x * x))), silu = x => x / (1 + Math.exp(-x));
    [[gelu, C.clay], [silu, C.sky]].forEach(([f, col]) => { g.beginPath(); for (let x = -4.2; x <= 4.2; x += 0.1) { const px = ox + x * sx, py = oy - f(x) * sy; x === -4.2 ? g.moveTo(px, py) : g.lineTo(px, py); } g.strokeStyle = col; g.lineWidth = 2; g.stroke(); });
    const xv = Math.sin(t * 0.9) * 4; dot(g, ox + xv * sx, oy - gelu(xv) * sy, 4, C.clay); dot(g, ox + xv * sx, oy - silu(xv) * sy, 4, C.sky);
    dot(g, 205, 160, 4, C.clay); tx(g, 'GELU', 212, 160, 10, C.ink2, 'left'); dot(g, 262, 160, 4, C.sky); tx(g, 'SiLU (SwiGLU)', 269, 160, 10, C.ink2, 'left');
    tx(g, 'la no linealidad', 252, 18, 10.5, C.ink2);
  };
  D.moe = function (g, t) {
    const cyc = Math.floor(t / 1.7), u = (t % 1.7) / 1.7, n = 16, k = 2, gx = 200, gy = 34, cs = 28;
    const sc = []; for (let i = 0; i < n; i++) sc.push([rnd(i * 5.1 + cyc * 17.3), i]); sc.sort((a, b) => b[0] - a[0]); const pick = sc.slice(0, k).map(s => s[1]);
    const cols = [C.clay, C.sky, C.olive, C.fig], col = cols[cyc % 4];
    const tk = Math.min(1, u * 3), txx = 22 + tk * 62; dot(g, txx, 92, 7, col);
    g.save(); g.translate(108, 92); g.rotate(Math.PI / 4); rr(g, -15, -15, 30, 30, 5, C.ink); g.restore(); tx(g, 'router', 108, 92, 8.5, '#fff', 'center', SANS, 600);
    for (let i = 0; i < n; i++) {
      const x = gx + (i % 4) * cs, y = gy + Math.floor(i / 4) * cs, on = pick.indexOf(i) >= 0 && u > 0.33;
      if (on) { line(g, 126, 92, x, y + 11, col, 1.6); const v = ease((u - 0.33) * 3); dot(g, 126 + (x - 126) * v, 92 + (y + 11 - 92) * v, 3, col); }
      rr(g, x, y, 22, 22, 5, on ? col : '#e3e0d4', on ? null : C.line); tx(g, 'E' + (i + 1), x + 11, y + 11, 8, on ? '#fff' : C.mute, 'center', MONO);
    }
    tx(g, 'token', 30, 116, 9.5, C.mute); tx(g, n + ' expertos, solo ' + k + ' trabajan por token', 190, 164, 10.5, C.ink2);
    tx(g, 'muchos parámetros, poco cómputo', 190, 178, 10, C.mute);
  };
  D.residual = function (g, t) {
    const y = 128, xs = [70, 150, 230], nm = ['Attention', 'FFN', 'Attention'];
    line(g, 14, y, 326, y, C.ink, 4); arrow(g, 318, y, 330, y, C.ink, 4);
    xs.forEach((x, i) => {
      g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x - 26, 62); g.lineTo(x + 26, 62); g.lineTo(x + 26, y - 9); g.strokeStyle = C.faint; g.lineWidth = 1.5; g.stroke();
      rr(g, x - 30, 46, 60, 30, 7, i === 1 ? C.manilla : C.clayL, C.line); tx(g, nm[i], x, 61, 10.5, C.ink, 'center', SANS, 500);
      dot(g, x + 26, y, 9, C.paper); g.strokeStyle = C.ink; g.lineWidth = 1.5; g.beginPath(); g.arc(x + 26, y, 9, 0, TAU); g.stroke(); tx(g, '+', x + 26, y - 0.5, 13, C.ink, 'center', SANS, 600);
      const u = ((t * 0.45 - i * 0.26) % 1 + 1) % 1, len = 66 + 52 + 57; let d = u * len, px, py;
      if (d < 66) { px = x - 26; py = y - d; } else if (d < 118) { px = x - 26 + (d - 66); py = 62; } else { px = x + 26; py = 62 + (d - 118); }
      dot(g, px, py, 3, C.clay);
    });
    const um = (t * 0.22) % 1; dot(g, 14 + um * 306, y, 5, C.clay);
    tx(g, 'residual stream', 34, y + 18, 10, C.mute, 'left'); tx(g, 'cada bloque lee del flujo, calcula algo y lo suma', 170, 18, 11, C.ink2);
    tx(g, 'apilar capas = repetir este gesto decenas de veces', 170, 170, 10, C.mute);
  };
  D.kv = function (g, t) {
    const w = ['La', 'cache', 'evita', 'repetir', 'el', 'trabajo', 'ya', 'hecho'], n = w.length, step = 1 + Math.floor(t / 1.1) % n, u = (t % 1.1) / 1.1, x0 = 22, cw = 37;
    tx(g, 'generando el token ' + step + ' de ' + n, 170, 16, 11, C.ink2);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * cw, done = i < step - 1, cur = i === step - 1;
      rr(g, x, 34, cw - 4, 20, 5, cur ? C.ink : done ? C.paper : C.oat, cur || !done ? null : C.line); tx(g, w[i], x + (cw - 4) / 2, 44, 8.5, cur ? '#fff' : done ? C.ink : C.faint, 'center', SANS, 500);
      ['K', 'V'].forEach((s, j) => {
        const y = 64 + j * 22, a = cur ? ease(u * 2) : 1;
        if (done || cur) { g.globalAlpha = a; rr(g, x + 3, y, cw - 10, 17, 4, cur ? C.clay : C.olive); tx(g, s, x + (cw - 4) / 2, y + 8.5, 9, '#fff', 'center', SANS, 600); g.globalAlpha = 1; }
        else rr(g, x + 3, y, cw - 10, 17, 4, null, C.line);
      });
    }
    dot(g, 30, 124, 4, C.olive); tx(g, 'guardado en cache (se reutiliza)', 38, 124, 9.5, C.ink2, 'left'); dot(g, 196, 124, 4, C.clay); tx(g, 'lo único que se calcula', 204, 124, 9.5, C.ink2, 'left');
    tx(g, 'memoria', 22, 152, 9.5, C.mute, 'left'); rr(g, 66, 146, 250, 12, 4, '#e3e0d4'); rr(g, 66, 146, 250 * (step - 1 + ease(u * 2)) / n, 12, 4, C.olive);
    tx(g, 'la KV cache crece con cada token del contexto', 170, 176, 10, C.mute);
  };
  D.output = function (g, t, m) {
    const w = ['gato', 'perro', 'niño', 'sol', 'coche', 'azul'], lg = [3.2, 2.5, 1.6, 0.6, -0.2, -1];
    const T = m && m.inside ? 0.15 + 1.85 * Math.max(0, Math.min(1, (m.x - 40) / 260)) : 1 + 0.85 * Math.sin(t * 0.8);
    const e = lg.map(v => Math.exp(v / T)), s = e.reduce((a, b) => a + b, 0), p = e.map(v => v / s);
    tx(g, '«El animal que maúlla es el …»', 170, 16, 12, C.ink, 'center', SERIF);
    const cyc = Math.floor(t / 0.9); let r = rnd(cyc * 9.7), pick = 0; for (let i = 0; i < p.length; i++) { r -= p[i]; if (r <= 0) { pick = i; break; } }
    w.forEach((s2, i) => {
      const x = 42 + i * 45, h = p[i] * 88; rr(g, x, 124 - h, 30, Math.max(1.5, h), 3, i === pick ? C.clay : '#cfcbbc');
      tx(g, s2, x + 15, 134, 9.5, i === pick ? C.ink : C.mute, 'center', SANS, i === pick ? 600 : 400); tx(g, Math.round(p[i] * 100) + '%', x + 15, 116 - h, 8.5, C.ink2, 'center', MONO);
    });
    rr(g, 40, 160, 260, 4, 2, C.line); dot(g, 40 + 260 * (T - 0.15) / 1.85, 162, 6, C.ink);
    tx(g, 'temperatura ' + T.toFixed(2), 170, 178, 10, C.ink2, 'center', MONO); tx(g, 'precisa', 22, 162, 8.5, C.mute); tx(g, 'creativa', 320, 162, 8.5, C.mute);
  };
  D.quant = function (g, t) {
    const modes = [['FP32', 0, '4 bytes por peso'], ['8 bits', 256, '1 byte por peso'], ['4 bits', 16, '½ byte por peso'], ['2 bits', 4, '¼ de byte: se pierde detalle']], mi = Math.floor(t / 2.2) % 4, md = modes[mi];
    const f = x => Math.sin(x * 2.1) * 0.55 + Math.sin(x * 5.3 + 1) * 0.28 + Math.sin(x * 0.7) * 0.15, x0 = 24, x1 = 316, cy = 84, amp = 46;
    line(g, x0, cy, x1, cy, C.line);
    g.beginPath(); for (let px = x0; px <= x1; px += 2) { const v = f((px - x0) / 46); px === x0 ? g.moveTo(px, cy - v * amp) : g.lineTo(px, cy - v * amp); } g.strokeStyle = C.faint; g.lineWidth = 1.5; g.stroke();
    g.beginPath(); for (let px = x0; px <= x1; px += 4) {
      let v = f((px - x0) / 46); if (md[1]) { const L = md[1] - 1; v = Math.round((v + 1) / 2 * L) / L * 2 - 1; }
      const y = cy - v * amp; px === x0 ? g.moveTo(px, y) : (g.lineTo(px, g._ly), g.lineTo(px, y)); g._ly = y;
    } g.strokeStyle = C.clay; g.lineWidth = 2; g.stroke();
    tx(g, md[0], 170, 18, 16, C.ink, 'center', SERIF); tx(g, md[2], 170, 146, 10.5, C.ink2);
    const sizes = [1, 0.25, 0.125, 0.0625]; rr(g, 60, 160, 220, 10, 4, '#e3e0d4'); rr(g, 60, 160, 220 * sizes[mi], 10, 4, C.olive); tx(g, 'memoria', 34, 165, 9, C.mute);
  };

  const LIST = [
    { id: 'tokens', tag: 'Entrada', title: 'Tokens y vocabulario', lead: 'El modelo no lee letras ni palabras. Lee trozos de texto convertidos en números.',
      body: '<p>Un <b>tokenizador</b> trocea el texto en piezas frecuentes («transform», «ers») y asigna a cada una un número entero. El conjunto de piezas posibles es el <b>vocabulario</b>.</p><ul><li>Vocabulario pequeño (65 caracteres): modelo diminuto, pero secuencias muy largas.</li><li>Vocabulario grande (100k–260k): cubre muchos idiomas y código con menos tokens, a cambio de una tabla de embeddings enorme.</li></ul><p>El <b>contexto</b> es cuántos tokens puede ver el modelo a la vez: 1 024 en GPT-2, más de un millón en modelos de 2026.</p>' },
    { id: 'embed', tag: 'Entrada', title: 'Embeddings', lead: 'Cada token se cambia por un vector de d números, su «significado» en coordenadas.',
      body: '<p>La <b>tabla de embeddings</b> tiene una fila por token del vocabulario y <code>d_model</code> columnas. Buscar un token es simplemente copiar su fila.</p><p><code>d_model</code> es el ancho del modelo: todos los bloques trabajan con vectores de ese tamaño. Al duplicarlo, casi todas las matrices se multiplican por cuatro.</p><p><b>Atar embeddings</b> (weight tying) reutiliza la misma tabla para la capa de salida: en un modelo pequeño ahorra hasta un tercio de los parámetros.</p>' },
    { id: 'pos', tag: 'Entrada', title: 'Positional encoding', lead: 'La attention no sabe de orden. Hay que decirle dónde está cada token.',
      body: '<ul><li><b>Absoluta aprendida</b> (GPT-2): un vector por posición que se suma al embedding. Sencilla, pero no funciona más allá del contexto entrenado.</li><li><b>Sinusoidal</b> (Transformer original): ondas fijas, sin parámetros.</li><li><b>RoPE</b>: gira las queries y keys un ángulo proporcional a la posición. El producto escalar solo depende de la <i>distancia</i> entre tokens. Es el estándar actual.</li><li><b>NoPE</b>: sin codificación; la causal mask ya deja pistas del orden. Algunos modelos de 2026 lo usan en las capas globales.</li></ul>' },
    { id: 'attn', tag: 'Bloque', title: 'Self-attention', lead: 'Cada token pregunta a los anteriores «¿quién tiene información útil para mí?».',
      body: '<p>Cada token emite una <b>query</b> (Q), una <b>key</b> (K) y un <b>value</b> (V). El parecido entre la query de un token y las keys de los anteriores decide cuánta attention reciben; el resultado es una mezcla ponderada de sus values.</p><p>La <b>causal mask</b> impide mirar al futuro: por eso el modelo puede entrenarse prediciendo el siguiente token.</p><p>Pasa el ratón por las palabras de la animación para ver a quién atiende cada una.</p>' },
    { id: 'heads', tag: 'Bloque', title: 'Heads: MHA, GQA y MLA', lead: 'Varias attentions en paralelo, y tres formas de pagar su memoria.',
      body: '<ul><li><b>MHA</b> (multi-head attention): cada head tiene sus propias Q, K y V. Es lo clásico y lo más caro en cache.</li><li><b>GQA</b> (grouped-query attention): varias query heads comparten un mismo par K/V. Con 32 heads y 8 grupos, la KV cache se reduce a la cuarta parte casi sin perder calidad. Con un solo grupo se llama MQA.</li><li><b>MLA</b> (multi-head latent attention): comprime K y V en un vector latente pequeño y lo expande al usarlo. Es la apuesta de DeepSeek, Kimi o GLM-5.</li></ul><p><b>QK-Norm</b> normaliza queries y keys antes de compararlas para estabilizar el entrenamiento.</p>' },
    { id: 'pattern', tag: 'Bloque', title: 'Patrón de attention', lead: '¿Mirar todo el contexto, solo lo cercano o solo lo importante?',
      body: '<ul><li><b>Global</b>: cada token mira a todos los anteriores. Coste cuadrático.</li><li><b>Sliding window</b>: solo los últimos <i>w</i> tokens. Se intercala con alguna capa global (3:1, 5:1) para no perder el largo alcance, como en Gemma o GPT-OSS.</li><li><b>Dispersa</b>: un indexador barato elige los ~2 000 tokens más relevantes y solo se atiende a esos (DeepSeek Sparse Attention).</li><li><b>Híbridos</b>: la mayoría de capas no son attention sino linear mixers (DeltaNet, Mamba-2) con memoria de tamaño fijo, y solo una de cada cuatro es attention real. Así funcionan Qwen3.5+, Kimi K3 o Nemotron 3.</li></ul>' },
    { id: 'norm', tag: 'Bloque', title: 'Normalización', lead: 'Mantiene los números a raya para que decenas de capas no exploten.',
      body: '<p><b>LayerNorm</b> resta la media y divide por la desviación. <b>RMSNorm</b> solo divide por la raíz de la media de los cuadrados: más barata e igual de eficaz, por eso la usa prácticamente toda la galería.</p><ul><li><b>Post-norm</b> (2017): normalizar después de sumar. Difícil de entrenar en profundidad.</li><li><b>Pre-norm</b>: normalizar la entrada de cada subcapa y dejar limpio el residual stream. Estándar desde GPT-2.</li><li><b>Sándwich</b>: normalizar antes <i>y</i> después de cada subcapa, como en Gemma y varios modelos de 2026.</li></ul>' },
    { id: 'ffn', tag: 'Bloque', title: 'Feed-forward', lead: 'Tras mirar a los demás, cada token «piensa» por su cuenta.',
      body: '<p>El <b>feed-forward</b> (FFN o MLP) expande el vector a un espacio más ancho, aplica una no linealidad y lo vuelve a comprimir. Aquí vive la mayor parte de los parámetros y del conocimiento memorizado.</p><ul><li><b>GELU</b>: dos matrices y una activación suave (GPT-2).</li><li><b>SwiGLU</b>: tres matrices; una rama hace de compuerta de la otra con SiLU. Algo mejor con los mismos parámetros: es lo habitual desde Llama.</li></ul>' },
    { id: 'moe', tag: 'Bloque', title: 'Mixture of Experts (MoE)', lead: 'Cientos de feed-forwards, pero cada token solo usa unos pocos.',
      body: '<p>Un <b>router</b> puntúa a todos los expertos y activa los <i>k</i> mejores para cada token. El modelo almacena todos (parámetros totales) pero solo calcula unos pocos (parámetros activos).</p><p>Por eso existen modelos de 1 billón de parámetros que cuestan por token lo mismo que uno de 30 000 millones. Un <b>experto compartido</b> se activa siempre y recoge lo común.</p><p>La pega: hay que guardar todos los pesos en memoria, y entrenar un router equilibrado es delicado.</p>' },
    { id: 'residual', tag: 'Profundidad', title: 'Residual stream y capas', lead: 'Una autopista de información a la que cada bloque añade su granito.',
      body: '<p>Ningún bloque reemplaza el vector del token: lee del <b>residual stream</b>, calcula una corrección y la <b>suma</b>. Así el gradiente fluye sin obstáculos y se pueden apilar más de cien capas.</p><p>Más capas = más pasos de razonamiento encadenados. Los <b>transformers en bucle</b> (Ouro, Nanbeige 4.2) reutilizan las mismas capas varias pasadas: más profundidad de cómputo sin más parámetros.</p>' },
    { id: 'kv', tag: 'Despliegue', title: 'KV cache', lead: 'Lo que el modelo guarda de cada token ya leído para no recalcularlo.',
      body: '<p>Al generar, las keys y values de los tokens anteriores no cambian, así que se guardan. Cada token nuevo solo calcula lo suyo.</p><p>El coste es memoria: <code>capas × 2 × KV heads × dim. por head</code> números por token. Llama 3 8B gasta 128 KiB por token; con 100 000 tokens son más de 12 GB solo de cache.</p><p>GQA, MLA, las ventanas deslizantes y las capas lineales existen, en buena parte, para recortar esta factura.</p>' },
    { id: 'output', tag: 'Salida', title: 'Logits, softmax y temperatura', lead: 'El último vector se convierte en una probabilidad para cada token posible.',
      body: '<p>La <b>capa de salida</b> compara el vector final con cada fila del vocabulario y produce una puntuación (<i>logit</i>) por token. <b>Softmax</b> las convierte en probabilidades y se sortea el siguiente token.</p><p>La <b>temperatura</b> divide los logits antes del softmax: baja → casi siempre el más probable; alta → más variedad y más riesgo. Mueve el ratón sobre la animación para cambiarla.</p>' },
    { id: 'quant', tag: 'Despliegue', title: 'Precisión y quantization', lead: 'Los mismos pesos con menos bits. Así cabe un modelo grande en tu portátil.',
      body: '<p>Los pesos se entrenan en 16 o 32 bits, pero se pueden redondear a 8 o 4 bits para ejecutar. Un modelo de 8B pasa de 16 GB (BF16) a unos 4,5 GB (4 bits) con una pérdida de calidad pequeña.</p><p>Por debajo de 4 bits el redondeo empieza a borrar detalle y el modelo se degrada rápido.</p>' }
  ];
  const BY = {}; LIST.forEach(c => BY[c.id] = c);

  const GLOSS = {
    'MHA': 'Attention multi-head clásica: cada head tiene sus propias keys y values.',
    'GQA': 'Grouped-Query Attention: varias query heads comparten un par key/value para reducir la KV cache.',
    'MLA': 'Multi-head Latent Attention: keys y values comprimidos en un vector latente pequeño.',
    'SWA': 'Sliding-Window Attention: la capa solo atiende a los últimos tokens (ventana local).',
    'DSA': 'DeepSeek Sparse Attention: un indexador ligero elige los ~2 000 tokens más relevantes y solo se atiende a esos.',
    'CSA/HCA': 'Attention comprimida de DeepSeek V4: resume bloques de tokens antes de atender para encoger la cache global.',
    'CCA': 'Compressed Convolutional Attention: la attention se calcula en un espacio latente comprimido.',
    'Qwen Sparse Attention': 'Variante sparse de Qwen que sustituye la attention completa por microbloques seleccionados.',
    'Hybrid Attention': 'Mezcla capas de attention con linear mixers o recurrentes (DeltaNet, Mamba-2, Lightning) de memoria constante.',
    'Gated Attention': 'Una compuerta aprendida (sigmoide) regula cuánto de la salida de la attention pasa al residual stream.',
    'QK-Norm': 'Normaliza queries y keys antes del producto escalar: entrenamiento más estable.',
    'RoPE': 'Rotary Position Embedding: codifica la posición girando queries y keys; la attention ve distancias relativas.',
    'NoPE': 'Sin codificación posicional explícita: el orden se infiere de la causal mask.',
    'RMSNorm': 'Normalización por raíz de la media de cuadrados: más simple y barata que LayerNorm.',
    'LayerNorm': 'Normalización clásica: resta la media y divide por la desviación de cada vector.',
    'PolyNorm': 'Normalización propia de Motif aplicada dentro de cada experto.',
    'SiLU': 'Activación x × sigmoide(x); es la compuerta del feed-forward SwiGLU.',
    'GELU': 'Activación suave usada en GPT-2 y BERT.',
    'MoE': 'Mixture of Experts: muchos feed-forwards y un router que activa solo unos pocos por token.',
    'LatentMoE': 'MoE en el que los expertos trabajan en un espacio más estrecho que el ancho del modelo.',
    'MTP': 'Multi-Token Prediction: heads extra que predicen varios tokens futuros; acelera la generación especulativa.',
    'Looped Transformer': 'Las mismas capas se ejecutan varias pasadas: más cómputo sin más parámetros.',
    'ShortConv': 'Convoluciones cortas (núcleo 4–7) que mezclan tokens vecinos a muy bajo coste.',
    'IndexShare': 'Los índices elegidos por la sparse attention se reutilizan en varias capas seguidas.',
    'KV Sharing': 'Varias capas reutilizan las mismas keys y values en lugar de guardar los suyos.',
    'Attention Residuals': 'Conexiones residuales entre bloques de attention de distintas capas.',
    'Gated Residuals': 'Una compuerta aprendida escala lo que cada capa suma al residual stream.',
    'mHC': 'Hyper-Connections restringidas a una variedad: varios flujos residuales en paralelo que se mezclan en cada subcapa.',
    'Attention Budgeting': 'Cada capa recibe un número distinto de query heads según lo que necesita.',
    'PLE': 'Per-Layer Embeddings: embeddings extra que se inyectan en cada capa; cuentan como parámetros pero casi no como cómputo.'
  };

  // ---------- Montaje y bucle de animación ----------
  const mounted = [];
  function mount(canvas, id) {
    const o = { canvas, id, mouse: null, t0: performance.now() / 1000 - (mounted.length * 0.37) };
    canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(), s = Math.min(r.width / 340, r.height / 190); o.mouse = { x: (e.clientX - r.left - (r.width - 340 * s) / 2) / s, y: (e.clientY - r.top - (r.height - 190 * s) / 2) / s, inside: true }; });
    canvas.addEventListener('pointerleave', () => { o.mouse = null; });
    mounted.push(o); kick(); return o;
  }
  function unmount(o) { const i = mounted.indexOf(o); if (i >= 0) mounted.splice(i, 1); }
  let raf = 0, lastDraw = 0;
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  function loop(ts) {
    raf = 0; if (!mounted.length) return;
    if (ts - lastDraw < 30) { kick(); return; } lastDraw = ts; // ~30 fps: suficiente para estas animaciones y ligero en equipos modestos
    const vh = window.innerHeight;
    for (const o of mounted) {
      const cv = o.canvas; if (!cv.offsetParent) continue;
      const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh || r.width < 4) continue;
      const dpr = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const g = cv.getContext('2d'), s = Math.min(r.width / 340, r.height / 190);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
      g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (r.width - 340 * s) / 2, dpr * (r.height - 190 * s) / 2);
      try { D[o.id](g, ts / 1000 - o.t0 + 100, o.mouse); } catch (e) { if (!o.err) { o.err = 1; console.error('concepto', o.id, e); } }
    }
    kick();
  }
  window.Concepts = { LIST, BY, GLOSS, mount, unmount, draw: D };
})();
