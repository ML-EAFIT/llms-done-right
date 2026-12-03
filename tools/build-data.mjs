// Genera src/data/galeria.json a partir de las fichas de la LLM Architecture Gallery (Sebastian Raschka).
// uso: node tools/build-data.mjs FICHAS.txt
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(process.argv[2], 'utf8');
const rest = fs.readFileSync(__dirname + '/rest.txt', 'utf8').trim().split('\n');

const MIX = `amazon-ergo-1-1t-a55b sw48 full16
dr-tulu2-4b linear24 full8
olmicro-2-7b linear24 full6
gigachat-4-708b-a41b linear48 sparse16
glm-5-4 sparse106
inkling-2-mini sw40 full8
tencent-hy4-770b-a49b sparse78
olala-v1-0-mini-7a1b mamba29 full7
marin-mochi-535b-a23b sw36 full12
datology-xl-30b-a3b full48
tencent-hy4-flash-220b-a12b sw30 sparse12
inkling-2-small sw40 full8
nous-research-arete-27b linear48 full16
ernie-5-5-flash-base comp37 sparse6
kimi-k3-1-pro linear69 sparse24
longcat-2-5-1-6t-a48b sparse76
mistral-large-4 sparse72
lfm3-1-7b conv13 sw5 full6
nanbeige-4-3-33b full52
domyn-edge-3-93b sw24 full12
minimax-m3-1-flash-428b sparse60
recursive-flint-40b-a2-5b sw35 full14
dory1-0-4b sw42 full14
reflection-beam-501b sw43 full9
muse-spark-open-816b-a42b sw46 full16
nemotron-3-5-super-vl-120b-a12b mamba40 full8
ling-3-1-flash linear63 mla9
kolibri-1-78b sw40 full10
naive-n0-5-flash-309b sw39 sparse9
ember-1 linear69 mla24
aliceai-foundation-80b-a3b-base linear36 full12
xiaomi-mimo-v2-6-flash-rl-309b sw39 full9
xiaomi-mimo-v2-6-pro-rl-1-02t sw60 full10
step-5-preview-600b sw69 sparse23
deepseek-v4-1-flash sw2 comp38
tencent-hy4-preview-770b-a49b sparse78
glm-5-3-flash linear34 sparse11
qwen3-8-flash-next-125b-a6b linear36 sparse12
ornith-1-5-35b-a3b linear30 full10
qwen3-8-27b linear48 full16
nemotron-3-5-lightning-30b-a3b mamba23 full6
muse-glimmer-30b sw39 full13
ling-3-0-flash linear35 mla7
kimi-k3 linear69 mla24
instella-moe-16b-a3b mla27
solar-open-2 linear36 full12
antares-1b full40
laguna-s-2-1 sw36 full12
motif-3-beta sw39 full14
nanbeige-4-2-3b full44
btl-3-27b linear48 full16
inkling sw55 full11
soofi-s-30b-a3b mamba23 full6
laguna-xs-2-1 sw30 full10
glm-5-2 sparse78
vibethinker-3b full36
minimax-m3-428b full3 sparse57
kimi-k2-7-code mla61
north-mini-code-30b-a3b sw36 full13
nemotron-3-ultra-550b-a55b mamba48 full12
gemma-4-12b sw40 full8
jetbrains-mellum2-thinking-12b-a2-5b sw21 full7
lfm2-5-1-2b conv10 full6
lfm2-5-350m conv10 full6
lfm2-5-8b-a1b conv18 full6
command-a-218b-a25b sw24 full8
zaya1-8b comp40
granite-4-1-30b full64
laguna-xs-2 sw30 full10
deepseek-v4-flash sw2 comp41
deepseek-v4-pro comp61
ling-2-6-1t linear70 mla10
tencent-hy3-preview-295b-a21b full80
qwen3-6-27b linear48 full16
xiaomi-mimo-v2-5-310b sw39 full9
xiaomi-mimo-v2-5-pro-1-02t sw60 full10
kimi-k2-6 mla61
qwen3-6-35b-a3b linear30 full10
gpt-2-xl-1-5b full48
llama-3-8b full32
llama-3-2-1b full16
olmo-2-7b full32
deepseek-v3 mla61
deepseek-r1 mla61
gemma-3-27b sw52 full10
mistral-small-3-1-24b full40
llama-4-maverick sw36 full12
qwen3-0-6b full28
qwen3-235b-a22b full94
qwen3-30b-a3b full48
qwen3-32b full64
qwen3-4b full36
qwen3-8b full36
smollm3-3b full36
kimi-k2 mla61
glm-4-5-355b full92
gpt-oss-120b sw18 full18
gpt-oss-20b sw12 full12
gemma-3-270m sw15 full3
grok-2-5-270b full64
qwen3-next-80b-a3b linear36 full12
minimax-m2-230b full62
kimi-linear-48b-a3b linear20 mla7
olmo-3-32b sw48 full16
olmo-3-7b sw24 full8
deepseek-v3-2 sparse61
mistral-large-3 mla61
nemotron-3-nano-30b-a3b mamba23 full6
xiaomi-mimo-v2-flash-309b sw39 full9
glm-4-7-355b full92
arcee-ai-trinity-large-400b sw45 full15
glm-5-744b sparse78
nemotron-3-super-120b-a12b mamba40 full8
gemma-4-31b sw50 full10
gemma-4-26b-a4b sw25 full5
llama-3-2-3b full28
qwen3-coder-flash-30b-a3b full48
kimi-k2-5 mla61
step-3-5-flash-196b sw33 full12
nanbeige-4-1-3b full32
minimax-m2-5-230b full62
tiny-aya-3-35b sw27 full9
ling-2-5-1t linear70 mla10
qwen3-5-397b linear45 full15
sarvam-30b full19
sarvam-105b mla32
phi-4 full40
xlstm-7b lstm32
glm-4-5-air full46
ouro-thinking-2-6b full192
intellect-3 full46
longcat-flash-lite-68-5b-a3b mla28
mistral-small-4 mla36
nemotron-3-nano-4b mamba21 full4
minimax-m2-7-230b full62
gemma-4-e2b sw28 full7
gemma-4-e4b sw35 full7
glm-5-1 sparse78`.split('\n').reduce((o, l) => { const p = l.trim().split(/\s+/); o[p[0]] = p.slice(1).map(s => { const m = s.match(/^([a-z]+)(\d+)$/); return [m[1], +m[2]]; }); return o; }, {});

const CC = { 'Meta':'US','Ai2':'US','DeepSeek':'CN','Google':'US','Mistral AI':'FR','Alibaba Cloud':'CN','Hugging Face':'US','Moonshot AI':'CN','Z.ai':'CN','OpenAI':'US','xAI':'US','MiniMax':'CN','NVIDIA':'US','Xiaomi':'CN','Arcee AI':'US','StepFun':'CN','BOSS Zhipin':'CN','Cohere':'CA','InclusionAI':'CN','Sarvam AI':'IN','Microsoft':'US','NXAI':'AT','ByteDance':'CN','Prime Intellect':'US','Meituan':'CN' };

function num(s, re) {
  const m = s.match(re); if (!m) return null;
  const v = parseFloat(m[1].replace(/,/g, ''));
  return v * { K: 1e3, k: 1e3, M: 1e6, B: 1e9, T: 1e12 }[m[2]];
}
function ctxNum(s) {
  const m = s.match(/([\d][\d,.]*)\s*([KkM])?/); if (!m) return null;
  return parseFloat(m[1].replace(/,/g, '')) * (m[2] ? { K: 1024, k: 1024, M: 1048576 }[m[2]] : 1);
}
function clean(s) { s = (s || '').trim(); return (s === '-' || /^not listed$/i.test(s) || s === 'N/A') ? '' : s; }

const models = [];
function add(o) {
  o.params = num(o.scale, /~?([\d.]+)\s*([MBT])\b/);
  o.active = num(o.scale, /([\d.]+)\s*([MBT])\s*(?:unique |non-embedding )?active/) || null;
  o.ctxN = ctxNum(o.context);
  o.mix = MIX[o.slug];
  if (!o.mix) throw new Error('sin mix: ' + o.slug);
  if (!o.params) throw new Error('sin params: ' + o.slug);
  o.layers = o.mix.reduce((a, b) => a + b[1], 0);
  const d = o.decoder.toLowerCase();
  o.family = /recurrent/.test(d) ? 'rec' : /hybrid/.test(d) ? 'hyb' : /moe|sparse/.test(d) ? 'moe' : 'dense';
  o.moe = /moe|sparse/.test(d);
  models.push(o);
}

// 1) Fichas leídas de la página principal
const blocks = src.split(/\n(?=\d+\. )/).filter(b => /^\d+\. .*\|.*\|\s*\d{4}-\d\d-\d\d\s*\|/.test(b));
for (const b of blocks) {
  const L = b.split('\n').map(s => s.trim());
  const h = L[0].replace(/^\d+\.\s*/, '').split('|').map(s => s.trim());
  const om = h[1].match(/^(.*)\s\((\w\w)\)$/);
  const l2 = L[1].replace(/^- /, '').split(' | ');
  const l3 = L[2].replace(/^- /, '').split(' | ');
  const notes = (L.find(s => s.startsWith('- Notes:')) || '').replace('- Notes: ', '');
  const tg = (L.find(s => s.startsWith('- Tags:')) || '').replace('- Tags: ', '').split(' | ');
  const repo = (tg[1] || '').match(/([\w.-]+\/[\w.-]+)\s*$/);
  const rep = (tg[2] || '').match(/https?:\/\/\S+/);
  add({ slug: h[3], name: h[0], org: om[1], cc: om[2], date: h[2], scale: l2[0], context: clean(l2[1]), vocab: clean(l2[2]),
    license: clean(l2[3]), decoder: l2[4], attention: l3[0], layerMix: l3[1], kv: clean(l3[2]).replace(/, (?=[A-Z][a-z ]+$)/, ' · '), note: notes,
    tags: tg[0].split(',').map(s => s.trim()).filter(Boolean), hf: repo && !/no config/.test(tg[1]) ? repo[1] : '', report: rep ? rep[0] : '' });
}
// 2) Fichas individuales
for (const line of rest) {
  const f = line.split('|');
  if (f.length !== 15) throw new Error('campos: ' + line);
  let name = f[1];
  const m = name.match(/^(.*?)\s+((?:\d[\d.]*[MBT](?:-A[\d.]+B)?)|E\dB)$/);
  if (m && !/\(/.test(name)) name = m[1] + ' (' + m[2] + ')';
  add({ slug: f[0], name, org: f[2], cc: f[3] === '-' ? (CC[f[2]] || '') : f[3], date: f[4], scale: f[5], context: clean(f[6]), vocab: clean(f[7]),
    license: clean(f[8]), decoder: f[9], attention: f[10], layerMix: f[11], kv: clean(f[12]), note: f[13],
    tags: f[14].split(',').map(s => s.trim()).filter(Boolean), hf: '', report: '' });
}
models.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.name.localeCompare(b.name));
const slugs = new Set(models.map(m => m.slug));
if (slugs.size !== models.length) throw new Error('duplicados');
// Una ficha por línea para que los diffs se puedan leer. Orden cronológico.
fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'galeria.json'),
  JSON.stringify(models).replace(/\},\{"slug"/g, '},\n{"slug"') + '\n');
console.log(models.length, 'modelos');
const fam = {}; models.forEach(m => fam[m.family] = (fam[m.family] || 0) + 1); console.log(fam);
console.log(models.filter(m => !m.cc).map(m => m.org));
console.log(models.slice(0, 3).map(m => [m.name, m.params, m.active, m.ctxN, m.layers].join(' ')), models.filter(m=>!m.ctxN).map(m=>m.slug));
console.log(models.filter(m => m.moe && !m.active).map(m => m.slug + ' ' + m.scale));
