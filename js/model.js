/* Cálculo de un Transformer a partir de sus piezas: parámetros, memoria, KV cache, cómputo y capacidades. */
(function () {
  'use strict';
  // Seis clases de capa. Paleta categórica validada (separación para daltonismo y visión normal) en orden fijo.
  const CLS = {
    linear: { color: '#2f7fd6', label: 'Linear o conv mixer', short: 'Linear' },
    full:   { color: '#e0683a', label: 'Global attention', short: 'Global' },
    state:  { color: '#00a887', label: 'Recurrente / state space', short: 'Recurrente' },
    sw:     { color: '#e9a100', label: 'Sliding window attention', short: 'Sliding window' },
    mla:    { color: '#e879a6', label: 'Latent attention (MLA)', short: 'MLA' },
    sparse: { color: '#6a4ce2', label: 'Sparse o compressed attention', short: 'Sparse' }
  };
  const KIND_CLS = { full: 'full', sw: 'sw', sparse: 'sparse', comp: 'sparse', mla: 'mla', linear: 'linear', conv: 'linear', mamba: 'state', lstm: 'state' };
  const KIND_NAME = { full: 'Global', sw: 'Sliding window', sparse: 'Sparse', comp: 'Compressed', mla: 'MLA', linear: 'Linear', conv: 'Conv', mamba: 'Mamba', lstm: 'mLSTM' };
  const KINDS = {}; Object.keys(KIND_CLS).forEach(k => { const c = CLS[KIND_CLS[k]]; KINDS[k] = { cls: KIND_CLS[k], color: c.color, label: c.label, short: KIND_NAME[k] }; });
  const DEFAULTS = {
    vocab: 50257, d: 768, layers: 12, heads: 12, kvHeads: 12, headDim: 0, ctx: 1024,
    pos: 'abs', attn: 'mha', pattern: 'global', ratio: 3, window: 1024,
    norm: 'ln-pre', ffn: 'gelu', ffnMult: 4, experts: 64, topk: 8, shared: 1,
    tie: true, qknorm: false, loops: 1, precision: 'bf16'
  };
  const BYTES = { fp32: 4, bf16: 2, q8: 1.06, q4: 0.56 };
  const PRESETS = [
    { id: 'nano', name: 'Nano', sub: 'de juguete', cfg: { vocab: 65, d: 64, layers: 4, heads: 4, kvHeads: 4, ctx: 128, precision: 'fp32' } },
    { id: 'gpt2', name: 'GPT-2 small', sub: '2019, 124M', cfg: {} },
    { id: 'gpt2xl', name: 'GPT-2 XL', sub: '2019, 1.5B', cfg: { d: 1600, layers: 48, heads: 25, kvHeads: 25 } },
    { id: 'qwen06', name: 'Qwen3 0.6B', sub: '2025, 0.6B', cfg: { vocab: 151936, d: 1024, layers: 28, heads: 16, kvHeads: 8, headDim: 128, ctx: 32768, pos: 'rope', attn: 'gqa', norm: 'rms-pre', ffn: 'swiglu', ffnMult: 3, tie: true, qknorm: false } },
    { id: 'llama8', name: 'Llama 3 8B', sub: '2024, 8B', cfg: { vocab: 128256, d: 4096, layers: 32, heads: 32, kvHeads: 8, ctx: 8192, pos: 'rope', attn: 'gqa', norm: 'rms-pre', ffn: 'swiglu', ffnMult: 3.5, tie: false } },
    { id: 'local', name: 'Local + global', sub: 'estilo Gemma, 4B', cfg: { vocab: 262144, d: 2560, layers: 34, heads: 8, kvHeads: 4, headDim: 256, ctx: 131072, pos: 'rope', attn: 'gqa', pattern: 'sw', ratio: 5, window: 1024, norm: 'rms-sand', ffn: 'gelu', ffnMult: 4, tie: true, qknorm: true } },
    { id: 'hybrid', name: 'Híbrido 2026', sub: 'DeltaNet 3:1, 27B', cfg: { vocab: 248320, d: 5120, layers: 64, heads: 16, kvHeads: 4, headDim: 256, ctx: 262144, pos: 'rope', attn: 'gqa', pattern: 'linear', ratio: 3, norm: 'rms-pre', ffn: 'swiglu', ffnMult: 3.4, tie: false, qknorm: true } },
    { id: 'dsv3', name: 'MoE gigante', sub: 'estilo DeepSeek V3, 671B', cfg: { vocab: 129280, d: 7168, layers: 61, heads: 128, kvHeads: 128, ctx: 131072, pos: 'rope', attn: 'mla', norm: 'rms-pre', ffn: 'moe', ffnMult: 0.2857, experts: 256, topk: 8, shared: 1, tie: false } }
  ];

  function layerKinds(c) {
    const out = [], n = c.layers, r = Math.max(1, c.ratio | 0), base = c.attn === 'mla' ? 'mla' : 'full';
    for (let i = 0; i < n; i++) {
      const isGlobal = (i % (r + 1)) === r;
      if (c.pattern === 'sw') out.push(isGlobal ? base : 'sw');
      else if (c.pattern === 'linear') out.push(isGlobal ? base : 'linear');
      else if (c.pattern === 'mamba') out.push(isGlobal ? base : 'mamba');
      else if (c.pattern === 'sparse') out.push('sparse');
      else out.push(base);
    }
    return out;
  }
  const isAttn = k => k === 'full' || k === 'sw' || k === 'sparse' || k === 'mla';

  function compute(c) {
    const d = c.d, V = c.vocab, L = c.layers, bias = c.norm.indexOf('ln') === 0;
    const heads = c.heads, kv = c.attn === 'mha' ? heads : Math.min(c.kvHeads, heads);
    const hd = c.headDim || Math.max(1, Math.round(d / heads));
    const inner = heads * hd, kvInner = kv * hd;
    const rq = Math.max(8, Math.round(d * 3 / 14)), rkv = Math.max(8, Math.round(d / 14));
    let attnP, kvTok;
    if (c.attn === 'mla') { attnP = d * rq + rq * inner + d * (rkv + 64) + 2 * rkv * inner + inner * d; kvTok = (rkv + 64) * 2; }
    else { attnP = d * inner + 2 * d * kvInner + inner * d + (bias ? 2 * inner + 2 * kvInner : 0); kvTok = 2 * kvInner * 2; }
    if (c.qknorm) attnP += 2 * hd;
    const linP = 4 * d * d + 6 * d, mambaP = 6 * d * d + 8 * d;
    const H = Math.max(1, Math.round(c.ffnMult * d));
    const normEach = bias ? 2 * d : d, normsPerLayer = c.norm === 'rms-sand' ? 4 : 2;
    let ffnTotal, ffnActive;
    if (c.ffn === 'moe') { const e = 3 * d * H; ffnTotal = (c.experts + c.shared) * e + d * c.experts; ffnActive = (Math.min(c.topk, c.experts) + c.shared) * e + d * c.experts; }
    else if (c.ffn === 'swiglu') { ffnTotal = ffnActive = 3 * d * H; }
    else { ffnTotal = ffnActive = 2 * d * H + (bias ? H + d : 0); }
    const kinds = layerKinds(c);
    const b = { emb: V * d, pos: c.pos === 'abs' ? c.ctx * d : (c.pos === 'rel' ? 32 * heads * L : 0), attn: 0, ffn: 0, norm: 0, head: c.tie ? 0 : V * d };
    let kvPerTok = 0, attnLayers = 0;
    kinds.forEach(k => {
      b.attn += k === 'linear' ? linP : k === 'mamba' ? mambaP : attnP;
      if (isAttn(k)) { kvPerTok += kvTok; attnLayers++; }
    });
    b.ffn = ffnTotal * L; b.norm = normEach * normsPerLayer * L + normEach;
    const total = b.emb + b.pos + b.attn + b.ffn + b.norm + b.head;
    const active = total - (ffnTotal - ffnActive) * L;
    const loops = Math.max(1, c.loops | 0);
    kvPerTok *= loops;
    const kvAt = n => { let s = 0; kinds.forEach(k => { if (isAttn(k)) s += kvTok * (k === 'sw' ? Math.min(n, c.window) : n); }); return s * loops; };
    const attnCost = n => { let s = 0; kinds.forEach(k => { if (k === 'full' || k === 'mla') s += 4 * n * inner; else if (k === 'sw') s += 4 * Math.min(n, c.window) * inner; else if (k === 'sparse') s += 4 * Math.min(n, 2048) * inner + 64 * n; }); return s * loops; };
    const matmulP = active - b.emb - b.pos;
    const nRef = Math.min(c.ctx, 8192);
    const flops = 2 * (matmulP - (c.tie ? 0 : 0)) * loops + attnCost(nRef) + (c.tie ? 2 * V * d : 0);
    const bpp = BYTES[c.precision] || 2;
    const weightsBytes = total * bpp, activeBytes = (active - b.emb) * bpp * loops + 2 * V * d * bpp * 0.02;
    const warnings = [];
    if (!c.headDim && d % heads !== 0) warnings.push('d_model (' + d + ') no es divisible entre el número de heads (' + heads + '): cada head necesita la misma cantidad de dimensiones.');
    if (c.attn === 'gqa' && heads % kv !== 0) warnings.push('Las query heads (' + heads + ') deben repartirse en grupos iguales entre las KV heads (' + kv + ').');
    if (c.pos === 'rope' && hd % 2 !== 0) warnings.push('RoPE rota pares de dimensiones: la dimensión por head (' + hd + ') debe ser par.');
    if (c.norm === 'ln-post' && L * loops > 24) warnings.push('Post-norm con ' + L * loops + ' capas es difícil de entrenar sin trucos de calentamiento; los modelos profundos usan pre-norm.');
    if (c.pos === 'abs' && c.ctx > 16384) warnings.push('Las posiciones absolutas aprendidas añaden ' + fmtNum(c.ctx * d) + ' parámetros y no generalizan más allá del contexto visto: para contextos largos se usa RoPE.');
    if (c.ffn === 'moe' && c.topk >= c.experts) warnings.push('Si se activan todos los expertos, el MoE deja de ser disperso: es un FFN denso más caro.');
    if (c.pattern === 'global' && c.attn !== 'mla' && kvAt(c.ctx) > 64 * 2 ** 30) warnings.push('La KV cache con el contexto lleno ocupa ' + fmtBytes(kvAt(c.ctx)) + ': considera GQA con menos KV heads, MLA o un patrón local/híbrido.');
    return { cfg: c, total, active, b, hd, kv, H, kinds, kvPerTok, kvAt, kvTokLayer: kvTok, attnLayers, flops, weightsBytes, activeBytes, bpp, loops, nRef, warnings, apps: L * loops };
  }

  // ---------- Formato ----------
  function fmtNum(n) {
    if (n == null || !isFinite(n)) return '—';
    const u = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
    for (const [v, s] of u) if (n >= v) { const x = n / v; return String(+(x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2))).replace('.', ',') + s; }
    return String(Math.round(n));
  }
  function fmtBytes(n) {
    const u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']; let i = 0;
    while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
    return String(+(n >= 100 ? n.toFixed(0) : n >= 10 ? n.toFixed(1) : n.toFixed(2))).replace('.', ',') + ' ' + u[i];
  }
  function fmtInt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); }
  function fmtTok(n) { return n < 100000 ? fmtInt(n) : fmtNum(n); }

  // ---------- Capacidades (heurística educativa) ----------
  const clamp = x => Math.max(0, Math.min(1, x));
  const TIERS = [
    { max: 3e6, name: 'Juguete didáctico', can: ['Aprender patrones de caracteres (nombres, versos, sumas)', 'Ver por dentro cada matriz: ideal para entender el mecanismo'], cant: 'No entiende lenguaje real: solo imita la textura del texto.', who: ['Estudiantes y curiosos', 'Clases y talleres'] },
    { max: 2e8, name: 'Clase GPT-2', can: ['Frases gramaticales y párrafos con coherencia local', 'Autocompletado, clasificación de texto, embeddings'], cant: 'Pierde el hilo en textos largos y se inventa los hechos.', who: ['Estudiantes con un portátil', 'Investigación reproducible', 'Hackatones'] },
    { max: 2e9, name: 'Modelo de bolsillo', can: ['Resumen corto, extracción de datos, reescritura', 'Asistentes de tarea única dentro del dispositivo'], cant: 'Razonamiento de varios pasos frágil; conocimiento del mundo limitado.', who: ['Apps móviles y navegador', 'IoT y dispositivos sin conexión', 'Privacidad total en local'] },
    { max: 6e9, name: 'Asistente local', can: ['Chat general fluido y multilingüe', 'RAG, llamadas a herramientas sencillas, código básico'], cant: 'Se queda corto en problemas largos de razonamiento o código complejo.', who: ['Desarrolladores en su portátil', 'Startups con una sola GPU', 'Asistentes privados'] },
    { max: 2.5e10, name: 'Generalista sólido', can: ['Programación seria, análisis de documentos, traducción', 'Agentes con herramientas en tareas acotadas'], cant: 'Aún por debajo de la frontera en razonamiento difícil.', who: ['Equipos con GPU de 24–48 GB', 'Empresas que despliegan en sus servidores'] },
    { max: 1.2e11, name: 'Clase estación de trabajo', can: ['Razonamiento de varios pasos y agentes de código', 'Contextos largos con buena fidelidad'], cant: 'Caro de servir a muchos usuarios a la vez.', who: ['Empresas con servidores multi-GPU', 'Laboratorios universitarios', 'Proveedores de API pequeños'] },
    { max: 5e11, name: 'Frontera abierta', can: ['Agentes autónomos de larga duración', 'Código, matemáticas e investigación a alto nivel'], cant: 'Requiere un clúster: entrenarlo cuesta millones.', who: ['Proveedores de nube y grandes empresas', 'Laboratorios de IA'] },
    { max: Infinity, name: 'Escala de laboratorio frontera', can: ['Lo más capaz que se publica en abierto en 2026', 'Tareas de horas con cientos de llamadas a herramientas'], cant: 'Solo viable en centros de datos; el reto es la eficiencia.', who: ['Hiperescaladores', 'Laboratorios frontera'] }
  ];
  function capabilities(r) {
    const c = r.cfg, eff = Math.sqrt(r.total * r.active);
    const tier = TIERS.find(t => eff < t.max);
    const posF = { abs: 0.8, sin: 0.88, rope: 1, nope: 0.93, rel: 0.95 }[c.pos] || 1;
    const patF = { global: 1, sw: 0.93, sparse: 0.95, linear: 0.9, mamba: 0.86 }[c.pattern];
    const need = r.weightsBytes + r.kvAt(r.nRef);
    const scores = [
      ['Conocimiento', clamp((Math.log10(r.total) - 5) / 7.3)],
      ['Razonamiento', clamp(0.72 * (Math.log10(r.active) - 6.3) / 5 + 0.28 * Math.log2(r.apps) / 7) * (c.norm === 'ln-post' && r.apps > 24 ? 0.85 : 1) * (0.9 + 0.1 * patF)],
      ['Contexto largo', clamp(Math.log2(c.ctx / 64) / 14) * posF * patF],
      ['Velocidad', clamp(1 - (Math.log10(r.flops) - 5.5) / 6.5)],
      ['Ligereza', clamp(1 - (Math.log10(need) - 6) / 6.5)]
    ];
    return { tier, eff, scores };
  }
  const DEVICES = [
    { id: 'phone', name: 'Teléfono', spec: '8 GB RAM', mem: 4, bw: 20, icon: 'phone' },
    { id: 'laptop', name: 'Portátil', spec: '16 GB RAM', mem: 11, bw: 45, icon: 'laptop' },
    { id: 'gpu', name: 'GPU de consumo', spec: '24 GB VRAM', mem: 22, bw: 800, icon: 'gpu' },
    { id: 'ws', name: 'Estación de trabajo', spec: '128 GB unificada', mem: 110, bw: 500, icon: 'ws' },
    { id: 'server', name: 'Servidor 8 × GPU', spec: '640 GB VRAM', mem: 600, bw: 2500, icon: 'server' },
    { id: 'dc', name: 'Centro de datos', spec: 'clúster multinodo', mem: 20000, bw: 2500, icon: 'dc' }
  ];
  function hardware(r) {
    const need = (r.weightsBytes + r.kvAt(r.nRef)) * 1.08, G = 2 ** 30;
    return DEVICES.map(dv => {
      const fits = need <= dv.mem * G;
      const tps = Math.min(999, 0.65 * dv.bw * 1e9 / Math.max(1, r.activeBytes));
      return { dv, fits, tps: fits ? tps : 0, use: need / (dv.mem * G) };
    });
  }
  function training(r) {
    const tokens = 20 * r.total, flops = 6 * r.active * tokens, gpuH = flops / (4e14 * 3600);
    return { tokens, flops, gpuH, usd: gpuH * 2.5 };
  }

  // ---------- Reconstrucción aproximada a partir de una ficha de la galería ----------
  function remix(m) {
    const has = t => m.tags.indexOf(t) >= 0, cnt = {}; m.mix.forEach(([k, n]) => cnt[k] = (cnt[k] || 0) + n);
    const c = Object.assign({}, DEFAULTS, { pos: 'rope', attn: 'gqa', norm: 'rms-pre', ffn: 'swiglu', ffnMult: 3.5, tie: false, precision: 'bf16' });
    const lp = (m.layerMix.match(/×\s*(\d+)\s*passes/) || [])[1];
    c.loops = lp && m.mix.length === 1 ? +lp : 1;
    c.layers = Math.max(1, Math.min(128, Math.round(m.layers / c.loops)));
    const other = m.layers - (cnt.linear || 0) - (cnt.mamba || 0) - (cnt.conv || 0) - (cnt.lstm || 0) - (cnt.sw || 0);
    if (cnt.linear || cnt.conv) { c.pattern = 'linear'; c.ratio = Math.max(1, Math.round((cnt.linear || cnt.conv) / Math.max(1, m.layers - (cnt.linear || cnt.conv)))); }
    else if (cnt.mamba || cnt.lstm) { c.pattern = 'mamba'; c.ratio = Math.max(1, Math.min(8, Math.round((cnt.mamba || cnt.lstm) / Math.max(1, m.layers - (cnt.mamba || cnt.lstm))))); }
    else if (cnt.sw) { c.pattern = 'sw'; c.ratio = Math.max(1, Math.min(8, Math.round(cnt.sw / Math.max(1, other)))); }
    else if ((cnt.sparse || 0) + (cnt.comp || 0) > m.layers / 2) c.pattern = 'sparse';
    c.attn = (cnt.mla || has('MLA')) ? 'mla' : has('MHA') ? 'mha' : 'gqa';
    c.vocab = parseInt((m.vocab || '').replace(/,/g, ''), 10) || 131072;
    c.ctx = Math.min(1048576, m.ctxN || 131072);
    if (/learned absolute/.test(m.attention)) c.pos = 'abs'; else if (has('NoPE') && !has('RoPE')) c.pos = 'nope';
    if (has('LayerNorm')) c.norm = 'ln-pre';
    c.qknorm = has('QK-Norm');
    if (m.moe) { c.ffn = 'moe'; c.ffnMult = 0.5; c.topk = 8; c.shared = 1; c.experts = 64; }
    else if (has('GELU')) { c.ffn = 'gelu'; c.ffnMult = 4; c.tie = true; }
    const target = m.moe ? (m.active || m.params * 0.05) : m.params;
    const shape = d => { const hdm = d < 1024 ? 64 : 128; c.d = d; c.headDim = 0; c.heads = Math.max(1, Math.round(d / hdm)); c.kvHeads = c.attn === 'gqa' ? Math.max(1, Math.round(c.heads / 4)) : c.heads; while (c.heads % c.kvHeads) c.kvHeads--; };
    let lo = 1, hi = 256;
    while (lo < hi) { const mid = (lo + hi) >> 1; shape(mid * 64); const r = compute(c); if ((m.moe ? r.active : r.total) < target) lo = mid + 1; else hi = mid; }
    shape(lo * 64 >= 1024 ? Math.round(lo / 2) * 128 : lo * 64);
    if (m.moe) {
      const r = compute(c), per = 3 * c.d * r.H * c.layers;
      c.experts = Math.max(c.topk + 1, Math.min(1024, Math.round(c.experts + (m.params - r.total) / per)));
    }
    return c;
  }

  window.TF = { CLS, fmtTok, KINDS, DEFAULTS, PRESETS, BYTES, DEVICES, compute, layerKinds, capabilities, hardware, training, remix, fmtNum, fmtBytes, fmtInt, isAttn };
})();
