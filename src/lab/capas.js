/* Tipos de capa de la ciudad y formato de números. La ciudad colorea cada tramo de torre por su tipo de capa. */
(function () {
  'use strict';
  // Seis clases de capa. Tonos claros para leerse sobre el fondo negro. Azules para la atención, naranjas para lo que
  // la comprime o la cambia por memoria y gris para los mezcladores lineales.
  const CLS = {
    full:   { color: '#6f95ff', label: 'Global attention', short: 'Global' },
    sw:     { color: '#b4c7ff', label: 'Sliding window attention', short: 'Sliding window' },
    sparse: { color: '#4766c9', label: 'Sparse o compressed attention', short: 'Sparse' },
    mla:    { color: '#ff8a4c', label: 'Latent attention (MLA)', short: 'MLA' },
    state:  { color: '#ffc48a', label: 'Recurrente o state space', short: 'Recurrente' },
    linear: { color: '#8e8e89', label: 'Linear o conv mixer', short: 'Linear' }
  };
  const KIND_CLS = { full: 'full', sw: 'sw', sparse: 'sparse', comp: 'sparse', mla: 'mla', linear: 'linear', conv: 'linear', mamba: 'state', lstm: 'state' };
  const KIND_NAME = { full: 'Global', sw: 'Sliding window', sparse: 'Sparse', comp: 'Compressed', mla: 'MLA', linear: 'Linear', conv: 'Conv', mamba: 'Mamba', lstm: 'mLSTM' };
  const KINDS = {}; Object.keys(KIND_CLS).forEach(k => { const c = CLS[KIND_CLS[k]]; KINDS[k] = { cls: KIND_CLS[k], color: c.color, label: c.label, short: KIND_NAME[k] }; });

  /** 1234567 da 1,23M. */
  function fmtNum(n) {
    if (n == null || !isFinite(n)) return '—';
    const u = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
    for (const [v, s] of u) if (n >= v) { const x = n / v; return String(+(x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2))).replace('.', ',') + s; }
    return String(Math.round(n));
  }

  window.TF = { CLS, KINDS, fmtNum };
})();
