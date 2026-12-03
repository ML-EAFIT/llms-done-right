// LLMs Done Right. Animaciones en canvas, una por concepto.
// Uso: <canvas data-anim="red"></canvas>  (red, atencion, perdida, memoria, recompensa, experimento, mascara, siguiente)
// Cada animación recibe (ctx, w, h, t, dt) y dibuja un fotograma. Se pausan fuera de pantalla y con prefers-reduced-motion.
(function () {
  'use strict';
  const INK = '#050505', PAPER = '#f4f4ef', NAVY = '#3e567a', SKY = '#9fb3d1', ORANGE = '#d08a3c', GREEN = '#6fbf9a';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  function grid(ctx, w, h, step, color) {
    ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 0.5; x < w; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = 0.5; y < h; y += step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
  }
  function fondo(ctx, w, h) { ctx.fillStyle = INK; ctx.fillRect(0, 0, w, h); grid(ctx, w, h, 16, 'rgba(244,244,239,.07)'); }
  const soft = (xs, T) => { const m = Math.max(...xs); const e = xs.map(x => Math.exp((x - m) / T)); const s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };

  // ---------- 01 red neuronal con pulsos ----------
  function red(ctx, w, h, t) {
    fondo(ctx, w, h);
    const capas = [3, 5, 5, 2], X = i => w * (0.14 + 0.72 * i / (capas.length - 1));
    const Y = (i, j) => h / 2 + (j - (capas[i] - 1) / 2) * Math.min(26, h / (capas[i] + 1));
    for (let i = 0; i < capas.length - 1; i++) for (let a = 0; a < capas[i]; a++) for (let b = 0; b < capas[i + 1]; b++) {
      const ph = ((t * 0.6 - i * 0.33 + (a * 7 + b * 3) * 0.05) % 1 + 1) % 1;
      ctx.strokeStyle = 'rgba(159,179,209,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(i), Y(i, a)); ctx.lineTo(X(i + 1), Y(i + 1, b)); ctx.stroke();
      const px = X(i) + (X(i + 1) - X(i)) * ph, py = Y(i, a) + (Y(i + 1, b) - Y(i, a)) * ph;
      ctx.fillStyle = ORANGE; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(ph * Math.PI); ctx.beginPath(); ctx.arc(px, py, 1.8, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
    for (let i = 0; i < capas.length; i++) for (let j = 0; j < capas[i]; j++) {
      const act = 0.5 + 0.5 * Math.sin(t * 2 - i * 1.1 + j);
      ctx.fillStyle = INK; ctx.strokeStyle = PAPER; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(X(i), Y(i, j), 6, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PAPER; ctx.globalAlpha = act; ctx.beginPath(); ctx.arc(X(i), Y(i, j), 3.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  // ---------- 02 atención causal ----------
  function atencion(ctx, w, h, t) {
    fondo(ctx, w, h);
    const n = 7, pad = 14, cell = Math.min((w - 2 * pad) / n, (h - 2 * pad) / n), ox = (w - cell * n) / 2, oy = (h - cell * n) / 2;
    const fila = Math.floor(t * 0.9) % n, frac = (t * 0.9) % 1;
    for (let i = 0; i < n; i++) {
      const logits = []; for (let j = 0; j <= i; j++) logits.push(2 * Math.sin(i * 1.7 + j * 2.3 + t * 0.4) + (j === i ? 0.8 : 0));
      const p = soft(logits, 0.8);
      for (let j = 0; j < n; j++) {
        ctx.fillStyle = j <= i ? `rgba(159,179,209,${0.12 + 0.88 * p[j]})` : 'rgba(244,244,239,.04)';
        if (i === fila && j <= i) ctx.fillStyle = `rgba(208,138,60,${0.25 + 0.75 * p[j]})`;
        ctx.fillRect(ox + j * cell + 1, oy + i * cell + 1, cell - 2, cell - 2);
      }
    }
    ctx.strokeStyle = PAPER; ctx.lineWidth = 1.2; ctx.strokeRect(ox + 0.5, oy + fila * cell + 0.5, cell * (fila + 1) - 1, cell - 1);
    ctx.fillStyle = PAPER; ctx.font = '10px Space Mono, monospace'; ctx.textAlign = 'center';
    ctx.fillText('causal', ox + cell * n - 16, oy + 10);
    void frac;
  }

  // ---------- 03 curvas de pérdida por tamaño ----------
  function perdida(ctx, w, h, t) {
    fondo(ctx, w, h);
    const pad = 18, X0 = pad, X1 = w - pad, Y0 = h - pad, Y1 = pad;
    ctx.strokeStyle = 'rgba(244,244,239,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0, Y1); ctx.lineTo(X0, Y0); ctx.lineTo(X1, Y0); ctx.stroke();
    const prog = (t * 0.25) % 1.4, tams = [1, 2, 3, 4];
    tams.forEach((k, idx) => {
      const col = idx === tams.length - 1 ? ORANGE : `rgba(159,179,209,${0.35 + 0.2 * idx})`;
      ctx.strokeStyle = col; ctx.lineWidth = idx === tams.length - 1 ? 2 : 1.4; ctx.beginPath();
      const fin = Math.min(1, Math.max(0, prog - idx * 0.08));
      for (let s = 0; s <= 200 * fin; s++) {
        const u = s / 200, L = 1.7 + 2.2 / Math.pow(1 + 40 * u, 0.4) - 0.25 * k * (1 - Math.exp(-3 * u)) + 0.05 * Math.sin(60 * u + k);
        const x = X0 + (X1 - X0) * u, y = Y0 - (Y0 - Y1) * (L - 1.5) / 2.6;
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
    ctx.fillStyle = PAPER; ctx.font = '10px Space Mono, monospace'; ctx.textAlign = 'left';
    ctx.fillText('pérdida', X0 + 4, Y1 + 10); ctx.textAlign = 'right'; ctx.fillText('tokens', X1, Y0 - 4);
  }

  // ---------- 04 memoria. pesos fijos y KV cache creciendo ----------
  function memoria(ctx, w, h, t) {
    fondo(ctx, w, h);
    const cols = Math.floor((w - 24) / 10), filas = Math.floor((h - 36) / 10), ox = (w - cols * 10) / 2, oy = 24;
    const total = cols * filas, pesos = Math.floor(total * 0.45), kv = Math.floor(((t * 0.18) % 1) * (total - pesos));
    for (let i = 0; i < total; i++) {
      const x = ox + (i % cols) * 10, y = oy + Math.floor(i / cols) * 10;
      ctx.fillStyle = i < pesos ? 'rgba(159,179,209,.55)' : i < pesos + kv ? ORANGE : 'rgba(244,244,239,.06)';
      if (i === pesos + kv - 1) ctx.fillStyle = PAPER;
      ctx.fillRect(x + 1, y + 1, 8, 8);
    }
    ctx.fillStyle = PAPER; ctx.font = '10px Space Mono, monospace'; ctx.textAlign = 'left';
    ctx.fillText('pesos', ox, 14); ctx.fillStyle = ORANGE; ctx.fillText('KV cache  ' + (kv * 7) + ' tokens', ox + 54, 14);
  }

  // ---------- 05 política que aprende en un bandido ----------
  const recompensaS = { p: [0.25, 0.25, 0.25, 0.25], last: -1, flash: 0, acc: 0 };
  function recompensa(ctx, w, h, t, dt) {
    fondo(ctx, w, h);
    const S = recompensaS, q = [0.2, 0.5, 0.8, 0.35];
    S.acc += dt;
    if (S.acc > 0.25) {
      S.acc = 0; const r = rnd(); let c = 0, a = 0; for (; a < 4; a++) { c += S.p[a]; if (r < c) break; } a = Math.min(a, 3);
      const rew = rnd() < q[a] ? 1 : 0; S.last = a; S.flash = rew;
      const base = 0.45; S.p = S.p.map((v, i) => Math.max(0.02, v + 0.12 * (rew - base) * ((i === a ? 1 : 0) - v)));
      const z = S.p.reduce((x, y) => x + y, 0); S.p = S.p.map(v => v / z);
      if ((Math.floor(t) % 40) === 39) S.p = [0.25, 0.25, 0.25, 0.25];
    }
    const bw = (w - 40) / 4;
    for (let a = 0; a < 4; a++) {
      const x = 20 + a * bw, hh = (h - 40) * S.p[a];
      ctx.fillStyle = a === S.last ? (S.flash ? GREEN : ORANGE) : 'rgba(159,179,209,.55)';
      ctx.fillRect(x + 6, h - 22 - hh, bw - 12, hh);
      ctx.strokeStyle = 'rgba(244,244,239,.4)'; ctx.setLineDash([2, 3]); ctx.beginPath(); const yq = h - 22 - (h - 40) * q[a]; ctx.moveTo(x + 4, yq); ctx.lineTo(x + bw - 4, yq); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = PAPER; ctx.font = '10px Space Mono, monospace'; ctx.textAlign = 'left';
    ctx.fillText('π(a)   recompensa ' + (S.last >= 0 ? (S.flash ? '+1' : ' 0') : ''), 20, 14);
  }

  // ---------- 06 semillas, barras de error y extrapolación ----------
  function experimento(ctx, w, h, t) {
    fondo(ctx, w, h);
    const pad = 18, X0 = pad, X1 = w - pad, Y0 = h - pad, Y1 = pad;
    ctx.strokeStyle = 'rgba(244,244,239,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X0, Y1); ctx.lineTo(X0, Y0); ctx.lineTo(X1, Y0); ctx.stroke();
    const n = 6, ley = u => 0.85 - 0.6 * Math.pow(u + 0.05, 0.45), fase = Math.floor(t * 0.5);
    ctx.setLineDash([3, 4]); ctx.strokeStyle = ORANGE; ctx.beginPath();
    for (let s = 0; s <= 60; s++) { const u = s / 60, x = X0 + (X1 - X0) * u, y = Y0 - (Y0 - Y1) * ley(u); if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < n; i++) {
      const u = i / (n + 2), x = X0 + (X1 - X0) * u, m = ley(u), sem = Math.sin(i * 12.9 + fase * 3.1) * 0.03, err = 0.035 + 0.02 * Math.sin(i + fase);
      const y = Y0 - (Y0 - Y1) * (m + sem), e = (Y0 - Y1) * err;
      ctx.strokeStyle = SKY; ctx.beginPath(); ctx.moveTo(x, y - e); ctx.lineTo(x, y + e); ctx.moveTo(x - 3, y - e); ctx.lineTo(x + 3, y - e); ctx.moveTo(x - 3, y + e); ctx.lineTo(x + 3, y + e); ctx.stroke();
      ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill();
    }
    const ub = 0.92, xb = X0 + (X1 - X0) * ub, yb = Y0 - (Y0 - Y1) * ley(ub), blink = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.strokeStyle = ORANGE; ctx.globalAlpha = blink; ctx.beginPath(); ctx.arc(xb, yb, 5, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = PAPER; ctx.font = '10px Space Mono, monospace'; ctx.textAlign = 'left'; ctx.fillText('predicción', X0 + 4, Y1 + 10);
  }

  // ---------- portada. máscara causal gigante ----------
  function mascara(ctx, w, h, t) {
    ctx.fillStyle = INK; ctx.fillRect(0, 0, w, h);
    const cell = 18, n = Math.ceil(h / cell), m = Math.ceil(w / cell);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const d = j - i * (m / n), v = 0.5 + 0.5 * Math.sin(t * 0.8 + i * 0.35 - j * 0.21) ;
      const vivo = d <= 0 ? 0.05 + 0.22 * v * v : 0.025;
      ctx.fillStyle = `rgba(159,179,209,${vivo})`;
      ctx.fillRect(j * cell + 1, i * cell + 1, cell - 2, cell - 2);
    }
    const fila = Math.floor((t * 0.5) % n);
    ctx.fillStyle = 'rgba(208,138,60,.35)';
    for (let j = 0; j <= Math.floor(fila * (m / n)); j++) ctx.fillRect(j * cell + 1, fila * cell + 1, cell - 2, cell - 2);
  }

  // ---------- portada. el modelo escribe la siguiente palabra ----------
  // Cada paso muestra cuatro candidatos con su probabilidad. El ganador se pinta en naranja y pasa a la frase.
  const FRASE = [['un', ['el', 'mi', 'tu']], ['modelo', ['texto', 'gato', 'día']], ['de', ['que', 'con', 'para']], ['lenguaje', ['datos', 'mundo', 'juego']],
    ['predice', ['escribe', 'lee', 'busca']], ['la', ['una', 'cada', 'otra']], ['siguiente', ['próxima', 'mejor', 'última']], ['palabra', ['frase', 'letra', 'idea']]];
  // Cada paso dura 2.2 s. Las barras crecen, la ganadora se enciende y vuela a su sitio en la frase.
  const c01 = x => Math.max(0, Math.min(1, x)), sale = x => 1 - Math.pow(1 - x, 3), suave = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2;
  function pastilla(ctx, x, y, w, h) { if (w <= 0) return; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, h / 2); else ctx.rect(x, y, w, h); ctx.fill(); }
  function siguiente(ctx, w, h, t) {
    ctx.fillStyle = INK; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(244,244,239,.07)';
    for (let x = 10; x < w; x += 22) for (let y = 10; y < h; y += 22) ctx.fillRect(x, y, 1.2, 1.2);
    const n = FRASE.length, paso = 2.2, k = (t / paso) % (n + 1.6), i = Math.floor(k), f = k - i;
    const sans = s => '500 ' + s + 'px Inter, system-ui, sans-serif', mono = s => s + 'px Space Mono, monospace';
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    // márgenes iguales a los de la tarjeta (1.6rem) para que todo quede alineado
    const pad = w > 380 ? 25.6 : Math.max(16, w * 0.05), padV = Math.min(24, Math.max(12, h * 0.07)), libre = h - 2 * padV;
    // tamaños que caben en el lienzo. Se mide la frase completa y, si el bloque no entra en alto, se reduce todo
    let fsF = Math.max(17, Math.min(32, w / 13)), fsC = Math.max(10.5, Math.min(14, w / 30)), pos = [], fila = 0, lhF = 0, rh = 0, cab = 0, sep = 0, alto = 0;
    for (let intento = 0; intento < 3; intento++) {
      lhF = fsF * 1.25; rh = fsC * 2.1; cab = fsC * 1.9; sep = fsF * 0.75;
      // sitio fijo de cada palabra, para que la frase no salte al crecer
      ctx.font = sans(fsF);
      const esp = ctx.measureText(' ').width; let cx = 0; pos = []; fila = 0;
      for (const [s] of FRASE) { const tw = ctx.measureText(s).width; if (cx > 0 && pad + cx + tw > w - pad) { fila++; cx = 0; } pos.push({ x: pad + cx, fila }); cx += tw + esp; }
      alto = cab + (fila + 1) * lhF + sep + cab + 4 * rh;
      if (alto <= libre) break;
      const r = libre / alto; fsF = Math.max(12, fsF * r); fsC = Math.max(9, fsC * r);
    }
    const oy = padV + Math.max(0, (libre - alto) / 2);
    const yF = r => oy + cab + r * lhF + lhF / 2, top = oy + cab + (fila + 1) * lhF + sep;
    const fin = i >= n ? c01((k - n - 0.9) / 0.6) : 0;
    ctx.globalAlpha = 1 - fin;
    ctx.font = mono(fsC * 0.85); ctx.fillStyle = 'rgba(244,244,239,.4)';
    ctx.fillText('CONTEXTO', pad, oy + fsC * 0.7);
    // la frase
    const hechos = Math.min(i, n);
    ctx.font = sans(fsF);
    for (let j = 0; j < hechos; j++) {
      const p = pos[j], y = yF(p.fila);
      ctx.fillStyle = PAPER; ctx.fillText(FRASE[j][0], p.x, y);
      if (j === i - 1 && f < 0.5) { ctx.globalAlpha = (1 - f / 0.5) * (1 - fin); ctx.fillStyle = ORANGE; ctx.fillText(FRASE[j][0], p.x, y); ctx.globalAlpha = 1 - fin; }
    }
    if (i < n && f < 0.55 && Math.sin(t * 7) > -0.2) { const p = pos[i]; ctx.fillStyle = ORANGE; ctx.fillRect(p.x, yF(p.fila) - fsF * 0.55, 2, fsF * 1.1); }
    // candidatos
    ctx.strokeStyle = 'rgba(244,244,239,.1)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, top - sep / 2); ctx.lineTo(w - pad, top - sep / 2); ctx.stroke();
    ctx.font = mono(fsC * 0.85); ctx.fillStyle = 'rgba(244,244,239,.4)';
    ctx.fillText('SIGUIENTE PALABRA', pad, top + fsC * 0.7);
    ctx.globalAlpha = 1;
    // al acabar la frase se quedan las barras del último paso, atenuadas, para que el bloque no quede vacío
    const s = Math.min(i, n - 1), g = i >= n ? 0.54 : f, m = i >= n ? 0.35 * (1 - fin) : 1;
    const [gana, otros] = FRASE[s], palabras = [gana, ...otros], base = [0.52, 0.21, 0.12, 0.07];
    const crece = sale(c01(g / 0.4)), elige = c01((g - 0.4) / 0.12), vuela = suave(c01((g - 0.55) / 0.35)), apaga = c01((g - 0.55) / 0.25);
    const y0 = top + cab, bx = pad + fsC * 7.2, bw = Math.max(20, w - bx - pad - fsC * 3.6), bh = Math.max(6, rh * 0.36);
    palabras.forEach((p, r) => {
      const y = y0 + r * rh + rh / 2, pr = base[r] * (0.92 + 0.16 * Math.sin(s * 2.7 + r * 1.3)), a = m * (r === 0 ? 1 : 1 - apaga * 0.7);
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(244,244,239,.07)'; pastilla(ctx, bx, y - bh / 2, bw, bh);
      ctx.globalAlpha = a * (r === 0 ? 1 : 0.45); ctx.fillStyle = SKY; pastilla(ctx, bx, y - bh / 2, bw * pr * crece, bh);
      if (r === 0) { ctx.globalAlpha = m * elige; ctx.fillStyle = ORANGE; pastilla(ctx, bx, y - bh / 2, bw * pr * crece, bh); }
      ctx.globalAlpha = a; ctx.font = mono(fsC);
      ctx.fillStyle = r === 0 ? 'rgba(244,244,239,.9)' : 'rgba(244,244,239,.6)';
      if (r === 0) ctx.globalAlpha = m * (1 - vuela * 0.75);
      ctx.fillText(p, pad, y);
      if (r === 0) { ctx.globalAlpha = m * elige * (1 - vuela * 0.75); ctx.fillStyle = ORANGE; ctx.fillText(p, pad, y); ctx.globalAlpha = a; }
      ctx.fillStyle = 'rgba(244,244,239,.5)'; ctx.textAlign = 'right'; ctx.fillText(Math.round(pr * crece * 100) + '%', w - pad, y); ctx.textAlign = 'left';
    });
    ctx.globalAlpha = 1;
    // la ganadora vuela a la frase
    if (vuela > 0) {
      const d = pos[s], xa = pad, ya = y0 + rh / 2, xb = d.x, yb = yF(d.fila);
      const x = xa + (xb - xa) * vuela, y = ya + (yb - ya) * vuela - Math.sin(vuela * Math.PI) * fsF * 0.8;
      ctx.font = sans(fsC + (fsF - fsC) * vuela); ctx.fillStyle = ORANGE; ctx.fillText(gana, x, y);
    }
  }

  const ANIMS = { red, atencion, perdida, memoria, recompensa, experimento, mascara, siguiente };

  function montar(cv) {
    const fn = ANIMS[cv.dataset.anim]; if (!fn) return;
    const ctx = cv.getContext('2d'); let w = 0, h = 0, raf = 0, visible = false, last = performance.now(), t0 = last;
    function medir() { const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); w = Math.max(1, r.width); h = Math.max(1, r.height); cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function frame(now) { const dt = Math.min(0.1, (now - last) / 1000); last = now; fn(ctx, w, h, (now - t0) / 1000, dt); if (visible && !reduce) raf = requestAnimationFrame(frame); }
    new ResizeObserver(() => { medir(); fn(ctx, w, h, (performance.now() - t0) / 1000, 0); }).observe(cv);
    new IntersectionObserver(es => { visible = es[0].isIntersecting; cancelAnimationFrame(raf); if (visible) { last = performance.now(); raf = requestAnimationFrame(frame); } }, { rootMargin: '80px' }).observe(cv);
  }
  document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('canvas[data-anim]').forEach(montar));
})();
