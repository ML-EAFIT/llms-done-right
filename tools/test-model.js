global.window = {}; require('../js/model.js'); require('../js/data.js');
const { TF, GALLERY } = window; let fail = 0;
const ok = (n, got, want, tol) => { const e = Math.abs(got - want) / want; if (e > tol) fail++; console.log(e <= tol ? 'OK  ' : 'FAIL', n, got, 'vs', want); };
const P = id => TF.compute(Object.assign({}, TF.DEFAULTS, TF.PRESETS.find(p => p.id === id).cfg));
ok('GPT-2 small params', P('gpt2').total, 124439808, 1e-9);
ok('GPT-2 XL params', P('gpt2xl').total, 1557611200, 1e-9);
ok('GPT-2 XL KV/token (300 KiB)', P('gpt2xl').kvPerTok, 300 * 1024, 1e-9);
ok('Llama 3 8B params', P('llama8').total, 8030261248, 1e-9);
ok('Llama 3 8B KV/token (128 KiB)', P('llama8').kvPerTok, 128 * 1024, 1e-9);
ok('Qwen3 0.6B params', P('qwen06').total, 596049920, 1e-3);
ok('Qwen3 0.6B KV/token (112 KiB)', P('qwen06').kvPerTok, 112 * 1024, 1e-9);
ok('DeepSeek V3-style total', P('dsv3').total, 671e9, 0.06);
ok('DeepSeek V3-style active', P('dsv3').active, 37e9, 0.2);
ok('DeepSeek V3-style KV/token (68.6 KiB)', P('dsv3').kvPerTok, 68.6 * 1024, 0.01);
for (const p of TF.PRESETS) { const r = P(p.id), cap = TF.capabilities(r), hw = TF.hardware(r), tr = TF.training(r);
  console.log(p.name.padEnd(16), TF.fmtNum(r.total).padEnd(7), 'act', TF.fmtNum(r.active).padEnd(7), TF.fmtBytes(r.weightsBytes).padEnd(9), cap.tier.name.padEnd(28), cap.scores.map(s => Math.round(s[1] * 100)).join(' '), '|', hw.map(h => h.fits ? Math.round(h.tps) : 'x').join(' '), '| $' + TF.fmtNum(tr.usd), r.warnings.length); }
let worst = 0, bad = [];
for (const m of GALLERY) { const c = TF.remix(m), r = TF.compute(c); const e = Math.abs(r.total - m.params) / m.params; const ea = m.active ? Math.abs(r.active - m.active) / m.active : 0;
  if (!isFinite(r.total) || r.warnings.some(w => /divisible|grupos|par\./.test(w))) { fail++; console.log('FAIL remix', m.slug, r.warnings); }
  if (e > 0.25 || ea > 0.25) bad.push(m.slug + ' ' + TF.fmtNum(r.total) + '/' + TF.fmtNum(m.params) + ' act ' + TF.fmtNum(r.active) + '/' + TF.fmtNum(m.active) + ' d=' + c.d + ' E=' + c.experts); worst = Math.max(worst, e); }
console.log('remix peor error total', worst.toFixed(3), 'fuera de 25%:', bad.length); bad.forEach(b => console.log('  ', b));
console.log(fail ? fail + ' FALLOS' : 'TODO OK'); process.exit(fail ? 1 : 0);
