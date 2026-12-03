/* Galería 3D: cada modelo de la LLM Architecture Gallery es una torre (altura = capas, grosor = parámetros). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { KINDS, CLS, fmtNum } = TF, rgb = hexRGB;
  const esc = s => String(s).replace(/\s*\u00b7\s*/g, ', ').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FAM = {
    dense: { label: 'Denso', desc: 'Todas las capas y todos los pesos trabajan en cada token.' },
    moe: { label: 'MoE', desc: 'Mixture of Experts: solo una fracción de los pesos se activa por token.' },
    hyb: { label: 'Híbrido', desc: 'Combina attention con linear mixers, recurrentes o convolucionales.' },
    rec: { label: 'Recurrente', desc: 'Sin self-attention: memoria recurrente de tamaño fijo.' }
  };
  const COUNTRY = { US: 'EE. UU.', CN: 'China', FR: 'Francia', RU: 'Rusia', DE: 'Alemania', KR: 'Corea del Sur', CA: 'Canadá', IT: 'Italia', IN: 'India', AT: 'Austria', NG: 'Nigeria', CZ: 'Chequia' };
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const fdate = d => +d.slice(8, 10) + ' ' + MES[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4);
  const BG = rgb('#f3f1ea'), LH = 0.15;
  const KC = {}; Object.keys(KINDS).forEach(k => KC[k] = rgb(KINDS[k].color));
  const C_BASE = rgb('#dcd8c8'), C_SEL = rgb('#141413'), C_CAP = rgb('#3d3d3a'), C_MOE = rgb('#fbfaf6'), C_OFF = rgb('#e2dfd2');

  const M = window.GALLERY;
  M.forEach((m, i) => {
    m.i = i; m.side = Math.max(0.75, 0.9 + 0.42 * Math.log10(m.params / 1e8)); m.h = m.layers * LH + 0.2;
    const placed = {}, seq = []; m.mix.forEach(p => placed[p[0]] = 0);
    for (let j = 0; j < m.layers; j++) { let bk = null, bv = -1e9; m.mix.forEach(p => { const v = p[1] * (j + 1) / m.layers - placed[p[0]]; if (v > bv) { bv = v; bk = p[0]; } }); placed[bk]++; seq.push(bk); }
    m.dom = m.mix.slice().sort((a, b) => b[1] - a[1])[0][0];
    m.seq = seq; m.x = m.z = 0; m.vis = 0; m.tv = 1; m.sq = 1;
    m.hay = (m.name + ' ' + m.org + ' ' + m.tags.join(' ') + ' ' + m.attention + ' ' + m.layerMix + ' ' + m.decoder + ' ' + m.date.slice(0, 4)).toLowerCase();
  });

  // ---------- Disposiciones ----------
  function layoutSpiral() {
    const pos = [], marks = []; let th = 0, r = 7, yr = '';
    M.forEach(m => { pos.push([Math.cos(th) * r, Math.sin(th) * r]); const y = m.date.slice(0, 4); if (y !== yr) { yr = y; marks.push({ p: [Math.cos(th) * (r + 2.6), 0.2, Math.sin(th) * (r + 2.6)], t: y }); } th += 3.7 / r; r = 7 + th * 0.92; });
    return { pos, marks, radius: r + 4 };
  }
  function layoutSize() {
    const ord = M.slice().sort((a, b) => a.params - b.params), cols = 14, sp = 4, pos = [], marks = [], rows = Math.ceil(ord.length / cols); let band = -1;
    const bands = [[0, '< 1B'], [1e9, '1B – 10B'], [1e10, '10B – 100B'], [1e11, '100B – 1T'], [1e12, '≥ 1T']];
    ord.forEach((m, j) => {
      const cx = ((j % cols) - (cols - 1) / 2) * sp, cz = (Math.floor(j / cols) - (rows - 1) / 2) * sp; pos[m.i] = [cx, cz];
      let b = 0; bands.forEach((bd, k) => { if (m.params >= bd[0]) b = k; });
      if (b !== band) { band = b; marks.push({ p: [cx - 1.4, 0.2, cz - 2], t: bands[b][1] }); }
    });
    return { pos, marks, radius: cols * sp / 2 + 6 };
  }
  function layoutFamily() {
    const pos = [], marks = [], sp = 4; let x0 = 0; const groups = ['dense', 'moe', 'hyb', 'rec'].map(f => M.filter(m => m.family === f));
    const widths = groups.map(g => Math.ceil(Math.sqrt(g.length * 0.75)) * sp), total = widths.reduce((a, b) => a + b + 5, -5);
    groups.forEach((g, gi) => {
      const cols = Math.ceil(Math.sqrt(g.length * 0.75)), rows = Math.ceil(g.length / cols), gx = -total / 2 + x0;
      g.forEach((m, j) => { pos[m.i] = [gx + (j % cols + 0.5) * sp, (Math.floor(j / cols) - (rows - 1) / 2) * sp]; });
      marks.push({ p: [gx + widths[gi] / 2, 0.2, -(rows / 2) * sp - 2.4], t: FAM[['dense', 'moe', 'hyb', 'rec'][gi]].label + ' <i>' + g.length + '</i>' });
      x0 += widths[gi] + 5;
    });
    return { pos, marks, radius: total / 2 + 4 };
  }
  const LAYOUTS = { spiral: layoutSpiral, size: layoutSize, family: layoutFamily };

  /** Dibuja una torre. vis: 0..1 (filtrado), dim: 0..1 (apagado), sel: seleccionada */
  function tower(buf, m, x, z, vis, dim, sel) {
    const s = m.side, mixc = (c, k) => k ? [c[0] + (BG[0] - c[0]) * k, c[1] + (BG[1] - c[1]) * k, c[2] + (BG[2] - c[2]) * k] : c;
    buf.add(x, 0.04, z, s * 1.3, 0.08, s * 1.3, sel ? C_SEL : mixc(C_BASE, dim * 0.6));
    if (vis < 0.03) { buf.add(x, 0.12, z, s * 0.9, 0.08, s * 0.9, C_OFF); return; }
    let y = 0.1; const lh = LH * vis, seq = m.seq, n = seq.length;
    // Capas consecutivas del mismo tipo forman un solo tramo: menos cajas y una lectura más limpia
    for (let i = 0; i < n;) { let j = i + 1; while (j < n && seq[j] === seq[i]) j++; const hgt = lh * (j - i); buf.add(x, y + hgt / 2, z, s, hgt, s, mixc(KC[seq[i]], dim)); y += hgt; i = j; }
    // Remate: claro y ancho si usa Mixture of Experts, oscuro y estrecho si es denso
    if (m.moe) buf.add(x, y + 0.06, z, s * 1.14, 0.12, s * 1.14, mixc(C_MOE, dim));
    else buf.add(x, y + 0.05, z, s * 0.8, 0.1, s * 0.8, mixc(C_CAP, dim));
  }

  // ---------- Estado ----------
  let scene = null, buf = null, layout = 'spiral', L = null, sel = null, hover = null, dirty = true, fam = '', query = '', markEls = [], nameLbl = null, overviewDist = 100;

  function applyLayout(name, instant) {
    layout = name; L = LAYOUTS[name]();
    M.forEach(m => { m.tx = L.pos[m.i][0]; m.tz = L.pos[m.i][1]; if (instant) { m.x = m.tx; m.z = m.tz; } });
    markEls.forEach(l => { l.el.remove(); const i = scene.labels.indexOf(l); if (i >= 0) scene.labels.splice(i, 1); });
    markEls = L.marks.map(mk => { const el = document.createElement('div'); el.className = 'lbl plain mark'; el.innerHTML = '<span>' + mk.t + '</span>'; $('galLabels').appendChild(el); const l = { p: mk.p, el }; scene.labels.push(l); return l; });
    const cv = scene.canvas, asp = Math.max(0.5, cv.clientWidth / Math.max(1, cv.clientHeight)), t = Math.tan(scene.fov / 2);
    overviewDist = Math.max(L.radius / (t * asp), L.radius * 0.75 / t) * (name === 'spiral' ? 1.02 : name === 'family' ? 1.12 : 0.84);
    if (name !== 'spiral') { scene.autoRotate = 0; scene.goal.yaw = 0.3; }
    [...$('gLayout').children].forEach(b => b.classList.toggle('on', b.dataset.l === name));
    dirty = true; if (!sel) overview(instant);
  }
  function overview(instant) { scene.flyTo({ target: [0, 2, 0], dist: overviewDist, pitch: 0.6, yaw: scene.goal.yaw }, instant); }
  function matches(m) { return (!fam || m.family === fam) && (!query || query.split(/\s+/).every(q => m.hay.indexOf(q) >= 0)); }
  function applyFilter() {
    let n = 0; M.forEach(m => { m.tv = matches(m) ? 1 : 0; n += m.tv; });
    $('gCount').textContent = n === M.length ? M.length : n + ' de ' + M.length; dirty = true; renderList();
  }

  function frame(t, dt) {
    const k = 1 - Math.exp(-dt * 5); let moving = false;
    for (const m of M) {
      const tq = sel && sel !== m ? 0.2 : 1, dx = m.tx - m.x, dz = m.tz - m.z, dv = m.tv - m.vis, dq = tq - m.sq;
      if (Math.abs(dx) + Math.abs(dz) + Math.abs(dv) + Math.abs(dq) > 0.002) { m.x += dx * k; m.z += dz * k; m.vis += dv * k; m.sq += dq * k; moving = true; } else { m.x = m.tx; m.z = m.tz; m.vis = m.tv; m.sq = tq; }
    }
    scene.wave = [2, (t * 9) % (L.radius + 26) - 6, 2.6, sel ? 0 : 0.3];
    if (moving) dirty = true;
    if (dirty) {
      buf.reset(); const pk = [];
      for (const m of M) {
        const isSel = sel === m, dim = sel && !isSel ? 0.55 : (hover && hover !== m && !sel ? 0.12 : 0);
        tower(buf, m, m.x, m.z, m.vis * m.sq, dim, isSel || hover === m);
        if (m.vis > 0.5) { const s = m.side * 0.66; pk.push({ min: [m.x - s, 0, m.z - s], max: [m.x + s, m.h * m.sq + 0.3, m.z + s], id: m }); }
      }
      scene.setInstances(buf.a, buf.n); scene.pickables = pk; dirty = false;
      const f = sel || hover; if (f) { nameLbl.p = [f.x, f.h * f.sq + 0.5, f.z]; nameLbl.el.firstChild.textContent = f.name; } nameLbl.hidden = !f;
      if (sel && moving) scene.goal.target = [sel.x, sel.h / 2, sel.z];
    }
  }

  // ---------- Lista y detalle ----------
  function renderList() {
    let h = '', yr = '';
    M.slice().reverse().forEach(m => {
      if (!m.tv) return; const y = m.date.slice(0, 4);
      if (y !== yr) { yr = y; h += '<li class="yr">' + y + '</li>'; }
      h += '<li data-s="' + m.slug + '"' + (sel === m ? ' class="on"' : '') + ' title="' + FAM[m.family].label + ', sobre todo ' + KINDS[m.dom].label.toLowerCase() + '"><i style="background:' + KINDS[m.dom].color + '"></i><span>' + esc(m.name.replace(/\s*\([^)]*\)$/, '')) + '</span><small>' + fmtNum(m.params) + '</small></li>';
    });
    $('gItems').innerHTML = h || '<li class="yr">Ningún modelo coincide con el filtro.</li>';
  }
  function mixBar(m) {
    const runs = []; m.mix.forEach(p => runs.push(p));
    return '<div class="mixbar">' + runs.map(p => '<i style="flex:' + p[1] + ';background:' + KINDS[p[0]].color + '" title="' + p[1] + ' × ' + KINDS[p[0]].label + '"></i>').join('') + '</div><div class="mixl">' + runs.map(p => '<span><i style="background:' + KINDS[p[0]].color + '"></i>' + p[1] + ' × ' + KINDS[p[0]].short + '</span>').join('') + '</div>';
  }
  function renderDetail() {
    const el = $('gDetail');
    if (!sel) {
      const orgs = new Set(M.map(m => m.org)).size, tags = {}; M.forEach(m => m.tags.forEach(t => tags[t] = (tags[t] || 0) + 1));
      const top = Object.keys(tags).sort((a, b) => tags[b] - tags[a]).slice(0, 9), big = M.slice().sort((a, b) => b.params - a.params)[0], deep = M.slice().sort((a, b) => b.layers - a.layers)[0];
      const mx = tags[top[0]], short = x => esc(x.name.replace(/\s*\([^)]*\)$/, ''));
      el.innerHTML = '<div class="gd-empty"><p class="eyebrow">Galería 3D</p><h2>Una ciudad de arquitecturas</h2><p>Cada torre es un modelo real de la <a href="https://sebastianraschka.com/llm-architecture-gallery/" target="_blank" rel="noopener">LLM Architecture Gallery</a> de Sebastian Raschka. Haz clic en una para ver su ficha.</p>' +
        '<div class="kpis"><div class="kpi"><span>Modelos</span><b>' + M.length + '</b><small>de ' + M[0].date.slice(0, 4) + ' a ' + M[M.length - 1].date.slice(0, 4) + '</small></div><div class="kpi"><span>Organizaciones</span><b>' + orgs + '</b><small>de ' + new Set(M.map(m => m.cc)).size + ' países</small></div><div class="kpi"><span>El más grande</span><b>' + fmtNum(big.params) + '</b><small>' + short(big) + '</small></div><div class="kpi"><span>El más profundo</span><b>' + deep.layers + ' capas</b><small>' + short(deep) + '</small></div></div>' +
        '<div class="card"><h4>Cómo leer una torre</h4><dl class="kv read"><dt>Altura</dt><dd>número de capas</dd><dt>Grosor</dt><dd>parámetros totales (escala logarítmica)</dd><dt>Color</dt><dd>tipo de cada capa (leyenda bajo la ciudad)</dd><dt>Remate</dt><dd>claro y ancho si usa Mixture of Experts, oscuro y estrecho si es denso</dd></dl></div>' +
        '<div class="card"><h4>Familias</h4>' + Object.keys(FAM).map(f => '<button class="famrow" data-fam="' + f + '"><b>' + FAM[f].label + '</b><span>' + FAM[f].desc + '</span><em>' + M.filter(m => m.family === f).length + '</em></button>').join('') + '</div>' +
        '<div class="card"><h4>Técnicas más repetidas</h4><p class="cap">Número de modelos que usan cada una.</p>' + top.map(t => '<div class="rk n" title="' + esc(Concepts.GLOSS[t] || '') + '"><span class="l">' + esc(t) + '</span><span class="t"><i style="width:' + (tags[t] / mx * 100).toFixed(1) + '%;background:var(--clay)"></i></span><span class="v">' + tags[t] + '</span></div>').join('') + '</div></div>';
      return;
    }
    const m = sel, F = FAM[m.family], url = 'https://sebastianraschka.com/llm-architecture-gallery/models/' + m.slug + '/';
    const row = (k, v) => v ? '<dt>' + k + '</dt><dd>' + esc(v) + '</dd>' : '';
    el.innerHTML = '<div class="gd"><div class="gd-nav"><button class="btn sm" id="gdBack">← Vista general</button><span><button class="btn sm" id="gdPrev" title="Modelo anterior">‹</button> <button class="btn sm" id="gdNext" title="Modelo siguiente">›</button></span></div>' +
      '<p class="eyebrow" style="margin-bottom:6px">' + esc(m.org) + (COUNTRY[m.cc] ? ', ' + COUNTRY[m.cc] : '') + '</p><h2>' + esc(m.name) + '</h2>' +
      '<div class="org">Publicado el ' + fdate(m.date) + '</div><div class="who" style="margin-top:10px"><span>Familia: ' + F.label + '</span><span>' + esc(m.decoder) + '</span></div>' +
      '<div class="card"><h4>Ficha</h4><dl class="kv ficha">' + row('Escala', m.scale) + row('Contexto', m.context) + row('Vocabulario', m.vocab) + row('KV cache / token', m.kv) + row('Licencia', m.license) + '</dl></div>' +
      '<div class="card"><h4>' + m.layers + ' capas aplicadas</h4>' + mixBar(m) + '<p class="verb"><b>Mezcla de capas:</b> ' + esc(m.layerMix) + '</p><p class="verb"><b>Attention:</b> ' + esc(m.attention) + '</p></div>' +
      (m.note ? '<div class="card"><h4>Detalle clave</h4><p class="quote" lang="en">' + esc(m.note) + '</p><p class="fine">Nota de la galería de Sebastian Raschka (en inglés).</p></div>' : '') +
      '<div class="card"><h4>Técnicas</h4><div class="tags">' + m.tags.map(t => '<button class="tag" data-t="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div><p class="tagx" id="tagX">Pulsa una etiqueta para ver qué significa.</p></div>' +
      '<div class="gd-actions"><button class="btn primary" id="gdRemix">Remezclar en el constructor →</button></div>' +
      '<div class="gd-links"><a href="' + url + '" target="_blank" rel="noopener">Ficha original ↗</a>' + (m.hf ? '<a href="https://huggingface.co/' + esc(m.hf) + '" target="_blank" rel="noopener">Hugging Face ↗</a>' : '') + (m.report ? '<a href="' + esc(m.report) + '" target="_blank" rel="noopener">Informe técnico ↗</a>' : '') + '</div></div>';
    el.scrollTop = 0;
  }

  function select(m, fromList) {
    sel = m || null; dirty = true; renderDetail();
    [...$('gItems').children].forEach(li => { const on = sel && li.dataset.s === sel.slug; li.classList.toggle('on', !!on); if (on && !fromList) li.scrollIntoView({ block: 'nearest' }); });
    if (sel) { if (!sel.tv) { fam = ''; query = ''; $('gSearch').value = ''; syncFam(); applyFilter(); } scene.autoRotate = 0; scene.flyTo({ target: [sel.tx, sel.h / 2, sel.tz], dist: 13 + sel.h * 1.55 + sel.side * 2, pitch: 0.36 }); }
    else overview();
    if (App.current === 'galeria') history.replaceState(null, '', '#/galeria' + (sel ? '?m=' + sel.slug : ''));
  }
  function step(d) { const vis = M.filter(m => m.tv); if (!vis.length) return; const i = vis.indexOf(sel); select(vis[(i + d + vis.length) % vis.length]); }
  function syncFam() { [...$('gFamily').children].forEach(b => b.classList.toggle('on', (b.dataset.f || '') === fam)); }

  function init() {
    scene = Scene3D($('galCanvas'), { bg: '#f3f1ea', fog: [70, 260] }); buf = new BoxBuffer(12000);
    $('gFamily').innerHTML = '<button class="on" data-f="">Todos</button>' + Object.keys(FAM).map(f => '<button data-f="' + f + '">' + FAM[f].label + '</button>').join('');
    $('galLegend').innerHTML = Object.keys(CLS).map(k => '<span><i style="background:' + CLS[k].color + '"></i>' + CLS[k].label + '</span>').join('');
    $('gFamily').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fam = b.dataset.f || ''; syncFam(); applyFilter(); });
    $('gSearch').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); applyFilter(); });
    $('gItems').addEventListener('click', e => { const li = e.target.closest('li[data-s]'); if (li) select(M.find(m => m.slug === li.dataset.s), true); });
    $('gDetail').addEventListener('click', e => {
      const t = e.target;
      if (t.id === 'gdBack') select(null); else if (t.id === 'gdPrev') step(-1); else if (t.id === 'gdNext') step(1);
      else if (t.id === 'gdRemix') { Builder.remix(sel); location.hash = '#/crear'; App.toast('Reconstrucción aproximada de ' + sel.name); }
      else if (t.classList.contains('tag')) { [...t.parentNode.children].forEach(x => x.classList.toggle('on', x === t)); $('tagX').innerHTML = '<b>' + esc(t.dataset.t) + ':</b> ' + esc(Concepts.GLOSS[t.dataset.t] || 'Técnica específica de este modelo; consulta la ficha original.'); }
      else { const f = t.closest('[data-fam]'); if (f) { fam = f.dataset.fam; syncFam(); applyFilter(); if (layout !== 'family') applyLayout('family'); } }
    });
    renderList(); renderDetail();
    if (!scene.ok) { $('galNoGL').hidden = false; return; }
    scene.maxDist = 320; scene.minDist = 6; scene.minPitch = 0.08; scene.autoRotate = 0.035;
    const el = document.createElement('div'); el.className = 'lbl name'; el.innerHTML = '<span></span>'; $('galLabels').appendChild(el); nameLbl = { p: [0, 0, 0], el, hidden: true }; scene.labels.push(nameLbl);
    scene.onFrame = frame;
    scene.onPick = b => select(b ? b.id : null);
    scene.onHover = (b, x, y) => {
      const m = b ? b.id : null, tip = $('galTip');
      if (m !== hover) { hover = m; dirty = true; scene.canvas.style.cursor = m ? 'pointer' : ''; }
      if (m) { tip.hidden = false; tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.innerHTML = esc(m.name) + '<small>' + esc(m.org) + ', ' + m.layers + ' capas, ' + FAM[m.family].label.toLowerCase() + '</small>'; } else tip.hidden = true;
    };
    scene.canvas.addEventListener('pointerdown', () => { scene.autoRotate = 0; });
    $('gLayout').addEventListener('click', e => { const b = e.target.closest('button'); if (b) applyLayout(b.dataset.l); });
    document.addEventListener('keydown', e => {
      if (App.current !== 'galeria' || e.target.tagName === 'INPUT' || !$('modal').hidden) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { step(1); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { step(-1); e.preventDefault(); } else if (e.key === 'Escape') select(null);
    });
    scene.cam.yaw = scene.goal.yaw = 0.7;
    applyLayout('spiral', true);
  }

  // ---------- Escena de portada ----------
  let hero = null;
  function initHero(canvas) {
    const s = Scene3D(canvas, { bg: '#f3f1ea', fog: [60, 200] }); if (!s.ok) { canvas.parentNode.style.display = 'none'; return; }
    const b = new BoxBuffer(12000), lay = layoutSpiral(), pk = [];
    M.forEach(m => { const p = lay.pos[m.i]; const q = m.side * 0.66; pk.push({ min: [p[0] - q, 0, p[1] - q], max: [p[0] + q, m.h, p[1] + q], id: m }); });
    // La ciudad crece desde el centro hacia fuera al cargar
    let t0 = -1, done = false;
    const draw = e => { b.reset(); M.forEach(m => { const p = lay.pos[m.i], v = Math.max(0, Math.min(1, (e * 0.75 - Math.hypot(p[0], p[1]) / lay.radius) * 2.4)); tower(b, m, p[0], p[1], v * v * (3 - 2 * v), 0, false); }); s.setInstances(b.a, b.n); };
    draw(0); s.pickables = pk; s.autoRotate = 0.09; s.minPitch = 0.1; s.maxDist = 260; s.minDist = 15;
    s.flyTo({ target: [0, 4, 0], dist: 104, pitch: 0.46, yaw: 0.4 }, true);
    s.onFrame = t => { if (t0 < 0) t0 = t; if (!done) { const e = t - t0; draw(e); if (e > 2.4) done = true; } s.wave = [2, (t * 8) % (lay.radius + 24) - 6, 2.6, done ? 0.38 : 0]; };
    s.onPick = x => { if (x) location.hash = '#/galeria?m=' + x.id.slug; };
    s.onHover = x => { canvas.style.cursor = x ? 'pointer' : ''; };
    hero = s;
  }

  window.Gallery = {
    FAM, init, initHero,
    show(q) { if (!scene.ok) { if (q && q.m) { const m = M.find(x => x.slug === q.m); if (m) { sel = m; renderDetail(); } } return; } scene.start(); if (q && q.m) { const m = M.find(x => x.slug === q.m); if (m && m !== sel) select(m); } else if (!sel) requestAnimationFrame(() => applyLayout(layout, true)); },
    hide() { if (scene) scene.stop(); },
    showHero() { if (hero) hero.start(); }, hideHero() { if (hero) hero.stop(); }
  };
})();
