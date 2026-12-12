// Data from Sebastian Raschka's LLM Architecture Gallery. Each model is a tower, height is layers and width is parameters.
import { BoxBuffer, Scene3D, hex as rgb } from './engine.js';
import M from '@/data/gallery.json';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/\s*·\s*/g, ', ').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CLS = {
  full: ['#6f95ff', 'Global attention'], sw: ['#b4c7ff', 'Sliding window attention'], sparse: ['#4766c9', 'Sparse o compressed attention'],
  mla: ['#ff8a4c', 'Latent attention (MLA)'], state: ['#ffc48a', 'Recurrente o state space'], linear: ['#8e8e89', 'Linear o conv mixer']
};
const KINDS = {};
Object.entries({ full: 'full Global', sw: 'sw Sliding window', sparse: 'sparse Sparse', comp: 'sparse Compressed', mla: 'mla MLA', linear: 'linear Linear', conv: 'linear Conv', mamba: 'state Mamba', lstm: 'state mLSTM' })
  .forEach(([k, v]) => { const [c, ...s] = v.split(' '); KINDS[k] = { color: CLS[c][0], label: CLS[c][1], short: s.join(' '), rgb: rgb(CLS[c][0]) }; });
function fmtNum(n) {
  for (const [v, s] of [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']])
    if (n >= v) { const x = n / v; return String(+x.toFixed(x >= 100 ? 0 : x >= 10 ? 1 : 2)).replace('.', ',') + s; }
  return String(Math.round(n));
}
const FAM = { dense: 'Denso', moe: 'MoE', hyb: 'Híbrido', rec: 'Recurrente' };
const COUNTRY = { US: 'EE. UU.', CN: 'China', FR: 'Francia', RU: 'Rusia', DE: 'Alemania', KR: 'Corea del Sur', CA: 'Canadá', IT: 'Italia', IN: 'India', AT: 'Austria', NG: 'Nigeria', CZ: 'Chequia' };
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const BG = rgb('#0a0a0a'), LH = 0.15, GRID = 4;
const C_BASE = rgb('#262626'), C_SEL = rgb('#ffffff'), C_CAP = rgb('#e8e8e4'), C_MOE = rgb('#fff1dc'), C_OFF = rgb('#1c1c1c'), C_PLATE = rgb('#111111'), C_GRID = rgb('#1d1d1d');
const short = m => m.name.replace(/\s*\([^)]*\)$/, '');
const count = f => M.filter(m => m.family === f).length;

function ground(buf, radius) {
  const R = Math.ceil((radius + 10) / GRID) * GRID;
  buf.add(0, -0.08, 0, 2 * R, 0.06, 2 * R, C_PLATE);
  for (let v = -R; v <= R; v += GRID) { buf.add(v, -0.04, 0, 0.05, 0.02, 2 * R, C_GRID); buf.add(0, -0.04, v, 2 * R, 0.02, 0.05, C_GRID); }
}

M.forEach((m, i) => {
  m.i = i; m.side = Math.max(0.75, 0.9 + 0.42 * Math.log10(m.params / 1e8)); m.h = m.layers * LH + 0.2;
  const placed = {}; m.seq = []; m.mix.forEach(p => placed[p[0]] = 0);
  for (let j = 0; j < m.layers; j++) { let bk = null, bv = -1e9; m.mix.forEach(p => { const v = p[1] * (j + 1) / m.layers - placed[p[0]]; if (v > bv) { bv = v; bk = p[0]; } }); placed[bk]++; m.seq.push(bk); }
  m.dom = m.mix.slice().sort((a, b) => b[1] - a[1])[0][0];
  m.x = m.z = 0; m.vis = 0; m.tv = 1; m.sq = 1;
  m.hay = [m.name, m.org, ...m.tags, m.attention, m.layerMix, m.decoder, m.date.slice(0, 4)].join(' ').toLowerCase();
});

function layoutSpiral() {
  const pos = [], marks = []; let th = 0, r = 7, yr = '';
  M.forEach(m => { pos.push([Math.cos(th) * r, Math.sin(th) * r]); const y = m.date.slice(0, 4); if (y !== yr) { yr = y; marks.push({ p: [Math.cos(th) * (r + 2.6), 0.2, Math.sin(th) * (r + 2.6)], t: y }); } th += 3.7 / r; r = 7 + th * 0.92; });
  return { pos, marks, radius: r + 4 };
}
function layoutSize() {
  const cols = 14, sp = 4, pos = [], marks = [], rows = Math.ceil(M.length / cols); let band = -1;
  const bands = [[0, '< 1B'], [1e9, '1B – 10B'], [1e10, '10B – 100B'], [1e11, '100B – 1T'], [1e12, '≥ 1T']];
  M.slice().sort((a, b) => a.params - b.params).forEach((m, j) => {
    const cx = ((j % cols) - (cols - 1) / 2) * sp, cz = (Math.floor(j / cols) - (rows - 1) / 2) * sp; pos[m.i] = [cx, cz];
    const b = bands.findLastIndex(bd => m.params >= bd[0]);
    if (b !== band) { band = b; marks.push({ p: [cx - 1.4, 0.2, cz - 2], t: bands[b][1] }); }
  });
  return { pos, marks, radius: cols * sp / 2 + 6 };
}
function layoutFamily() {
  const pos = [], marks = [], sp = 4, groups = Object.keys(FAM).map(f => M.filter(m => m.family === f));
  const widths = groups.map(g => Math.ceil(Math.sqrt(g.length * 0.75)) * sp), total = widths.reduce((a, b) => a + b + 5, -5);
  let gx = -total / 2;
  groups.forEach((g, gi) => {
    const cols = Math.ceil(Math.sqrt(g.length * 0.75)), rows = Math.ceil(g.length / cols);
    g.forEach((m, j) => { pos[m.i] = [gx + (j % cols + 0.5) * sp, (Math.floor(j / cols) - (rows - 1) / 2) * sp]; });
    marks.push({ p: [gx + widths[gi] / 2, 0.2, -(rows / 2) * sp - 2.4], t: Object.values(FAM)[gi] + ' <i>' + g.length + '</i>' });
    gx += widths[gi] + 5;
  });
  return { pos, marks, radius: total / 2 + 4 };
}
const LAYOUTS = { spiral: layoutSpiral, size: layoutSize, family: layoutFamily };

function tower(buf, m, x, z, vis, dim, sel, glow) {
  const s = m.side, fade = (c, k) => k ? c.map((v, i) => v + (BG[i] - v) * k) : c, w = s * (sel ? 1.5 : 1.3);
  buf.add(x, 0.04, z, w, 0.08, w, sel ? C_SEL : fade(C_BASE, dim * 0.6));
  if (vis < 0.03) { buf.add(x, 0.12, z, s * 0.9, 0.08, s * 0.9, C_OFF); return; }
  let y = 0.1; const lh = LH * vis, seq = m.seq, n = seq.length;
  for (let i = 0; i < n;) { let j = i + 1; while (j < n && seq[j] === seq[i]) j++; const hgt = lh * (j - i); buf.add(x, y + hgt / 2, z, s, hgt, s, fade(KINDS[seq[i]].rgb, dim), glow); y += hgt; i = j; }
  if (m.moe) buf.add(x, y + 0.06, z, s * 1.14, 0.12, s * 1.14, fade(C_MOE, dim), glow);
  else buf.add(x, y + 0.05, z, s * 0.8, 0.1, s * 0.8, fade(C_CAP, dim), glow);
}

let scene, buf, layout = 'spiral', L, sel = null, hover = null, dirty = true, fam = '', query = '', markEls = [], nameLbl, overviewDist = 100, entered = false, selGlow = 0, hovGlow = 0;

function applyLayout(name, instant) {
  layout = name; L = LAYOUTS[name]();
  M.forEach(m => { [m.tx, m.tz] = L.pos[m.i]; if (instant) { m.x = m.tx; m.z = m.tz; } });
  markEls.forEach(l => { l.el.remove(); scene.labels.splice(scene.labels.indexOf(l), 1); });
  markEls = L.marks.map(mk => {
    const el = document.createElement('div'); el.className = 'lbl plain mark' + (name === 'family' ? ' district' : ''); el.innerHTML = '<span>' + mk.t + '</span>';
    $('galLabels').appendChild(el); const l = { p: mk.p, el }; scene.labels.push(l); return l;
  });
  const cv = scene.canvas, asp = Math.max(0.5, cv.clientWidth / Math.max(1, cv.clientHeight)), t = Math.tan(scene.fov / 2);
  overviewDist = Math.max(L.radius / (t * asp), L.radius * 0.75 / t) * { spiral: 1.02, family: 1.12, size: 0.84 }[name];
  if (name !== 'spiral') { scene.autoRotate = 0; scene.goal.yaw = 0.3; }
  [...$('gLayout').children].forEach(b => b.classList.toggle('on', b.dataset.l === name));
  dirty = true; if (!sel) overview(instant);
}
const overview = instant => scene.flyTo({ target: [0, 2, 0], dist: overviewDist, pitch: 0.6, yaw: scene.goal.yaw }, instant);
function applyFilter() {
  let n = 0; M.forEach(m => { m.tv = (!fam || m.family === fam) && query.split(/\s+/).every(q => m.hay.includes(q)) ? 1 : 0; n += m.tv; });
  $('gCount').textContent = n === M.length ? M.length : n + ' de ' + M.length; dirty = true; renderList();
}

function frame(t, dt) {
  const k = 1 - Math.exp(-dt * 5); let moving = false;
  for (const m of M) {
    const tq = sel && sel !== m ? 0.2 : 1, dx = m.tx - m.x, dz = m.tz - m.z, dv = m.tv - m.vis, dq = tq - m.sq;
    if (Math.abs(dx) + Math.abs(dz) + Math.abs(dv) + Math.abs(dq) > 0.002) { m.x += dx * k; m.z += dz * k; m.vis += dv * k; m.sq += dq * k; moving = true; } else { m.x = m.tx; m.z = m.tz; m.vis = m.tv; m.sq = tq; }
  }
  scene.wave = [2, (t * 9) % (L.radius + 26) - 6, 2.6, sel ? 0 : 0.3];
  const gs = sel ? 0.42 : 0, gh = hover && hover !== sel ? 0.2 : 0;
  if (Math.abs(gs - selGlow) > 0.004 || Math.abs(gh - hovGlow) > 0.004) { selGlow += (gs - selGlow) * k; hovGlow += (gh - hovGlow) * k; moving = true; } else { selGlow = gs; hovGlow = gh; }
  if (!moving && !dirty) return;
  buf.n = 0; const pk = [];
  ground(buf, L.radius);
  for (const m of M) {
    const isSel = sel === m, dim = sel && !isSel ? 0.55 : (hover && hover !== m && !sel ? 0.12 : 0);
    tower(buf, m, m.x, m.z, m.vis * m.sq, dim, isSel, isSel ? selGlow : hover === m ? hovGlow : 0);
    if (m.vis > 0.5) { const s = m.side * 0.66; pk.push({ min: [m.x - s, 0, m.z - s], max: [m.x + s, m.h * m.sq + 0.3, m.z + s], id: m }); }
  }
  scene.setInstances(buf.a, buf.n); scene.pickables = pk; dirty = false;
  const f = sel || hover; if (f) { nameLbl.p = [f.x, f.h * f.sq + 0.5, f.z]; nameLbl.el.firstChild.innerHTML = esc(f.name) + '<small>' + fmtNum(f.params) + '</small>'; } nameLbl.hidden = !f;
  if (sel && moving) scene.goal.target = [sel.x, sel.h / 2, sel.z];
}

function renderList() {
  let h = '', yr = '';
  M.slice().reverse().forEach(m => {
    if (!m.tv) return; const y = m.date.slice(0, 4);
    if (y !== yr) { yr = y; h += '<li class="yr">' + y + '</li>'; }
    h += '<li data-s="' + m.slug + '"' + (sel === m ? ' class="on"' : '') + ' title="' + FAM[m.family] + ', sobre todo ' + KINDS[m.dom].label.toLowerCase() + '"><i style="background:' + KINDS[m.dom].color + '"></i><span>' + esc(short(m)) + '<em>' + esc(m.org) + '</em></span><small>' + fmtNum(m.params) + '</small></li>';
  });
  $('gItems').innerHTML = h || '<li class="empty">Ningún modelo coincide. Prueba con otra palabra o elige «Todos».</li>';
}
function mixBar(m) {
  const k = p => KINDS[p[0]];
  return '<div class="mixbar">' + m.mix.map(p => '<i style="flex:' + p[1] + ';background:' + k(p).color + '" title="' + p[1] + ' × ' + k(p).label + '"></i>').join('') +
    '</div><div class="mixl">' + m.mix.map(p => '<span><i style="background:' + k(p).color + '"></i>' + p[1] + ' × ' + k(p).short + '</span>').join('') + '</div>';
}
function renderDetail() {
  const el = $('gDetail');
  if (!sel) {
    el.innerHTML = '<div class="gd-empty"><p class="eyebrow">Galería 3D</p><h2>' + M.length + ' modelos reales</h2><p>Cada torre es un modelo de la <a href="https://sebastianraschka.com/llm-architecture-gallery/" target="_blank" rel="noopener">galería de Sebastian Raschka</a>. Más alta, más capas. Más gruesa, más parámetros. Haz clic en una.</p>' +
      '<div class="card"><h4>Familias</h4>' + Object.keys(FAM).map(f => '<button class="famrow" data-fam="' + f + '"><b>' + FAM[f] + '</b><em>' + count(f) + '</em></button>').join('') + '</div></div>';
    return;
  }
  const m = sel, d = m.date, link = (href, text) => '<a href="' + href + '" target="_blank" rel="noopener">' + text + '</a>';
  const row = (k, v) => v ? '<dt>' + k + '</dt><dd>' + esc(v) + '</dd>' : '';
  el.innerHTML = '<div class="gd"><div class="gd-nav"><button class="btn sm" id="gdBack">Vista general</button><span><button class="btn sm" id="gdPrev" title="Modelo anterior">Anterior</button> <button class="btn sm" id="gdNext" title="Modelo siguiente">Siguiente</button></span></div>' +
    '<p class="eyebrow" style="margin-bottom:6px">' + esc(m.org) + (COUNTRY[m.cc] ? ', ' + COUNTRY[m.cc] : '') + '</p><h2>' + esc(m.name) + '</h2>' +
    '<div class="org">Publicado el ' + +d.slice(8, 10) + ' ' + MONTHS[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4) + '</div><div class="who" style="margin-top:10px"><span>Familia: ' + FAM[m.family] + '</span><span>' + esc(m.decoder) + '</span></div>' +
    '<div class="card"><h4>Ficha</h4><dl class="kv">' + row('Escala', m.scale) + row('Contexto', m.context) + row('Vocabulario', m.vocab) + row('KV cache / token', m.kv) + row('Licencia', m.license) + '</dl></div>' +
    '<div class="card"><h4>' + m.layers + ' capas aplicadas</h4>' + mixBar(m) + '<p class="verb"><b>Mezcla de capas:</b> ' + esc(m.layerMix) + '</p><p class="verb"><b>Attention:</b> ' + esc(m.attention) + '</p></div>' +
    '<div class="gd-actions"><a class="btn primary" href="https://sebastianraschka.com/llm-architecture-gallery/models/' + m.slug + '/" target="_blank" rel="noopener">Ficha de Raschka</a></div>' +
    '<div class="gd-links">' + (m.hf ? link('https://huggingface.co/' + esc(m.hf), 'Hugging Face') : '') + (m.report ? link(esc(m.report), 'Informe técnico') : '') + '</div></div>';
  el.scrollTop = 0;
}

function select(m, fromList) {
  sel = m || null; dirty = true; renderDetail();
  [...$('gItems').children].forEach(li => { const on = sel && li.dataset.s === sel.slug; li.classList.toggle('on', !!on); if (on && !fromList) li.scrollIntoView({ block: 'nearest' }); });
  if (sel) {
    if (!sel.tv) { fam = ''; query = ''; $('gSearch').value = ''; syncFam(); applyFilter(); }
    scene.autoRotate = 0; scene.flyTo({ target: [sel.tx, sel.h / 2, sel.tz], dist: 13 + sel.h * 1.55 + sel.side * 2, pitch: 0.36 });
  } else overview();
  history.replaceState(null, '', '#/galeria' + (sel ? '?m=' + sel.slug : ''));
}
function step(d) { const vis = M.filter(m => m.tv); if (!vis.length) return; select(vis[(vis.indexOf(sel) + d + vis.length) % vis.length]); }
const syncFam = () => [...$('gFamily').children].forEach(b => b.classList.toggle('on', b.dataset.f === fam));
const bySlug = s => M.find(m => m.slug === s);

function show() {
  const slug = new URLSearchParams(location.hash.split('?')[1]).get('m');
  if (!scene.ok) { if (bySlug(slug)) { sel = bySlug(slug); renderDetail(); } return; }
  scene.start();
  requestAnimationFrame(() => {
    const first = !entered; entered = true;
    if (first || !sel) applyLayout(layout, true);
    if (slug) { const m = bySlug(slug); if (m && m !== sel) select(m); return; }
    if (first && !sel) {
      scene.flyTo({ target: [0, 2, 0], dist: overviewDist * 2.4, pitch: 1.25, yaw: scene.goal.yaw - 1.1 }, true);
      scene.easeRate = 2.2; overview(false); setTimeout(() => { scene.easeRate = 7; }, 2600);
    }
  });
}

export function mountCity() {
  scene = Scene3D($('galCanvas'), { bg: '#0a0a0a', fog: [55, 230] }); buf = new BoxBuffer();
  $('gFamily').innerHTML = '<button class="on" data-f="">Todos<small>' + M.length + '</small></button>' + Object.keys(FAM).map(f => '<button data-f="' + f + '">' + FAM[f] + '<small>' + count(f) + '</small></button>').join('');
  $('galLegend').innerHTML = Object.values(CLS).map(([c, l]) => '<span><i style="background:' + c + '"></i>' + l + '</span>').join('');
  $('gFamily').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fam = b.dataset.f; syncFam(); applyFilter(); });
  $('gSearch').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); applyFilter(); });
  $('gSearch').addEventListener('keydown', e => {
    if (e.key === 'Enter') { const li = $('gItems').querySelector('li[data-s]'); if (li) select(bySlug(li.dataset.s), true); }
    else if (e.key === 'Escape' && e.target.value) { e.target.value = ''; query = ''; applyFilter(); e.stopPropagation(); }
  });
  $('gItems').addEventListener('click', e => { const li = e.target.closest('li[data-s]'); if (li) select(bySlug(li.dataset.s), true); });
  $('gDetail').addEventListener('click', e => {
    const t = e.target;
    if (t.id === 'gdBack') select(null); else if (t.id === 'gdPrev') step(-1); else if (t.id === 'gdNext') step(1);
    else { const f = t.closest('[data-fam]'); if (f) { fam = f.dataset.fam; syncFam(); applyFilter(); if (layout !== 'family') applyLayout('family'); } }
  });
  renderList(); renderDetail();
  addEventListener('hashchange', show);
  if (!scene.ok) { $('galNoGL').hidden = false; return show(); }
  Object.assign(scene, { maxDist: 320, minDist: 6, minPitch: 0.08, autoRotate: 0.035 });
  const el = document.createElement('div'); el.className = 'lbl name'; el.innerHTML = '<span></span>'; $('galLabels').appendChild(el);
  nameLbl = { p: [0, 0, 0], el, hidden: true }; scene.labels.push(nameLbl);
  scene.onFrame = frame;
  scene.onPick = b => select(b ? b.id : null);
  scene.onHover = (b, x, y) => {
    const m = b ? b.id : null, tip = $('galTip');
    if (m !== hover) { hover = m; dirty = true; scene.canvas.style.cursor = m ? 'pointer' : ''; }
    tip.hidden = !m;
    if (m) { tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.innerHTML = esc(m.name) + '<small>' + esc(m.org) + ', ' + m.layers + ' capas, ' + FAM[m.family].toLowerCase() + '</small>'; }
  };
  scene.canvas.addEventListener('pointerdown', () => { scene.autoRotate = 0; });
  $('gLayout').addEventListener('click', e => { const b = e.target.closest('button'); if (b) applyLayout(b.dataset.l); });
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { step(1); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { step(-1); e.preventDefault(); } else if (e.key === 'Escape') select(null);
  });
  scene.cam.yaw = scene.goal.yaw = 0.7;
  applyLayout('spiral', true);
  show();
}

export function initHero(canvas, onFail) {
  const s = Scene3D(canvas, { bg: '#050506', fog: [60, 200] });
  if (!s.ok) return onFail();
  const b = new BoxBuffer(), lay = layoutSpiral(), names = [], layer = document.createElement('div');
  s.pickables = M.map(m => { const p = lay.pos[m.i], q = m.side * 0.66; return { min: [p[0] - q, 0, p[1] - q], max: [p[0] + q, m.h, p[1] + q], id: m }; });
  const draw = e => {
    b.n = 0; ground(b, lay.radius);
    M.forEach(m => { const p = lay.pos[m.i], v = Math.max(0, Math.min(1, (e * 0.75 - Math.hypot(p[0], p[1]) / lay.radius) * 2.4)); tower(b, m, p[0], p[1], v * v * (3 - 2 * v), 0, false, 0); });
    s.setInstances(b.a, b.n);
  };
  draw(0); Object.assign(s, { autoRotate: 0.09, minPitch: 0.1, maxDist: 260, minDist: 15 });
  s.flyTo({ target: [0, 4, 0], dist: 104, pitch: 0.46, yaw: 0.4 }, true);
  layer.className = 'hero-names'; canvas.after(layer);
  const place = v => { const p = lay.pos[v.m.i], q = s.project([p[0], v.m.h, p[1]]); v.el.style.transform = 'translate(' + q[0].toFixed(1) + 'px,' + q[1].toFixed(1) + 'px) translate(-50%,-140%)'; [v.x, v.y] = q; };
  let t0 = -1, done = false, next = 0;
  s.onFrame = t => {
    if (t0 < 0) t0 = t;
    if (!done) { draw(t - t0); if (t - t0 > 2.4) done = true; }
    s.wave = [2, (t * 8) % (lay.radius + 24) - 6, 2.6, done ? 0.38 : 0];
    if (!done) return;
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!next) next = t + 0.6;
    if (t > next && names.length < 4) {
      next = t + 1 + Math.random() * 0.8;
      for (let k = 0; k < 25; k++) {
        const m = M[Math.floor(Math.random() * M.length)], p = lay.pos[m.i], q = s.project([p[0], m.h, p[1]]);
        if (q[2] <= 0 || q[0] < cw * 0.45 || q[0] > cw - 70 || q[1] < 40 || q[1] > ch * 0.8) continue;
        if (names.some(v => v.m === m || Math.hypot(v.x - q[0], v.y - q[1]) < 130)) continue;
        const el = document.createElement('span'); el.textContent = short(m); layer.appendChild(el);
        const v = { m, el, t0: t }; place(v); names.push(v);
        requestAnimationFrame(() => el.classList.add('on')); break;
      }
    }
    for (let i = names.length - 1; i >= 0; i--) {
      const v = names[i], e = t - v.t0; place(v);
      if (e > 3.4) v.el.classList.remove('on');
      if (e > 4.2) { v.el.remove(); names.splice(i, 1); }
    }
  };
  s.onPick = x => { if (x) location.hash = '#/galeria?m=' + x.id.slug; };
  s.onHover = x => { canvas.style.cursor = x ? 'pointer' : ''; };
  s.start();
}
