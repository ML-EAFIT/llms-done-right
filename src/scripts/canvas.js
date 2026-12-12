const INK = '#0a0a0a', PAPER = '#d6d6dc', SKY = '#8e8e9a', HI = '#ffffff';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function mask(ctx, w, h, t) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, w, h);
  const cell = 18, n = Math.ceil(h / cell), m = Math.ceil(w / cell);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const v = 0.5 + 0.5 * Math.sin(t * 0.8 + i * 0.35 - j * 0.21);
    ctx.fillStyle = `rgba(142,142,154,${j - i * (m / n) <= 0 ? 0.05 + 0.22 * v * v : 0.025})`;
    ctx.fillRect(j * cell + 1, i * cell + 1, cell - 2, cell - 2);
  }
  const row = Math.floor((t * 0.5) % n);
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  for (let j = 0; j <= Math.floor(row * (m / n)); j++) ctx.fillRect(j * cell + 1, row * cell + 1, cell - 2, cell - 2);
}

const PHRASE = [['un', ['el', 'mi', 'tu']], ['modelo', ['texto', 'gato', 'día']], ['de', ['que', 'con', 'para']], ['lenguaje', ['datos', 'mundo', 'juego']],
  ['predice', ['escribe', 'lee', 'busca']], ['la', ['una', 'cada', 'otra']], ['siguiente', ['próxima', 'mejor', 'última']], ['palabra', ['frase', 'letra', 'idea']]];
const c01 = x => Math.max(0, Math.min(1, x)), easeOut = x => 1 - Math.pow(1 - x, 3), easeInOut = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2;
function pill(ctx, x, y, w, h) { if (w <= 0) return; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); }
function next(ctx, w, h, t) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(244,244,239,.07)';
  for (let x = 10; x < w; x += 22) for (let y = 10; y < h; y += 22) ctx.fillRect(x, y, 1.2, 1.2);
  const n = PHRASE.length, k = (t / 2.2) % (n + 1.6), i = Math.floor(k), f = k - i;
  const sans = s => '500 ' + s + 'px Inter, system-ui, sans-serif', mono = s => s + 'px Space Mono, monospace';
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const pad = w > 380 ? 25.6 : Math.max(16, w * 0.05), padV = Math.min(24, Math.max(12, h * 0.07)), free = h - 2 * padV;
  let fsF = Math.max(17, Math.min(32, w / 13)), fsC = Math.max(10.5, Math.min(14, w / 30)), pos = [], row = 0, lhF = 0, rh = 0, head = 0, gap = 0, tall = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    lhF = fsF * 1.25; rh = fsC * 2.1; head = fsC * 1.9; gap = fsF * 0.75;
    ctx.font = sans(fsF);
    const sp = ctx.measureText(' ').width; let cx = 0; pos = []; row = 0;
    for (const [s] of PHRASE) { const tw = ctx.measureText(s).width; if (cx > 0 && pad + cx + tw > w - pad) { row++; cx = 0; } pos.push({ x: pad + cx, row }); cx += tw + sp; }
    tall = head + (row + 1) * lhF + gap + head + 4 * rh;
    if (tall <= free) break;
    const r = free / tall; fsF = Math.max(12, fsF * r); fsC = Math.max(9, fsC * r);
  }
  const oy = padV + Math.max(0, (free - tall) / 2);
  const yF = r => oy + head + r * lhF + lhF / 2, top = oy + head + (row + 1) * lhF + gap;
  const end = i >= n ? c01((k - n - 0.9) / 0.6) : 0;
  ctx.globalAlpha = 1 - end;
  ctx.font = mono(fsC * 0.85); ctx.fillStyle = 'rgba(244,244,239,.4)';
  ctx.fillText('CONTEXTO', pad, oy + fsC * 0.7);
  ctx.font = sans(fsF);
  for (let j = 0; j < Math.min(i, n); j++) {
    const p = pos[j], y = yF(p.row);
    ctx.fillStyle = PAPER; ctx.fillText(PHRASE[j][0], p.x, y);
    if (j === i - 1 && f < 0.5) { ctx.globalAlpha = (1 - f / 0.5) * (1 - end); ctx.fillStyle = HI; ctx.fillText(PHRASE[j][0], p.x, y); ctx.globalAlpha = 1 - end; }
  }
  if (i < n && f < 0.55 && Math.sin(t * 7) > -0.2) { const p = pos[i]; ctx.fillStyle = HI; ctx.fillRect(p.x, yF(p.row) - fsF * 0.55, 2, fsF * 1.1); }
  ctx.strokeStyle = 'rgba(244,244,239,.1)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, top - gap / 2); ctx.lineTo(w - pad, top - gap / 2); ctx.stroke();
  ctx.font = mono(fsC * 0.85); ctx.fillStyle = 'rgba(244,244,239,.4)';
  ctx.fillText('SIGUIENTE PALABRA', pad, top + fsC * 0.7);
  ctx.globalAlpha = 1;
  const s = Math.min(i, n - 1), g = i >= n ? 0.54 : f, a0 = i >= n ? 0.35 * (1 - end) : 1;
  const [win, others] = PHRASE[s], base = [0.52, 0.21, 0.12, 0.07];
  const grow = easeOut(c01(g / 0.4)), pick = c01((g - 0.4) / 0.12), fly = easeInOut(c01((g - 0.55) / 0.35)), dim = c01((g - 0.55) / 0.25);
  const y0 = top + head, bx = pad + fsC * 7.2, bw = Math.max(20, w - bx - pad - fsC * 3.6), bh = Math.max(6, rh * 0.36);
  [win, ...others].forEach((word, r) => {
    const y = y0 + r * rh + rh / 2, pr = base[r] * (0.92 + 0.16 * Math.sin(s * 2.7 + r * 1.3)), a = a0 * (r === 0 ? 1 : 1 - dim * 0.7);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(244,244,239,.07)'; pill(ctx, bx, y - bh / 2, bw, bh);
    ctx.globalAlpha = a * (r === 0 ? 1 : 0.45); ctx.fillStyle = SKY; pill(ctx, bx, y - bh / 2, bw * pr * grow, bh);
    if (r === 0) { ctx.globalAlpha = a0 * pick; ctx.fillStyle = HI; pill(ctx, bx, y - bh / 2, bw * pr * grow, bh); }
    ctx.globalAlpha = r === 0 ? a0 * (1 - fly * 0.75) : a; ctx.font = mono(fsC);
    ctx.fillStyle = r === 0 ? 'rgba(244,244,239,.9)' : 'rgba(244,244,239,.6)';
    ctx.fillText(word, pad, y);
    if (r === 0) { ctx.globalAlpha = a0 * pick * (1 - fly * 0.75); ctx.fillStyle = HI; ctx.fillText(word, pad, y); ctx.globalAlpha = a; }
    ctx.fillStyle = 'rgba(244,244,239,.5)'; ctx.textAlign = 'right'; ctx.fillText(Math.round(pr * grow * 100) + '%', w - pad, y); ctx.textAlign = 'left';
  });
  ctx.globalAlpha = 1;
  if (fly > 0) {
    const d = pos[s], ya = y0 + rh / 2, yb = yF(d.row);
    ctx.font = sans(fsC + (fsF - fsC) * fly); ctx.fillStyle = HI;
    ctx.fillText(win, pad + (d.x - pad) * fly, ya + (yb - ya) * fly - Math.sin(fly * Math.PI) * fsF * 0.8);
  }
}

const ANIMS = { mask, next };
function mount(cv) {
  const fn = ANIMS[cv.dataset.anim]; if (!fn) return;
  const ctx = cv.getContext('2d'), t0 = performance.now(); let w = 0, h = 0, raf = 0, visible = false;
  const draw = now => fn(ctx, w, h, (now - t0) / 1000);
  function frame(now) { draw(now); if (visible && !reduce) raf = requestAnimationFrame(frame); }
  new ResizeObserver(() => {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    w = Math.max(1, r.width); h = Math.max(1, r.height); cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }).observe(cv);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(frame); }, { rootMargin: '80px' }).observe(cv);
}
document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('canvas[data-anim]').forEach(mount));
