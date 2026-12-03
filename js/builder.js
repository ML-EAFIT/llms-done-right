/* Constructor: panel de piezas, panel de tamaño/capacidades y escena 3D del modelo. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { KINDS, CLS, DEFAULTS, PRESETS, fmtNum, fmtBytes, fmtInt, fmtTok } = TF;
  const rgb = hexRGB;
  // El color se reserva para el tipo de capa; el resto de piezas usa tonos piedra neutros.
  const COL = { emb: '#788c5d', pos: '#a9b88f', norm: '#9a97c9', ffn: '#d4a27f', ffnHid: '#b07f4f', ffn2: '#e6c9a8', head: '#5e5d59', flow: '#cfccbf', ink: '#d97757', ink2: '#3d3d3a', q: '#e0683a', q2: '#ec9a7c', kv: '#f2bfa8', mla2: '#f0a3c2', tok: '#cfcbbc', exOff: '#eadfce', exOn: '#b9732f', exSh: '#7a5a3a' };
  const PCOL = { emb: COL.emb, pos: COL.pos, attn: COL.q, ffn: COL.ffn, norm: COL.norm, head: COL.head };
  const GCOL = [['#f1c9b8', 0], [COL.emb, 1], [COL.q, 1], ['#e9a100', 0], [COL.norm, 0], [COL.ffn, 0], ['#3d3d3a', 1], ['#8f8c80', 1]];
  // Qué hace cada opción, en una frase
  const DESC = {
    pos: { abs: 'Un vector aprendido por cada posición. Sencillo, pero el modelo no puede pasar del contexto con el que se entrenó.', sin: 'Ondas fijas de distintas frecuencias. No cuesta parámetros.', rope: 'Gira queries y keys según su posición, así la attention ve distancias relativas. Es el estándar actual.', nope: 'Sin señal de posición: el orden se deduce de la causal mask.' },
    attn: { mha: 'Cada head guarda sus propias keys y values. Máxima calidad y la cache más grande.', gqa: 'Varias heads comparten las mismas keys y values. La cache se reduce sin perder casi calidad.', mla: 'Keys y values se comprimen en un vector latente pequeño. La cache más ligera de las tres.' },
    pattern: { global: 'Cada token puede mirar a todos los anteriores. Lo más potente y lo más caro con contextos largos.', sw: 'La mayoría de las capas solo miran los tokens cercanos y, cada cierto número, una capa mira todo.', sparse: 'Un indexador elige los pocos tokens relevantes y la attention solo mira esos.', linear: 'Se alternan linear mixers baratos, sin cache, con alguna capa de attention real.', mamba: 'Se alternan capas Mamba, con memoria de tamaño fijo, con alguna capa de attention real.' },
    norm: { 'ln-post': 'Normaliza después de sumar, como el Transformer original de 2017. Cuesta entrenarlo con muchas capas.', 'ln-pre': 'Normaliza antes de cada subcapa. Entrena estable; así es GPT-2.', 'rms-pre': 'Una versión más simple y rápida de LayerNorm, antes de cada subcapa. La opción habitual hoy.', 'rms-sand': 'Normaliza antes y después de cada subcapa. Pensado para modelos muy profundos.' },
    ffn: { gelu: 'Dos capas con una activación suave en medio. El clásico.', swiglu: 'Añade una compuerta que decide qué deja pasar. Rinde mejor con los mismos parámetros.', moe: 'Muchos feed-forwards expertos y un router que elige unos pocos por token. Mucho conocimiento con poco cómputo.' },
    precision: { fp32: '32 bits por peso. Precisión completa, la que se usa al entrenar.', bf16: '16 bits por peso. La mitad de memoria sin pérdida apreciable.', q8: '8 bits por peso. Un cuarto de memoria con la calidad casi intacta.', q4: '4 bits por peso. Cabe en equipos modestos a cambio de algo de calidad.' }
  };
  // Qué es cada pieza del modelo 3D (aparece al pasar el ratón)
  const TIP = {
    tokens: ['Tokens', 'El texto troceado en piezas numeradas. Es lo único que el modelo lee.'], embed: ['Tabla de embeddings', 'Cambia cada token por un vector de números que representa su significado.'],
    pos: ['Positional encoding', 'Le dice al modelo en qué lugar de la frase está cada token.'], fnorm: ['Normalización final', 'Deja el vector en una escala estable antes de la salida.'],
    head: ['Capa de salida', 'Convierte el vector final en una puntuación para cada token del vocabulario.'], probs: ['Probabilidades', 'De estas barras se sortea el siguiente token.'],
    aIn: ['Residual stream', 'La autopista por la que viaja el vector de cada token de un bloque al siguiente.'], aOut: ['Residual stream', 'El vector sale del bloque con lo que han aportado la attention y el feed-forward.'],
    aKV: ['Keys y values', 'Lo que cada token ofrece a los demás. Se guarda en la KV cache para no recalcularlo.'], aAttn: ['Attention heads', 'Cada head busca un tipo distinto de relación entre este token y los anteriores.'],
    aFFN: ['Feed-forward', 'Tras mirar a los demás, cada token se transforma por su cuenta. Aquí está la mayoría de los parámetros.'], aAdd: ['Suma residual', 'El resultado de la subcapa se suma a lo que ya había, sin sustituirlo.'], aNorm: ['Normalización', 'Reescala el vector para que los números no crezcan sin control.']
  };
  const PREC = { fp32: 'FP32', bf16: 'BF16', q8: '8 bits', q4: '4 bits' };
  const NORM = { 'ln-post': 'LayerNorm post', 'ln-pre': 'LayerNorm pre', 'rms-pre': 'RMSNorm pre', 'rms-sand': 'RMSNorm sándwich' };
  const GMETA = [
    { title: 'Entrada', help: 'Cuántas piezas de texto conoce el modelo y cuántas puede leer a la vez.', sum: c => fmtTok(c.vocab) + ' tokens' },
    { title: 'Embeddings', help: 'El ancho del vector que representa a cada token y cómo se anota el orden.', sum: c => fmtInt(c.d) + ', ' + { abs: 'absoluta', sin: 'sinusoidal', rope: 'RoPE', nope: 'NoPE' }[c.pos] },
    { title: 'Attention', help: 'Cómo mira cada token a los anteriores. GQA y MLA comparten o comprimen keys y values para ahorrar cache.', sum: c => c.heads + ' heads ' + c.attn.toUpperCase() },
    { title: 'Patrón', help: 'Qué parte del contexto ve cada capa. Alternar capas baratas con capas globales abarata los contextos largos.', sum: c => ({ global: 'Global', sw: 'Ventana ' + c.ratio + ':1', sparse: 'Sparse', linear: 'Lineal ' + c.ratio + ':1', mamba: 'Mamba ' + c.ratio + ':1' }[c.pattern]) },
    { title: 'Normalización', help: 'Mantiene los números estables al atravesar muchas capas.', sum: c => NORM[c.norm] },
    { title: 'Feed-forward', help: 'Aquí vive la mayoría de los parámetros. MoE almacena muchos expertos y usa solo unos pocos por token.', sum: c => c.ffn === 'moe' ? 'MoE ' + c.experts + ', top-' + Math.min(c.topk, c.experts) : (c.ffn === 'swiglu' ? 'SwiGLU' : 'GELU') + ' × ' + String(+c.ffnMult.toFixed(2)).replace('.', ',') },
    { title: 'Profundidad', help: 'Cuántas veces se repite el bloque. Más capas, más pasos de razonamiento.', sum: c => c.layers + (c.layers === 1 ? ' capa' : ' capas') + (c.loops > 1 ? ' × ' + c.loops : '') },
    { title: 'Precisión', help: 'Con cuántos bits se guarda cada peso: menos bits, menos memoria y algo menos de calidad.', sum: c => PREC[c.precision] }
  ];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pow2 = (a, b) => { const o = []; for (let v = a; v <= b; v *= 2) o.push(v); return o; };

  let cfg = Object.assign({}, DEFAULTS), R = null, presetId = 'gpt2', remixName = '';
  let flow = null, scene = null, buf = null, parts = {}, labelEls = [], bounds = null, viewMode = 'all', tourIdx = -1, expertBoxes = null, lastShuffle = 0;

  // ---------------- Definición de las piezas ----------------
  const GROUPS = [
    { concept: 'tokens', ctl: [
      { k: 'vocab', label: 'Vocabulario', steps: [65, 256, 1024, 4096, 8192, 16384, 32768, 50257, 65536, 100352, 128256, 151936, 200064, 262144], fmt: v => fmtTok(v) + ' tokens' },
      { k: 'ctx', label: 'Contexto', steps: pow2(128, 1048576), fmt: v => fmtTok(v) + ' tokens' }] },
    { concept: 'embed', ctl: [
      { k: 'd', label: 'Ancho del modelo (d_model)', steps: [64, 128, 256, 384, 512, 768, 1024, 1280, 1600, 2048, 2560, 3072, 4096, 5120, 6144, 7168, 8192], fmt: v => fmtInt(v) },
      { k: 'pos', label: 'Positional encoding', concept: 'pos', seg: [['abs', 'Absoluta'], ['sin', 'Sinusoidal'], ['rope', 'RoPE'], ['nope', 'NoPE']] },
      { k: 'tie', tog: 'Weight tying (embeddings de entrada y salida compartidos)' }] },
    { concept: 'heads', ctl: [
      { k: 'attn', label: 'Tipo de heads', seg: [['mha', 'MHA'], ['gqa', 'GQA'], ['mla', 'MLA']] },
      { k: 'heads', label: 'Query heads', steps: [1, 2, 3, 4, 6, 8, 12, 16, 20, 24, 25, 32, 40, 48, 64, 96, 128], fmt: v => v + ' × ' + (R ? R.hd : '') + ' dim' },
      { k: 'kvHeads', label: 'KV heads', steps: [1], dyn: true, show: c => c.attn === 'gqa', fmt: v => v + (v === 1 ? ' (MQA)' : '') },
      { k: 'qknorm', tog: 'QK-Norm (normalizar queries y keys)' }] },
    { concept: 'pattern', ctl: [
      { k: 'pattern', label: '¿A qué mira cada capa?', seg: [['global', 'Global'], ['sw', 'Sliding window'], ['sparse', 'Sparse'], ['linear', 'Híbrido lineal'], ['mamba', 'Híbrido Mamba']] },
      { k: 'ratio', label: 'Proporción', steps: [1, 2, 3, 4, 5, 6, 7, 8], show: c => c.pattern === 'sw' || c.pattern === 'linear' || c.pattern === 'mamba', fmt: (v, c) => v + ' ' + ({ sw: 'ventana', linear: 'lineales', mamba: 'Mamba' }[c.pattern]) + ' : 1 global' },
      { k: 'window', label: 'Tamaño de la ventana', steps: [128, 256, 512, 1024, 2048, 4096], show: c => c.pattern === 'sw', fmt: v => fmtInt(v) + ' tokens' }] },
    { concept: 'norm', ctl: [
      { k: 'norm', label: 'Tipo y colocación', seg: [['ln-post', 'LayerNorm post'], ['ln-pre', 'LayerNorm pre'], ['rms-pre', 'RMSNorm pre'], ['rms-sand', 'RMSNorm sándwich']] }] },
    { concept: 'ffn', ctl: [
      { k: 'ffn', label: 'Tipo', concept: 'moe', seg: [['gelu', 'GELU'], ['swiglu', 'SwiGLU'], ['moe', 'MoE (expertos)']] },
      { k: 'ffnMult', label: 'Ancho oculto', steps: [0.25, 0.5, 1, 2, 2.667, 3, 3.5, 4, 6, 8], fmt: v => '× ' + String(+v.toFixed(3)).replace('.', ',') + ' → ' + fmtInt(R ? R.H : 0) },
      { k: 'experts', label: 'Expertos', steps: [4, 8, 16, 32, 64, 128, 256, 384, 512, 896], show: c => c.ffn === 'moe', fmt: v => v },
      { k: 'topk', label: 'Expertos activos por token', steps: [1, 2, 4, 6, 8, 10, 12, 16, 22], show: c => c.ffn === 'moe', fmt: v => 'top-' + v },
      { k: 'shared', label: 'Expertos compartidos (siempre activos)', steps: [0, 1, 2], show: c => c.ffn === 'moe', fmt: v => v }] },
    { concept: 'residual', ctl: [
      { k: 'layers', label: 'Capas (bloques apilados)', steps: Array.from({ length: 128 }, (_, i) => i + 1), fmt: v => v },
      { k: 'loops', label: 'Pasadas por la pila (bucle)', steps: [1, 2, 3, 4], fmt: v => v === 1 ? '1 (normal)' : v + ' pasadas' }] },
    { concept: 'quant', ctl: [
      { k: 'precision', label: 'Precisión de los pesos', seg: [['fp32', 'FP32'], ['bf16', 'BF16'], ['q8', '8 bits'], ['q4', '4 bits']] }] }
  ];
  const ctlEls = [];
  function nearest(steps, v) { let b = 0, bd = Infinity; steps.forEach((s, i) => { const d = Math.abs(Math.log((s + 1e-9) / (v + 1e-9))); if (s === v) { b = i; bd = -1; } else if (d < bd) { b = i; bd = d; } }); return b; }
  const divisors = n => { const o = []; for (let i = 1; i <= n; i++) if (n % i === 0) o.push(i); return o; };

  let openGrp = 2; const grpEls = [], grpMounts = [];
  function buildPieces() {
    const root = $('pieces');
    root.innerHTML = '<div class="pieces-h"><h2>Piezas</h2><p class="muted">Cambia una pieza y el modelo se recalcula al instante.</p></div>' +
      '<label class="field">Punto de partida<select id="presetSel"><option value="">Diseño propio</option>' + PRESETS.map(p => '<option value="' + p.id + '">' + esc(p.name) + ' (' + esc(p.sub) + ')</option>').join('') + '</select></label>';
    GROUPS.forEach((G, gi) => {
      const meta = GMETA[gi], g = document.createElement('div'); g.className = 'grp';
      g.innerHTML = '<button class="grp-h" data-g="' + gi + '"><span class="grp-n" style="background:' + GCOL[gi][0] + ';color:' + (GCOL[gi][1] ? '#fff' : '#141413') + '">' + (gi + 1) + '</span><span class="grp-t">' + meta.title + '</span><span class="grp-s"></span><span class="grp-c"></span></button>';
      const b = document.createElement('div'); b.className = 'grp-b'; g.appendChild(b);
      b.innerHTML = '<canvas class="grp-cv" title="Pulsa para ver la explicación completa"></canvas><p class="grp-help">' + meta.help + ' <button class="q" data-g="' + gi + '">Explicación completa</button></p>';
      grpMounts.push(Concepts.mount(b.firstChild, G.concept));
      G.ctl.forEach(c => {
        let el;
        if (c.tog) {
          el = document.createElement('label'); el.className = 'tog'; el.innerHTML = '<span>' + c.tog + '</span><input type="checkbox">';
          const inp = el.querySelector('input'); inp.addEventListener('change', () => change(c.k, inp.checked)); c.sync = () => { inp.checked = !!cfg[c.k]; };
        } else if (c.seg) {
          el = document.createElement('div'); el.className = 'ctl';
          el.innerHTML = '<div class="ctl-h"><span>' + c.label + '</span>' + (c.concept ? '<button class="q" data-c="' + c.concept + '">¿Qué es?</button>' : '') + '</div><div class="seg full">' + c.seg.map(o => '<button data-v="' + o[0] + '">' + o[1] + '</button>').join('') + '</div><p class="opt-d"></p>';
          const bs = [...el.querySelectorAll('.seg button')]; bs.forEach(bn => bn.addEventListener('click', () => change(c.k, bn.dataset.v)));
          const od = el.querySelector('.opt-d'); c.sync = () => { bs.forEach(bn => bn.classList.toggle('on', bn.dataset.v === cfg[c.k])); od.textContent = (DESC[c.k] || {})[cfg[c.k]] || ''; };
        } else {
          el = document.createElement('div'); el.className = 'ctl';
          el.innerHTML = '<div class="ctl-h"><span>' + c.label + '</span><b></b></div><input type="range" min="0" step="1" aria-label="' + c.label + '">';
          const inp = el.querySelector('input'), out = el.querySelector('b');
          inp.addEventListener('input', () => change(c.k, c.steps[+inp.value]));
          c.sync = () => {
            if (c.dyn) c.steps = divisors(cfg.heads);
            inp.max = c.steps.length - 1; inp.value = nearest(c.steps, cfg[c.k]); out.textContent = c.fmt(cfg[c.k], cfg);
          };
        }
        c.el = el; b.appendChild(el); ctlEls.push(c);
      });
      root.appendChild(g); grpEls.push(g);
    });
    syncGroups();
    root.addEventListener('click', e => {
      const cv = e.target.closest('.grp-cv'), q = e.target.closest('.q');
      if (cv) { App.openConcept(grpMounts[grpEls.indexOf(cv.closest('.grp'))].id); return; }
      if (q) { e.preventDefault(); App.openConcept(q.dataset.g ? grpMounts[+q.dataset.g].id : q.dataset.c); return; }
      const hd = e.target.closest('.grp-h'); if (hd) { const gi = +hd.dataset.g; openGrp = openGrp === gi ? -1 : gi; syncGroups(); }
    });
    $('presetSel').addEventListener('change', e => { const p = PRESETS.find(x => x.id === e.target.value); if (p) load(p.cfg, p.id); });
  }
  function syncGroups() { grpEls.forEach((g, i) => { g.classList.toggle('open', i === openGrp); g.firstChild.setAttribute('aria-expanded', i === openGrp); }); }

  function change(k, v) {
    cfg[k] = v; presetId = ''; remixName = '';
    if (k === 'heads' || k === 'd') cfg.headDim = 0;
    if (k === 'heads' || k === 'attn') {
      if (cfg.attn !== 'gqa') cfg.kvHeads = cfg.heads;
      else { const dv = divisors(cfg.heads); let want = k === 'attn' ? Math.max(1, cfg.heads / 4) : cfg.kvHeads; cfg.kvHeads = dv.filter(x => x <= want).pop() || 1; }
    }
    if (k === 'ffn') { if (v === 'moe' && cfg.ffnMult > 1) cfg.ffnMult = 1; if (v !== 'moe' && cfg.ffnMult < 2) cfg.ffnMult = v === 'gelu' ? 4 : 3.5; }
    if (k === 'topk' && cfg.topk > cfg.experts) cfg.experts = cfg.topk * 2;
    update(true);
  }
  function load(partial, id, name) {
    cfg = Object.assign({}, DEFAULTS, partial); presetId = id || ''; remixName = name || '';
    if (scene) scene.userMoved = false;
    viewMode = 'all'; syncViewSeg(); endTour(); update(true, true);
  }

  // ---------------- Actualización general ----------------
  let hashTimer = 0;
  function update(writeHash, refit) {
    R = TF.compute(cfg);
    ctlEls.forEach(c => { c.sync(); if (c.show) c.el.hidden = !c.show(cfg); });
    grpEls.forEach((g, i) => { g.querySelector('.grp-s').textContent = GMETA[i].sum(cfg, R); });
    grpMounts[5].id = cfg.ffn === 'moe' ? 'moe' : 'ffn';
    const ps = $('presetSel'); ps.options[0].textContent = remixName ? 'Remezcla de ' + remixName : 'Diseño propio'; ps.value = presetId;
    renderStats();
    rebuild(refit);
    if (writeHash) { clearTimeout(hashTimer); hashTimer = setTimeout(() => { if (App.current === 'crear') history.replaceState(null, '', '#/crear?c=' + encode()); }, 250); }
  }
  function encode() { const d = {}; Object.keys(DEFAULTS).forEach(k => { if (cfg[k] !== DEFAULTS[k]) d[k] = cfg[k]; }); return btoa(JSON.stringify(d)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function decode(s) {
    try {
      const o = JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/'))), c = {};
      Object.keys(DEFAULTS).forEach(k => { if (k in o && typeof o[k] === typeof DEFAULTS[k]) c[k] = o[k]; });
      ['vocab', 'd', 'layers', 'heads', 'kvHeads', 'ctx', 'experts', 'topk', 'window', 'ratio', 'loops'].forEach(k => { if (k in c) c[k] = Math.max(1, Math.min(k === 'layers' ? 128 : k === 'loops' ? 4 : k === 'ctx' ? 1048576 : k === 'vocab' ? 1e6 : k === 'd' ? 16384 : 4096, Math.round(c[k]))); });
      if ('ffnMult' in c) c.ffnMult = Math.max(0.05, Math.min(16, c.ffnMult));
      if ('headDim' in c) c.headDim = Math.max(0, Math.min(1024, Math.round(c.headDim)));
      if ('shared' in c) c.shared = Math.max(0, Math.min(4, Math.round(c.shared)));
      const okv = { pos: ['abs', 'sin', 'rope', 'nope'], attn: ['mha', 'gqa', 'mla'], pattern: ['global', 'sw', 'sparse', 'linear', 'mamba'], norm: ['ln-post', 'ln-pre', 'rms-pre', 'rms-sand'], ffn: ['gelu', 'swiglu', 'moe'], precision: ['fp32', 'bf16', 'q8', 'q4'] };
      Object.keys(okv).forEach(k => { if (k in c && okv[k].indexOf(c[k]) < 0) delete c[k]; });
      return c;
    } catch (e) { return null; }
  }

  // ---------------- Panel de estadísticas ----------------
  const ICON = {
    phone: '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18.5h2"/>', laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
    gpu: '<rect x="2" y="7" width="20" height="10" rx="1.5"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/>', ws: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
    server: '<rect x="3" y="3" width="18" height="7" rx="1.5"/><rect x="3" y="14" width="18" height="7" rx="1.5"/><path d="M7 6.5h.01M7 17.5h.01"/>', dc: '<path d="M3 21V8l5-4v17M8 21V11l6-3v13M14 21V5l7 3v13M2 21h20"/>'
  };
  const svgIcon = n => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICON[n] + '</svg>';
  function similar() {
    const lt = Math.log10(R.total), moe = cfg.ffn === 'moe', hyb = cfg.pattern === 'linear' || cfg.pattern === 'mamba';
    return GALLERY.map(m => ({ m, d: Math.abs(Math.log10(m.params) - lt) + (m.moe !== moe ? 0.45 : 0) + ((m.family === 'hyb') !== hyb ? 0.3 : 0) + Math.abs(m.layers - R.apps) / 200 })).sort((a, b) => a.d - b.d).slice(0, 3).map(x => x.m);
  }
  // Número grande con la unidad en palabras: en español «B» se confunde con billones
  function longNum(n) {
    const u = n >= 1e12 ? [1e12, 'billones', 'billón'] : n >= 1e9 ? [1e9, 'mil millones', 'mil millones'] : n >= 1e6 ? [1e6, 'millones', 'millón'] : n >= 1e4 ? [1e3, 'mil', 'mil'] : [1, '', ''];
    const v = n / u[0], t = u[0] === 1 ? fmtInt(n) : String(+v.toFixed(v >= 100 ? 0 : v >= 10 ? 1 : 2)).replace('.', ',');
    return [t, t === '1' ? u[2] : u[1]];
  }
  const flopTxt = n => fmtNum(n).replace('B', ' G').replace('T', ' T').replace('M', ' M').replace('K', ' k') + 'FLOP';
  const kib = n => n ? fmtBytes(n).replace('KB', 'KiB') : '0 B';
  function renderStats() {
    const r = R, c = cfg, cap = TF.capabilities(r), hw = TF.hardware(r), tr = TF.training(r), moe = c.ffn === 'moe';
    const segs = [['emb', 'Embeddings'], ['pos', 'Posición'], ['attn', 'Attention'], ['ffn', moe ? 'Expertos (FFN)' : 'Feed-forward'], ['norm', 'Normalización'], ['head', 'Capa de salida']].filter(s => r.b[s[0]] > 0).sort((a, b) => r.b[b[0]] - r.b[a[0]]);
    const need = r.weightsBytes + r.kvAt(r.nRef), first = hw.filter(x => x.fits)[0];
    const speed = x => x.tps >= 999 ? '> 999 tok/s' : x.tps >= 10 ? '≈ ' + Math.round(x.tps) + ' tok/s' : x.tps >= 0.5 ? '≈ ' + x.tps.toFixed(1).replace('.', ',') + ' tok/s' : 'muy lento';
    let h = '';
    h += '<p class="eyebrow" style="margin-bottom:8px">' + (remixName ? 'Remezcla de ' + esc(remixName) : 'Tu modelo') + '</p>';
    const lg = longNum(r.total);
    h += '<div class="big">' + lg[0] + '<small>' + lg[1] + (lg[1] ? ' de ' : '') + 'parámetros</small></div>';
    if (moe) h += '<div class="sub"><b>' + fmtNum(r.active) + '</b> activos por token (' + (r.active / r.total * 100).toFixed(1).replace('.', ',') + ' %)</div>';
    h += '<div class="tierline"><b>' + cap.tier.name + '</b><span>' + c.layers + (c.layers === 1 ? ' capa' : ' capas') + (r.loops > 1 ? ' × ' + r.loops + ' pasadas' : '') + ', ' + fmtInt(c.d) + ' de ancho y ' + c.heads + ' heads</span></div>';
    if (remixName) h += '<p class="fine">Reconstrucción aproximada: la galería no publica todas las dimensiones, así que se ajusta d_model para igualar el tamaño real.</p>';
    h += '<div class="kpis">' +
      '<div class="kpi"><span>Memoria para ejecutarlo</span><b>' + fmtBytes(need) + '</b><small>pesos + ' + fmtTok(r.nRef) + ' tokens</small></div>' +
      '<div class="kpi"><span>Cabe a partir de</span><b>' + (first ? first.dv.name : 'Ninguno') + '</b><small>' + (first ? speed(first) : 'hace falta más de un servidor') + '</small></div>' +
      '<div class="kpi"><span>KV cache por token</span><b>' + kib(r.kvPerTok) + '</b><small>' + fmtBytes(r.kvAt(c.ctx)) + ' con el contexto lleno</small></div>' +
      '<div class="kpi"><span>Cómputo por token</span><b>' + flopTxt(r.flops) + '</b><small>contexto ' + fmtTok(c.ctx) + '</small></div></div>';
    r.warnings.forEach(w => { h += '<div class="warn"><span>' + esc(w) + '</span></div>'; });
    h += '<div class="card"><h4>¿Quién podría usarlo?</h4><div class="who">' + cap.tier.who.map(w => '<span>' + w + '</span>').join('') + '</div>';
    hw.forEach(x => {
      const pct = x.use * 100, st = x.fits ? speed(x) : 'no cabe';
      const mem = x.fits ? 'usa ' + (pct < 1 ? '< 1' : Math.round(pct)) + ' % de su memoria' : 'necesita × ' + (x.use >= 10 ? Math.round(x.use) : x.use.toFixed(1).replace('.', ',')) + ' su memoria';
      h += '<div class="dev' + (x.fits ? '' : ' no') + '">' + svgIcon(x.dv.icon) + '<span class="n">' + x.dv.name + '</span><span class="s">' + st + '</span><span class="m">' + x.dv.spec + ', ' + mem + '</span></div>';
    });
    h += '<p class="fine">Velocidad estimada para un solo usuario, limitada por el ancho de banda de memoria. Orden de magnitud, no benchmark.</p></div>';
    h += '<div class="card"><h4>Capacidades estimadas</h4><p class="cap">Escala de 0 a 100. Heurística educativa, no un benchmark.</p>' +
      cap.scores.map(sc => '<div class="rk n"><span class="l">' + sc[0] + '</span><span class="t"><i style="width:' + Math.round(sc[1] * 100) + '%;background:var(--clay)"></i></span><span class="v">' + Math.round(sc[1] * 100) + '</span></div>').join('') +
      '<ul class="can">' + cap.tier.can.map(x => '<li>' + x + '</li>').join('') + '<li class="no">' + cap.tier.cant + '</li></ul></div>';
    h += '<div class="card"><h4>¿Dónde están los parámetros?</h4>' + segs.map(s => { const f = r.b[s[0]] / r.total; return '<div class="rk" title="' + (f * 100).toFixed(1).replace('.', ',') + ' % del total"><span class="l">' + s[1] + '</span><span class="t"><i style="width:' + (f * 100).toFixed(2) + '%;background:' + PCOL[s[0]] + '"></i></span><span class="v">' + fmtNum(r.b[s[0]]) + '</span></div>'; }).join('') + '</div>';
    h += '<div class="card"><h4>¿Cuánto costaría entrenarlo?</h4><dl class="kv"><dt>Datos mínimos (≈ 20 tokens/parámetro)</dt><dd>' + fmtNum(tr.tokens) + ' tokens</dd><dt>GPU-horas (clase H100)</dt><dd>' + (tr.gpuH < 1 ? '< 1' : fmtNum(tr.gpuH)) + '</dd><dt>Coste aproximado en la nube</dt><dd><b>' + (tr.usd < 1 ? '< 1 $' : fmtNum(tr.usd) + ' $') + '</b></dd></dl><p class="fine">Regla de Chinchilla y 6 × N × D operaciones. Los modelos reales suelen entrenarse con muchos más datos.</p></div>';
    h += '<div class="card"><h4>Se parece a… (galería)</h4>' + similar().map(m => '<a class="sim" href="#/galeria?m=' + m.slug + '"><b>' + esc(m.name) + '</b><small>' + esc(m.org) + ', ' + m.date.slice(0, 4) + '</small></a>').join('') + '</div>';
    $('stats').innerHTML = h;
  }

  // ---------------- Escena 3D ----------------
  const TOK = ['#f1c9b8', '#c7dbee', '#cfd9bf', '#ebdbbc', '#e3d3e6', '#f1c9b8', '#c7dbee', '#cfd9bf'].map(rgb);
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function part(name, fn) {
    const a = buf.n; fn(); const b = buf.n, A = buf.a; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let i = a; i < b; i++) for (let k = 0; k < 3; k++) { const c = A[i * 10 + k], s = A[i * 10 + 3 + k] / 2; mn[k] = Math.min(mn[k], c - s); mx[k] = Math.max(mx[k], c + s); }
    parts[name] = { a, b, mn, mx, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2] };
    return parts[name];
  }
  function label(p, html, concept, cls) {
    const el = document.createElement('div'); el.className = 'lbl ' + (cls || '');
    el.innerHTML = '<span' + (concept ? ' data-c="' + concept + '"' : '') + '>' + html + '</span>';
    $('buildLabels').appendChild(el); const l = { p, el }; labelEls.push(l); return l;
  }
  function grid(n, w, d) { const cols = Math.max(1, Math.ceil(Math.sqrt(n * w / d))), rows = Math.ceil(n / cols), cell = Math.min(w / cols, d / rows); return { cols, rows, cell }; }

  function rebuild(refit) {
    if (!scene || !scene.ok) return;
    const c = cfg, r = R; buf.reset(); parts = {}; expertBoxes = null;
    $('buildLabels').innerHTML = ''; labelEls = [];
    const Wd = 1.4 + Math.log2(c.d / 32) * 0.5, We = 1.6 + Math.log2(c.vocab) / 2.6, gap = 0.1;
    const moe = c.ffn === 'moe', normName = c.norm.indexOf('ln') === 0 ? 'LayerNorm' : 'RMSNorm';
    let y = 0;
    // --- Torre ---
    part('tokens', () => { for (let i = 0; i < 8; i++) buf.add((i - 3.5) * 0.62, 0.22, Wd / 2 + 0.75, 0.44, 0.44, 0.44, TOK[i]); });
    y = 0;
    part('embed', () => buf.add(0, y + 0.25, 0, We, 0.5, Wd, rgb(COL.emb))); y += 0.5 + gap;
    if (c.pos === 'abs' || c.pos === 'sin') { part('pos', () => buf.add(0, y + 0.1, 0, Math.min(We, 1.2 + Math.log2(c.ctx) / 2.4), 0.2, Wd, rgb(COL.pos))); y += 0.2 + gap; }
    y += 0.2;
    const u = Math.min(1, Math.pow(16 / c.layers, 0.6)), lh = 0.42 * u, fh = 0.24 * u, y0 = y;
    const wF = moe ? Wd * 0.9 : Wd * Math.min(0.9, 0.55 + 0.07 * Math.log2(Math.max(0.25, c.ffnMult) * 4));
    const fcol = rgb(COL.ffn);
    part('stack', () => {
      r.kinds.forEach(k => { buf.add(0, y + lh / 2, 0, Wd, lh, Wd, rgb(KINDS[k].color)); y += lh + 0.03 * u; buf.add(0, y + fh / 2, 0, wF, fh, wF, fcol); y += fh + gap * u; });
      if (r.loops > 1) {
        const px = -Wd / 2 - 0.6, pz = Wd / 2 + 0.6, col = rgb(COL.ink2);
        buf.add(px, (y0 + y) / 2, pz, 0.16, y - y0 + 0.3, 0.16, col);
        [y0 - 0.12, y + 0.02].forEach(yy => { buf.add(px, yy, pz / 2, 0.16, 0.14, pz, col); buf.add(px / 2, yy, 0, -px, 0.14, 0.16, col); });
        for (let i = 0; i < r.loops; i++) buf.add(px, (y0 + y) / 2 + (i - (r.loops - 1) / 2) * 0.6, pz, 0.42, 0.42, 0.42, rgb(COL.ink));
      }
    });
    y += 0.15;
    part('fnorm', () => buf.add(0, y + 0.07, 0, Wd, 0.14, Wd, rgb(COL.norm))); y += 0.14 + gap;
    part('head', () => buf.add(0, y + 0.25, 0, We, 0.5, Wd, rgb(c.tie ? COL.emb : COL.head))); y += 0.5 + gap + 0.1;
    part('probs', () => { for (let i = 0; i < 12; i++) { const hgt = i === 4 ? 1.5 : 0.12 + rnd(i * 3.7) * 0.55; buf.add((i - 5.5) * (We * 0.9 / 12), y + hgt / 2, 0, We * 0.9 / 12 * 0.7, hgt, 0.4, rgb(i === 4 ? COL.ink : COL.tok)); } });
    const topY = y + 1.5, towerW = Math.max(We, wF);

    // --- Un bloque por dentro ---
    const aW = 5.2, aD = 3.2, Ax = towerW / 2 + 4.2 + aW / 2, lblMax = ((scene.canvas.clientWidth || 800) < 560 ? 0.034 : 0.058) * Math.max(500, scene.canvas.clientHeight || 700) / (2 * Math.tan(scene.fov / 2)); let ay = 0.5;
    const plate = (name, w, hgt, d, col) => part(name, () => buf.add(Ax, ay + hgt / 2, 0, w, hgt, d, rgb(col)));
    const stepUp = (p, g) => { ay = p.mx[1] + (g == null ? 0.7 : g); };
    const lblR = (p, html, concept) => { const l = label([Ax + aW * 0.62, p.c[1], aD * 0.3], html, concept); l.maxDist = lblMax; l.col = 'R'; return l; };
    let p = plate('aIn', aW, 0.14, aD, COL.flow); lblR(p, '<b>Residual stream</b><small>d ' + fmtInt(c.d) + '</small>', 'residual'); stepUp(p);
    const post = c.norm === 'ln-post', sand = c.norm === 'rms-sand'; let nN = 0;
    const normSlab = () => { const q = plate('aNorm' + (nN++), aW * 0.92, 0.16, aD * 0.92, COL.norm); if (nN === 1) lblR(q, '<b>' + normName + '</b><small>' + (post ? 'post' : sand ? 'sándwich' : 'pre') + '</small>', 'norm'); stepUp(q); if (!parts.aNorm) parts.aNorm = q; };
    const addJoint = first => { const q = part('aAdd' + (first ? 0 : 1), () => buf.add(Ax, ay + 0.17, 0, 0.5, 0.34, 0.5, rgb(COL.ink2))); if (first) lblR(q, '<b>+</b> suma al flujo', 'residual'); stepUp(q); };
    if (!post) normSlab();
    // Attention: claves/valores abajo, query heads arriba
    const kvP = part('aKV', () => {
      if (c.attn === 'mla') buf.add(Ax, ay + 0.15, 0, aW * 0.26, 0.3, aD * 0.4, rgb(KINDS.mla.color));
      else { const n = Math.min(r.kv, 64), g = grid(n, aW * 0.9, aD * 0.9); for (let i = 0; i < n; i++) buf.add(Ax + ((i % g.cols) - (g.cols - 1) / 2) * g.cell, ay + 0.11, (Math.floor(i / g.cols) - (g.rows - 1) / 2) * g.cell, g.cell * 0.86, 0.22, g.cell * 0.86, rgb(COL.kv)); }
    });
    lblR(kvP, c.attn === 'mla' ? '<b>K/V latente</b><small>comprimido</small>' : '<b>' + r.kv + ' K/V</b><small>' + kib(r.kvTokLayer) + ' / token y capa</small>', 'kv'); stepUp(kvP, 0.42);
    const qP = part('aAttn', () => {
      const n = Math.min(c.heads, 128), g = grid(n, aW * 0.9, aD * 0.9), per = Math.max(1, Math.round(c.heads / r.kv)), hc = Math.min(0.5, g.cell * 0.8);
      for (let i = 0; i < n; i++) { const grp = Math.floor(i / per); buf.add(Ax + ((i % g.cols) - (g.cols - 1) / 2) * g.cell, ay + hc / 2, (Math.floor(i / g.cols) - (g.rows - 1) / 2) * g.cell, g.cell * 0.8, hc, g.cell * 0.8, rgb(c.attn === 'mla' ? (i % 2 ? COL.mla2 : KINDS.mla.color) : c.attn === 'gqa' ? (grp % 2 ? COL.q2 : COL.q) : COL.q)); }
    });
    const patTxt = { global: 'global', sw: 'ventana ' + c.ratio + ':1', sparse: 'sparse', linear: 'lineal ' + c.ratio + ':1', mamba: 'Mamba ' + c.ratio + ':1' }[c.pattern];
    lblR(qP, '<b>' + c.heads + ' heads ' + c.attn.toUpperCase() + '</b><small>' + patTxt + '</small>', 'heads'); stepUp(qP);
    if (sand) normSlab();
    addJoint(true);
    if (post) normSlab(); else normSlab();
    // Feed-forward
    const hidW = aW * Math.max(0.2, Math.min(1.2, 0.45 * Math.sqrt(c.ffnMult)));
    const fP = part('aFFN', () => {
      if (moe) {
        buf.add(Ax, ay + 0.17, 0, 0.6, 0.34, 0.6, rgb(COL.ink2)); ay += 0.8;
        const n = Math.min(c.experts + c.shared, 256), g = grid(n, aW * 1.1, aD * 1.1), hc = Math.min(0.5, g.cell * 0.8); expertBoxes = { from: buf.n, n, shared: Math.min(c.shared, n) };
        for (let i = 0; i < n; i++) buf.add(Ax + ((i % g.cols) - (g.cols - 1) / 2) * g.cell, ay + hc / 2, (Math.floor(i / g.cols) - (g.rows - 1) / 2) * g.cell, g.cell * 0.8, hc, g.cell * 0.8, rgb(COL.exOff));
      } else {
        buf.add(Ax, ay + 0.08, 0, aW * 0.45, 0.16, aD * 0.6, rgb(COL.ffn)); ay += 0.55;
        if (c.ffn === 'swiglu') { buf.add(Ax, ay + 0.13, -aD * 0.2, hidW, 0.26, aD * 0.3, rgb(COL.ffnHid)); buf.add(Ax, ay + 0.13, aD * 0.2, hidW, 0.26, aD * 0.3, rgb(COL.ffn2)); }
        else buf.add(Ax, ay + 0.13, 0, hidW, 0.26, aD * 0.6, rgb(COL.ffnHid));
        ay += 0.65; buf.add(Ax, ay + 0.08, 0, aW * 0.45, 0.16, aD * 0.6, rgb(COL.ffn));
      }
    });
    lblR(fP, moe ? '<b>' + c.experts + ' expertos MoE</b><small>top-' + Math.min(c.topk, c.experts) + (c.shared ? ' + ' + c.shared + ' compartido' + (c.shared > 1 ? 's' : '') : '') + '</small>' : '<b>FFN ' + (c.ffn === 'swiglu' ? 'SwiGLU' : 'GELU') + '</b><small>' + fmtInt(c.d) + ' → ' + fmtInt(r.H) + ' → ' + fmtInt(c.d) + '</small>', moe ? 'moe' : 'ffn'); stepUp(fP);
    if (sand) normSlab();
    addJoint(false);
    if (post) normSlab();
    p = plate('aOut', aW, 0.14, aD, COL.flow); const aTop = p.mx[1];
    label([Ax, aTop + 0.9, 0], 'Un bloque por dentro <i>× ' + r.apps + '</i>', null, 'plain').maxDist = lblMax * 1.7;
    parts.block = { c: [Ax + 0.8, (0.5 + aTop) / 2, 0], mn: [Ax - aW / 2, 0.5, -aD / 2], mx: [Ax + aW / 2, aTop, aD / 2] };

    // --- Etiquetas de la torre ---
    const lx = -towerW / 2 - 0.2, L = (pp, html, concept) => { const l = label([lx, pp.c[1], 0], html, concept, 'left'); l.col = 'L'; return l; };
    label([-2.6, 0.22, Wd / 2 + 0.75], '<b>Tokens</b><small>vocabulario ' + fmtTok(c.vocab) + '</small>', 'tokens', 'left').col = 'L';
    L(parts.embed, '<b>Embedding</b><small>' + fmtNum(r.b.emb) + '</small>', 'embed');
    if (parts.pos) L(parts.pos, '<b>Posición ' + (c.pos === 'abs' ? 'aprendida' : 'sinusoidal') + '</b>', 'pos');
    L(parts.stack, '<b>' + c.layers + ' bloques</b><small>' + fmtNum(r.b.attn + r.b.ffn) + '</small>', 'residual');
    L(parts.head, '<b>Capa de salida</b><small>' + (c.tie ? 'weight tying' : fmtNum(r.b.head)) + '</small>', 'output');
    L(parts.probs, '<b>Siguiente token</b>', 'output');

    flow = { from: buf.n, n: 8, x: Wd / 2 + 0.32, top: y, Ax, aTop };
    for (let i = 0; i < flow.n; i++) buf.add(0, -99, 0, 0.2, 0.2, 0.2, rgb('#141413'), 0);
    scene.labels = labelEls;
    paint();
    scene.pickables = Object.keys(parts).filter(k => parts[k].a != null && k !== 'stack').map(k => ({ min: parts[k].mn, max: parts[k].mx, id: k }));
    const nb = { x0: -towerW / 2 - 0.4, x1: Ax + aW / 2 + 0.4, top: Math.max(topY, aTop + 1.2), Ax, aTop };
    const changed = !bounds || Math.abs(nb.top - bounds.top) > 0.05 * bounds.top || Math.abs(nb.x1 - bounds.x1) > 0.4;
    bounds = nb;
    if (tourIdx >= 0) tourGo(tourIdx, true); else if (refit || changed) fit(!!refit && !scene._started);
    // Leyenda
    const seen = {}, ks = []; r.kinds.forEach(k => { const cl = KINDS[k].cls; if (!seen[cl]) { seen[cl] = 1; ks.push(k); } });
    $('buildLegend').innerHTML = ks.map(k => '<span><i style="background:' + KINDS[k].color + '"></i>' + KINDS[k].label + '</span>').join('') + '<span><i style="background:' + COL.ffn + '"></i>' + (moe ? 'Expertos (MoE)' : 'Feed-forward') + '</span><span><i style="background:' + COL.norm + '"></i>Normalización</span><span><i style="background:' + COL.emb + '"></i>Embeddings</span>';
  }

  function paint() {
    const A = buf.a;
    for (let i = 0; i < buf.n; i++) A[i * 10 + 9] = 0;
    if (expertBoxes) {
      const e = expertBoxes, seed = Math.floor(performance.now() / 1300), sc = [], base = rgb(COL.exOff), hot = rgb(COL.exOn), sh = rgb(COL.exSh);
      for (let i = e.shared; i < e.n; i++) sc.push([rnd(i * 3.3 + seed * 7.7), i]); sc.sort((a, b) => b[0] - a[0]);
      const act = {}; sc.slice(0, Math.min(cfg.topk, e.n - e.shared)).forEach(s => act[s[1]] = 1);
      for (let i = 0; i < e.n; i++) { const col = i < e.shared ? sh : act[i] ? hot : base, o = (e.from + i) * 10; A[o + 6] = col[0]; A[o + 7] = col[1]; A[o + 8] = col[2]; }
    }
    if (tourIdx >= 0) { const st = TOUR[tourIdx], names = (st.glow || [st.part]); names.forEach(nm => { const p = parts[nm]; if (p && p.a != null) for (let i = p.a; i < p.b; i++) A[i * 10 + 9] = 0.5; }); }
    scene.setInstances(A, buf.n);
  }

  function fit(instant) {
    if (!bounds) return;
    const cv = scene.canvas, asp = Math.max(0.4, cv.clientWidth / Math.max(1, cv.clientHeight)), t = Math.tan(scene.fov / 2);
    if (viewMode === 'block') { frameBlock(18, instant); return; }
    const w = bounds.x1 - bounds.x0, hgt = bounds.top + 0.6, ch = Math.max(200, cv.clientHeight), cw = Math.max(200, cv.clientWidth), padT = 18, padB = 18;
    const padL = Math.min(185, cw * 0.28), padR = Math.min(235, cw * 0.32);
    const dist = Math.max(hgt / 2 / t * ch / (ch - padT - padB), w / 2 / (t * (cw - padL - padR) / ch)) * 1.04, wpp = 2 * dist * t / ch;
    const g = { target: [(bounds.x0 + bounds.x1) / 2 + (padR - padL) / 2 * wpp, hgt / 2 - 0.3 + (padT - padB) / 2 * wpp, 0], dist };
    if (!scene.userMoved) { g.yaw = 0.5; g.pitch = 0.3; }
    scene.flyTo(g, instant);
  }
  function frameBlock(padB, instant) {
    const cv = scene.canvas, asp = Math.max(0.4, cv.clientWidth / Math.max(1, cv.clientHeight)), t = Math.tan(scene.fov / 2), ch = Math.max(200, cv.clientHeight), padT = 18;
    const b = parts.block, hgt = b.mx[1] - b.mn[1] + 2.4, dist = Math.max(hgt / 2 / t * ch / (ch - padT - padB), 15 / 2 / (t * asp)) * 1.06;
    scene.flyTo({ target: [b.c[0], b.c[1] + (padT - padB) / 2 * (2 * dist * t / ch), 0], dist, yaw: 0.62, pitch: 0.42 }, instant);
  }
  function syncViewSeg() { [...$('viewSeg').children].forEach(b => b.classList.toggle('on', b.dataset.view === viewMode)); }

  // ---------------- Recorrido «seguir un token» ----------------
  const TOUR = [
    { part: 'tokens', t: 'El texto se trocea en tokens', x: c => 'La frase se divide en piezas de un vocabulario de ' + fmtInt(c.vocab) + ' tokens. Cada cubo es un token: un simple número entero. El modelo puede ver hasta ' + fmtInt(c.ctx) + ' a la vez.' },
    { part: 'embed', t: 'Cada token busca su vector', x: c => 'La tabla de embeddings tiene ' + fmtInt(c.vocab) + ' filas de ' + fmtInt(c.d) + ' números: ' + fmtNum(c.vocab * c.d) + ' parámetros solo aquí. A partir de ahora cada token es un vector de ' + fmtInt(c.d) + ' dimensiones.' },
    { part: 'pos', alt: 'embed', t: 'Se anota el orden', x: c => ({ abs: 'Se suma un vector aprendido por cada posición (' + fmtInt(c.ctx) + ' posiciones). Sencillo, pero el modelo no puede ir más allá de ese contexto.', sin: 'Se suman ondas sinusoidales fijas: no cuestan parámetros.', rope: 'Con RoPE no se suma nada aquí: la posición se aplica más arriba, girando queries y keys dentro de cada attention.', nope: 'Con NoPE no hay positional encoding: el orden se deduce de la causal mask.' }[c.pos]) },
    { part: 'aNorm', t: 'Entra en un bloque: normalizar', x: (c, r) => (c.norm.indexOf('ln') === 0 ? 'LayerNorm' : 'RMSNorm') + ' reescala el vector para que los números no crezcan sin control al atravesar ' + r.apps + ' capas. ' + (c.norm === 'ln-post' ? 'Aquí se aplica después de cada suma (post-norm, como en 2017).' : c.norm === 'rms-sand' ? 'Aquí se aplica antes y después de cada subcapa (sándwich).' : 'Aquí se aplica antes de cada subcapa (pre-norm).') },
    { part: 'aAttn', glow: ['aAttn', 'aKV'], t: 'Attention: mirar a los demás tokens', x: (c, r) => c.heads + ' heads de ' + r.hd + ' dimensiones comparan la query de este token con las keys de los anteriores y mezclan sus values. ' + (c.attn === 'gqa' ? 'Con GQA, las ' + c.heads + ' heads comparten ' + r.kv + ' pares key/value.' : c.attn === 'mla' ? 'Con MLA, keys y values viajan comprimidos en un latente pequeño.' : 'Con MHA, cada head tiene sus propias keys y values.') },
    { part: 'aKV', t: 'Lo que se guarda: la KV cache', x: (c, r) => 'Las keys y values de cada token se guardan para no recalcularlos: ' + kib(r.kvPerTok) + ' por token entre todas las capas. Con el contexto lleno son ' + fmtBytes(r.kvAt(c.ctx)) + '.' },
    { part: 'aFFN', t: 'Feed-forward: pensar por separado', x: (c, r) => c.ffn === 'moe' ? 'Un router elige ' + Math.min(c.topk, c.experts) + ' de ' + c.experts + ' expertos para este token (los más oscuros)' + (c.shared ? '; en marrón, los compartidos que siempre trabajan' : '') + '. Se almacenan ' + fmtNum(r.total) + ' parámetros pero solo se usan ' + fmtNum(r.active) + '.' : 'El vector se expande de ' + fmtInt(c.d) + ' a ' + fmtInt(r.H) + ' dimensiones, pasa por ' + (c.ffn === 'swiglu' ? 'una compuerta SiLU (SwiGLU)' : 'una activación GELU') + ' y vuelve a ' + fmtInt(c.d) + '. El resultado se suma al residual stream.' },
    { part: 'stack', t: 'Y se repite, capa tras capa', x: (c, r) => 'El bloque se apila ' + c.layers + ' veces' + (r.loops > 1 ? ' y la pila entera se recorre ' + r.loops + ' veces' : '') + '. ' + ({ global: 'Todas las capas usan global attention.', sw: 'De cada ' + (c.ratio + 1) + ' capas, ' + c.ratio + ' solo miran una ventana de ' + fmtInt(c.window) + ' tokens y 1 mira todo.', sparse: 'Cada capa atiende solo a los tokens que un indexador marca como relevantes.', linear: 'De cada ' + (c.ratio + 1) + ' capas, ' + c.ratio + ' son linear mixers sin cache y 1 es attention real.', mamba: 'De cada ' + (c.ratio + 1) + ' capas, ' + c.ratio + ' son Mamba (memoria fija) y 1 es attention real.' }[c.pattern]) },
    { part: 'head', glow: ['fnorm', 'head'], t: 'De vector a puntuaciones', x: c => 'Tras la última normalización, la capa de salida compara el vector con los ' + fmtInt(c.vocab) + ' tokens del vocabulario. ' + (c.tie ? 'Reutiliza la tabla de embeddings (weight tying): no añade parámetros.' : 'Es una matriz propia de ' + fmtNum(c.vocab * c.d) + ' parámetros.') },
    { part: 'probs', t: 'Se elige el siguiente token', x: () => 'Softmax convierte las puntuaciones en probabilidades y se sortea un token. Ese token se añade al final de la frase… y todo el recorrido empieza otra vez.' }
  ];
  function tourGo(i, quiet) {
    tourIdx = Math.max(0, Math.min(TOUR.length - 1, i)); const st = TOUR[tourIdx], p = parts[st.part] || parts[st.alt];
    $('tour').hidden = false; $('tourStep').textContent = 'PASO ' + (tourIdx + 1) + ' DE ' + TOUR.length; $('tourTitle').textContent = st.t; $('tourText').textContent = st.x(cfg, R);
    $('tourPrev').disabled = tourIdx === 0; $('tourNext').textContent = tourIdx === TOUR.length - 1 ? 'Terminar ✓' : 'Siguiente →';
    const sz = Math.max(p.mx[0] - p.mn[0], (p.mx[1] - p.mn[1]) * 1.6, 3);
    if (st.part[0] === 'a') frameBlock(($('tour').offsetHeight || 170) + 26); else scene.flyTo({ target: [p.c[0], p.c[1] - sz * 0.12, p.c[2]], dist: Math.min(sz * 2.3 + 7, 160), yaw: st.part[0] === 'a' ? 0.62 : 0.5, pitch: st.part === 'stack' ? 0.2 : 0.42 });
    if (!quiet) paint();
  }
  function endTour() { if (tourIdx < 0) return; tourIdx = -1; $('tour').hidden = true; paint(); fit(); }

  // ---------------- Inicio ----------------
  function init() {
    buildPieces();
    scene = Scene3D($('buildCanvas'), { bg: '#f3f1ea', fog: [80, 300] });
    buf = new BoxBuffer(2048);
    if (!scene.ok) $('buildNoGL').hidden = false;
    else {
      scene.maxDist = 500;
      scene.onFrame = t => {
        const top = bounds ? bounds.top : 10, span = top + 4, speed = Math.max(3.2, span / 4.5);
        scene.wave = [1, -2 + (t * speed) % span, 0.9, tourIdx >= 0 ? 0 : 0.5];
        if (expertBoxes && t - lastShuffle > 1.3) { lastShuffle = t; paint(); }
        if (flow) {
          const A = buf.a;
          for (let i = 0; i < flow.n; i++) {
            const o = (flow.from + i) * 10, tw = i < 5, ph = tw ? (t * 0.2 + i / 5) % 1 : (t * 0.28 + (i - 5) / 3) % 1;
            A[o] = tw ? flow.x : flow.Ax; A[o + 1] = tw ? 0.2 + ph * flow.top : 0.3 + ph * (flow.aTop + 0.6); A[o + 2] = tw ? flow.x : 0;
          }
          scene.setInstances(A, buf.n);
        }
      };
      scene.onPick = b => { if (!b) return; const map = { tokens: 'tokens', embed: 'embed', pos: 'pos', fnorm: 'norm', head: 'output', probs: 'output', aIn: 'residual', aOut: 'residual', aKV: 'kv', aAttn: 'heads', aFFN: cfg.ffn === 'moe' ? 'moe' : 'ffn', aAdd0: 'residual', aAdd1: 'residual' }; const cpt = map[b.id] || (b.id.indexOf('aNorm') === 0 ? 'norm' : null); if (cpt) App.openConcept(cpt); };
      scene.onHover = (b, x, y) => {
        scene.canvas.style.cursor = b ? 'pointer' : ''; const tip = $('buildTip');
        const k = b ? (TIP[b.id] ? b.id : b.id.indexOf('aNorm') === 0 ? 'aNorm' : b.id.indexOf('aAdd') === 0 ? 'aAdd' : '') : '';
        if (!k || tourIdx >= 0) { tip.hidden = true; return; }
        const tp = k === 'aFFN' && cfg.ffn === 'moe' ? ['Mixture of Experts', 'Un router elige unos pocos expertos para cada token. Los más oscuros son los que trabajan ahora.'] : TIP[k];
        tip.hidden = false; tip.style.left = Math.min(x, scene.canvas.clientWidth - 270) + 'px'; tip.style.top = y + 'px'; tip.innerHTML = '<b>' + tp[0] + '</b>' + tp[1] + '<small>Pulsa para ver la animación</small>';
      };
    }
    $('buildLabels').addEventListener('click', e => { const s = e.target.closest('[data-c]'); if (s) App.openConcept(s.dataset.c); });
    $('viewSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; viewMode = b.dataset.view; syncViewSeg(); endTour(); if (scene.ok) { scene.userMoved = false; fit(); } });
    $('btnTour').addEventListener('click', () => { if (scene.ok) tourGo(0); });
    $('tourPrev').addEventListener('click', () => tourGo(tourIdx - 1));
    $('tourNext').addEventListener('click', () => { if (tourIdx === TOUR.length - 1) endTour(); else tourGo(tourIdx + 1); });
    $('tourClose').addEventListener('click', endTour);
    $('btnShare').addEventListener('click', () => {
      const url = location.href.split('#')[0] + '#/crear?c=' + encode();
      const done = () => App.toast('Enlace copiado: cualquiera puede abrir tu diseño');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, () => fallbackCopy(url, done)); else fallbackCopy(url, done);
    });
    update(false, true);
  }
  function fallbackCopy(txt, done) { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { App.toast('No se pudo copiar: ' + txt); } ta.remove(); }

  window.Builder = {
    init,
    show(q) {
      if (q && q.c) { const c = decode(q.c); if (c && encode() !== q.c) { cfg = Object.assign({}, DEFAULTS, c); presetId = ''; remixName = ''; update(false, true); } }
      if (scene.ok) { scene.start(); requestAnimationFrame(() => { fit(!scene._started); scene._started = true; }); }
    },
    hide() { if (scene) scene.stop(); },
    load, remix(m) { load(TF.remix(m), '', m.name); },
    get cfg() { return cfg; }, get result() { return R; }
  };
})();
