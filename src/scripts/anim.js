// LLMs Done Right. Animaciones en canvas.
// Uso: <canvas data-anim="siguiente"></canvas>  (siguiente en la portada, mascara en las cabeceras)
// Cada animación recibe (ctx, w, h, t, dt) y dibuja un fotograma. Se pausan fuera de pantalla y con prefers-reduced-motion.
(function () {
  'use strict';
  // Monocromo, como la web. El blanco puro marca lo que se mueve o se elige.
  const INK = '#0a0a0a', PAPER = '#d6d6dc', SKY = '#8e8e9a', ORANGE = '#ffffff';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- portada. máscara causal gigante ----------
  function mascara(ctx, w, h, t) {
    ctx.fillStyle = INK; ctx.fillRect(0, 0, w, h);
    const cell = 18, n = Math.ceil(h / cell), m = Math.ceil(w / cell);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const d = j - i * (m / n), v = 0.5 + 0.5 * Math.sin(t * 0.8 + i * 0.35 - j * 0.21) ;
      const vivo = d <= 0 ? 0.05 + 0.22 * v * v : 0.025;
      ctx.fillStyle = `rgba(142,142,154,${vivo})`;
      ctx.fillRect(j * cell + 1, i * cell + 1, cell - 2, cell - 2);
    }
    const fila = Math.floor((t * 0.5) % n);
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    for (let j = 0; j <= Math.floor(fila * (m / n)); j++) ctx.fillRect(j * cell + 1, fila * cell + 1, cell - 2, cell - 2);
  }

  // ---------- portada. el modelo escribe la siguiente palabra ----------
  // Cada paso muestra cuatro candidatos con su probabilidad. El ganador se pinta en blanco y pasa a la frase.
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

  const ANIMS = { mascara, siguiente };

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
