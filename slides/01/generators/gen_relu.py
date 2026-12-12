#!/usr/bin/env python3
"""Diapos sobre ReLU: por qué funciona, neuronas muertas, variantes y tabla comparativa. Escribe en src/."""
import sys, json, os, shutil
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
REF_GLOROT = 'Glorot, X., Bordes, A. y Bengio, Y. (2011). Deep sparse rectifier neural networks. <i>Proceedings of AISTATS</i>, 15, 315–323.'
REF_NAS17 = 'Naskręcki, B. (s. f.). Activation functions and the vanishing gradient. En <i>Classical Foundations of Artificial Neural Networks</i>. bnaskrecki.faculty.wmi.amu.edu.pl/nnets'

def out(slug, title, body, js, ref):
    global REF
    REF = ref
    page(99, title, body, js)
    shutil.move('diapo99.html', f'src/{slug}.html')

# ---------- Por qué funciona ReLU: líneas por profundidad ----------
G = json.load(open('gradnorm.json'))
CH = r'''
const DEP=["3","5","10","20"],OP={"3":.35,"5":.55,"10":.78,"20":1},WD={"3":2.5,"5":3,"10":3.5,"20":4.5};
const sup=e=>"10"+(e<0?"⁻":"")+String(Math.abs(e)).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
function chart(id,key,col){const W=680,HH=440,pl=64,pr=16,pb=46,lo=-14,hi=0.5,X=l=>pl+(l-1)/19*(W-pl-pr),Y=v=>10+(hi-Math.log10(v))/(hi-lo)*(HH-pb-10);
 let s="";for(let e=-14;e<=0;e+=2){s+=`<line x1="${pl}" y1="${Y(10**e)}" x2="${W-pr}" y2="${Y(10**e)}" stroke="${INK}" stroke-opacity="${e==0?.25:.07}"/><text x="${pl-10}" y="${Y(10**e)+5}" text-anchor="end" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".6">${sup(e)}</text>`}
 [1,5,10,15,20].forEach(l=>s+=`<text x="${X(l)}" y="${HH-pb+24}" text-anchor="middle" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".6">${l}</text>`);
 s+=`<text x="${(pl+W-pr)/2}" y="${HH-2}" text-anchor="middle" font-family="Anton" font-size="15" letter-spacing="2" fill="${INK}" fill-opacity=".6">CAPA, DE LA ENTRADA A LA SALIDA</text>`;
 DEP.forEach(d=>{const a=GN[key][d],n=a.length,xs=a.map((v,i)=>X(i+1));let p="";a.forEach((v,i)=>p+=(i?"L":"M")+xs[i].toFixed(1)+" "+Y(v).toFixed(1));
  s+=`<path d="${p}" fill="none" stroke="${col}" stroke-opacity="${OP[d]}" stroke-width="${WD[d]}"/>`;a.forEach((v,i)=>s+=`<circle cx="${xs[i]}" cy="${Y(v)}" r="4" fill="${col}" fill-opacity="${OP[d]}"/>`);
  const y0=Y(a[0]);s+=`<text x="${xs[0]-10}" y="${y0+5}" text-anchor="end" font-family="Anton" font-size="15" fill="${col}" fill-opacity="${OP[d]}"></text>`;});
 return s}'''
out('porque_relu', 'POR QUÉ <span>FUNCIONA RELU</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1000px" class="blk"><div class="lbl" style="color:#1A1A1A">SIGMOIDE CONTRA RELU, NORMA DEL GRADIENTE EN CADA CAPA</div><svg id="a" width="1000" height="500" style="display:block;margin-top:6px"></svg></div>
<div style="position:absolute;left:1150px;top:236px;width:354px;height:540px;display:flex;flex-direction:column;justify-content:space-between">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">PRIMERA CAPA DE UNA RED DE 20</div></div>
 <div><div class="lbl" style="color:#1A1A1A">SIGMOIDE</div><div style="font-family:Anton;font-size:86px;line-height:1" id="vs"></div></div>
 <div><div class="lbl">RELU</div><div style="font-family:Anton;font-size:86px;line-height:1;color:#E63027" id="vr"></div></div>
 <div style="font-size:18px;opacity:.75;line-height:1.35" id="tx"></div>
</div>''',
 'const GN=' + json.dumps(G) + ';' + r'''
const DEP=["3","5","10","20"],OP={"3":.35,"5":.55,"10":.78,"20":1},WD={"3":2.5,"5":3,"10":3.5,"20":4.5};
const sup=e=>"10"+(e<0?"⁻":"")+String(Math.abs(e)).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
{const W=1000,HH=500,pl=64,pr=20,pb=46,lo=-14,hi=0.6,X=l=>pl+100+(l-1)/19*(W-pl-pr-100),Y=v=>10+(hi-Math.log10(v))/(hi-lo)*(HH-pb-10);
 let s="";for(let e=-14;e<=0;e+=2){s+=`<line x1="${pl}" y1="${Y(10**e)}" x2="${W-pr}" y2="${Y(10**e)}" stroke="${INK}" stroke-opacity="${e==0?.25:.07}"/><text x="${pl-10}" y="${Y(10**e)+5}" text-anchor="end" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".6">${sup(e)}</text>`}
 [1,5,10,15,20].forEach(l=>s+=`<text x="${X(l)}" y="${HH-pb+24}" text-anchor="middle" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".6">${l}</text>`);
 s+=`<text x="${(pl+W)/2}" y="${HH-2}" text-anchor="middle" font-family="Anton" font-size="15" letter-spacing="2" fill="${INK}" fill-opacity=".6">CAPA, DE LA ENTRADA A LA SALIDA</text>`;
 const line=(a,col,op,w)=>{let p="";a.forEach((v,i)=>p+=(i?"L":"M")+X(i+1).toFixed(1)+" "+Y(v).toFixed(1));let r=`<path d="${p}" fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}"/>`;a.forEach((v,i)=>r+=`<circle cx="${X(i+1)}" cy="${Y(v)}" r="3.5" fill="${col}" fill-opacity="${op}"/>`);return r};
 DEP.forEach(d=>{s+=line(GN.sigmoid[d],INK,OP[d],WD[d]);const v=GN.sigmoid[d][0];s+=`<text x="${X(1)-12}" y="${Y(v)+6}" text-anchor="end" font-family="Anton" font-size="16" letter-spacing="1" fill="${INK}" fill-opacity="${OP[d]}">${d} CAPAS</text>`});
 DEP.forEach(d=>s+=line(GN.relu[d],RED,OP[d],WD[d]));
 s+=`<text x="${X(20)}" y="${Y(1)-12}" text-anchor="end" font-family="Anton" font-size="20" letter-spacing="2" fill="${RED}">RELU, TODAS LAS PROFUNDIDADES</text>`;
 document.getElementById("a").innerHTML=s}
const fs=v=>{const e=Math.floor(Math.log10(v));return sup(e)},a=GN.sigmoid["20"][0],b=GN.relu["20"][0];
document.getElementById("vs").textContent=fs(a);document.getElementById("vr").textContent=b.toFixed(2).replace(".",",");
document.getElementById("tx").textContent=`Con sigmoide, a la primera capa llega un gradiente ${sup(Math.round(Math.log10(b/a)))} veces más pequeño.`;''', REF_GLOROT)

# ---------- 10 capas: barras ----------
out('relu_barras', 'POR QUÉ <span>FUNCIONA RELU</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px" class="blk red"><div class="lbl">NORMA DEL GRADIENTE EN CADA CAPA DE UNA RED DE 10 CAPAS, ESCALA LOGARÍTMICA</div><svg id="c" width="1408" height="470" style="display:block;margin-top:6px"></svg></div>
<div style="position:absolute;left:96px;top:780px;display:flex;gap:30px;font-size:17px;align-items:center">
 <span style="display:flex;align-items:center;gap:10px"><svg width="26" height="18"><rect width="26" height="18" fill="#1A1A1A" fill-opacity=".8"/></svg>Sigmoide</span>
 <span style="display:flex;align-items:center;gap:10px"><svg width="26" height="18"><rect width="26" height="18" fill="#E63027"/></svg>ReLU</span></div>''',
 'const GN=' + json.dumps(G) + ';' + r'''
{const W=1408,HH=470,pl=70,pb=50,lo=-8,hi=0,Y=v=>10+(hi-Math.log10(v))/(hi-lo)*(HH-pb-10),sg=GN.sigmoid["10"],rl=GN.relu["10"],n=sg.length,gw=(W-pl-20)/n,bw=gw*0.34;
 const sup=e=>"10"+(e<0?"⁻":"")+String(Math.abs(e)).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
 let s="";for(let e=lo;e<=hi;e++){s+=`<line x1="${pl}" y1="${Y(10**e)}" x2="${W-20}" y2="${Y(10**e)}" stroke="${INK}" stroke-opacity="${e==lo?.4:.07}"/><text x="${pl-12}" y="${Y(10**e)+5}" text-anchor="end" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".6">${sup(e)}</text>`}
 const fmt=v=>v>=0.01?v.toFixed(2).replace(".",","):sup(Math.floor(Math.log10(v)));
 for(let i=0;i<n;i++){const x=pl+i*gw+gw*0.13;
  s+=`<rect x="${x}" y="${Y(sg[i])}" width="${bw}" height="${Y(10**lo)-Y(sg[i])}" fill="${INK}" fill-opacity=".8"/>`;
  s+=`<rect x="${x+bw+4}" y="${Y(rl[i])}" width="${bw}" height="${Y(10**lo)-Y(rl[i])}" fill="${RED}"/>`;
  s+=`<text x="${x+bw/2}" y="${Y(sg[i])-8}" text-anchor="middle" font-family="DejaVu Sans" font-size="12" fill="${INK}">${fmt(sg[i])}</text>`;
  s+=`<text x="${x+bw+4+bw/2}" y="${Y(rl[i])-8}" text-anchor="middle" font-family="DejaVu Sans" font-size="12" fill="${RED}">${fmt(rl[i])}</text>`;
  s+=`<text x="${x+bw+2}" y="${HH-pb+24}" text-anchor="middle" font-family="Anton" font-size="16" letter-spacing="1" fill="${INK}" fill-opacity=".7">${i+1}</text>`}
 s+=`<text x="${(pl+W)/2}" y="${HH-2}" text-anchor="middle" font-family="Anton" font-size="15" letter-spacing="2" fill="${INK}" fill-opacity=".6">CAPA, 1 ES LA MÁS CERCANA A LA ENTRADA</text>`;
 document.getElementById("c").innerHTML=s}''', REF_GLOROT)

# ---------- Neuronas muertas ----------
DM = json.load(open('dead_masks.json'))
out('neuronas_muertas', 'UNA NEURONA MUERTA <span>NO REVIVE</span>', '''
<div style="position:absolute;left:96px;top:300px;width:1408px" class="blk red"><div class="lbl">EL CICLO DE UNA NEURONA MUERTA</div><svg id="c" width="1408" height="150" style="display:block;margin-top:6px"></svg></div>
<div style="position:absolute;left:96px;top:620px;display:flex;gap:14px;align-items:center">
 <span class="lbl" style="color:#1A1A1A;margin-right:8px">CAUSAS</span><span class="tag bad">TASA DE APRENDIZAJE GRANDE</span><span class="tag bad">MALA INICIALIZACIÓN</span>
 <span class="lbl" style="color:#1A1A1A;margin:0 8px 0 30px">SOLUCIONES</span><span class="tag good">LEAKY RELU</span><span class="tag good">INICIALIZACIÓN HE</span></div>''',
 'const DM=' + json.dumps(DM) + ';' + r'''
{const B=[["z < 0","para todos los ejemplos"],["SALIDA 0","ReLU(z) = 0"],["GRADIENTE 0","ReLU′(z) = 0"],["PESOS QUIETOS","no hay actualización"]],W=1404,bw=270,gap=(W-4*bw)/3;let s=`<defs><marker id="ak" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${RED}"/></marker></defs>`;
 B.forEach(([t,sub],i)=>{const x=2+i*(bw+gap);s+=`<rect x="${x}" y="10" width="${bw}" height="80" rx="10" fill="${i==2?RED:PAPER}" stroke="${i==2?RED:INK}" stroke-width="3"/><text x="${x+bw/2}" y="48" text-anchor="middle" font-family="Anton" font-size="28" letter-spacing="1" fill="${i==2?'#fff':INK}">${t}</text><text x="${x+bw/2}" y="74" text-anchor="middle" font-family="DejaVu Sans" font-size="15" fill="${i==2?'#fff':INK}" fill-opacity=".8">${sub}</text>`;
  if(i<3)s+=`<line x1="${x+bw+8}" y1="50" x2="${x+bw+gap-8}" y2="50" stroke="${INK}" stroke-width="3" marker-end="url(#ak)"/>`});
 const xe=2+3*(bw+gap)+bw/2,xs=2+bw/2;s+=`<path d="M${xe} 92 L${xe} 130 L${xs} 130 L${xs} 98" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#ar)"/>`;
 s+=`<rect x="${(xs+xe)/2-110}" y="116" width="220" height="28" fill="${PAPER}"/><text x="${(xs+xe)/2}" y="137" text-anchor="middle" font-family="Anton" font-size="18" letter-spacing="2" fill="${RED}">Y z SIGUE NEGATIVO</text>`;
 document.getElementById("c").innerHTML=s}''', REF_NAS17)

# ---------- Variantes de ReLU ----------
out('variantes_relu', 'VARIANTES <span>DE RELU</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px;display:grid;grid-template-columns:repeat(3,1fr);gap:30px">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">LEAKY RELU, 2013</div><svg id="a" width="440" height="300" style="display:block;margin-top:6px"></svg><div class="eq" style="font-size:24px;text-align:center" data-tex="\\max(\\alpha z,\\, z), \\;\\; \\alpha = 0{,}01"></div></div>
 <div class="blk"><div class="lbl" style="color:#1A1A1A">ELU, 2015</div><svg id="b" width="440" height="300" style="display:block;margin-top:6px"></svg><div class="eq" style="font-size:24px;text-align:center" data-tex="\\begin{cases} z & z>0 \\\\ \\alpha\\,(e^{z}-1) & z\\le 0\\end{cases}"></div></div>
 <div class="blk red"><div class="lbl">GELU, 2016</div><svg id="c" width="440" height="300" style="display:block;margin-top:6px"></svg><div class="eq" style="font-size:24px;text-align:center" data-tex="z\\,\\Phi(z)"></div></div>
</div>''', r'''
const erf=x=>{const t=1/(1+0.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return x>=0?y:-y};
const F={a:z=>z>0?z:0.08*z,b:z=>z>0?z:Math.exp(z)-1,c:z=>0.5*z*(1+erf(z/Math.SQRT2))};
Object.entries(F).forEach(([id,f])=>{const W=440,HH=300,X=z=>W/2+z*(W/2-16)/4,Y=v=>HH*0.62-v*(HH*0.55)/4;
 let s=`<rect width="${W}" height="${HH}" fill="${INK}" fill-opacity=".03"/><line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="${INK}" stroke-opacity=".35"/><line x1="${X(0)}" y1="0" x2="${X(0)}" y2="${HH}" stroke="${INK}" stroke-opacity=".35"/>`;
 let r="",p="";for(let i=0;i<=200;i++){const z=-4+8*i/200;r+=(i?"L":"M")+X(z).toFixed(1)+" "+Y(Math.max(0,z)).toFixed(1);p+=(i?"L":"M")+X(z).toFixed(1)+" "+Y(f(z)).toFixed(1)}
 s+=`<path d="${r}" fill="none" stroke="${INK}" stroke-opacity=".3" stroke-width="3" stroke-dasharray="7 6"/><path d="${p}" fill="none" stroke="${id=="c"?RED:INK}" stroke-width="5"/>`;
 document.getElementById(id).innerHTML=s});''', 'Maas, A. L., Hannun, A. Y. y Ng, A. Y. (2013). Rectifier nonlinearities improve neural network acoustic models. <i>ICML Workshop</i>. Clevert y otros (2015). Hendrycks y Gimpel (2016).')

# ---------- Tabla comparativa ----------
ROWS = [('SIGMOIDE', '\\dfrac{1}{1+e^{-z}}', '(0,\\,1)', '0,25', 'Suave, se lee como probabilidad', 'Se desvanece, no centrada en cero'),
        ('TANH', '\\tanh(z)', '(-1,\\,1)', '1', 'Centrada en cero', 'También se satura'),
        ('RELU', '\\max(0,\\,z)', '[0,\\,\\infty)', '1', 'No se satura si z > 0, rápida', 'Neuronas muertas'),
        ('LEAKY RELU', '\\max(\\alpha z,\\,z)', '(-\\infty,\\,\\infty)', '1', 'Sin neuronas muertas', 'Un hiperparámetro más'),
        ('ELU', 'z \\;\\text{o}\\; \\alpha(e^{z}-1)', '(-\\alpha,\\,\\infty)', '1', 'Suave, media cerca de cero', 'Más lenta por la exponencial'),
        ('GELU', 'z\\,\\Phi(z)', '\\approx(-0{,}17,\\,\\infty)', '\\approx 1{,}13', 'Suave, estándar en Transformers', 'Más costosa de calcular')]
rows = ''.join(f'<tr class="{"hl" if n=="GELU" else ""}"><td class="nm">{n}</td><td><span data-tex="{f}"></span></td><td><span data-tex="{r}"></span></td><td class="mx">{"<span data-tex=\"" + d + "\"></span>" if "\\" in d else d}</td><td>{p}</td><td class="con">{c}</td></tr>' for n, f, r, d, p, c in ROWS)
out('tabla_activaciones', 'COMPARACIÓN <span>DE ACTIVACIONES</span>', f'''
<style>
table{{position:absolute;left:96px;top:240px;width:1408px;border-collapse:collapse;font-size:19px}}
th{{font-family:Anton;font-weight:400;font-size:19px;letter-spacing:2px;text-align:left;padding:10px 14px;border-bottom:4px solid #1A1A1A}}
td{{padding:14px;border-bottom:1px solid rgba(26,26,26,.15);vertical-align:middle}}
td.nm{{font-family:Anton;font-size:24px;letter-spacing:1px}} td.mx{{font-family:Anton;font-size:24px;color:#E63027}} td.con{{color:#E63027}}
tr.hl{{background:rgba(230,48,39,.08)}}
</style>
<table><tr><th>NOMBRE</th><th>FUNCIÓN</th><th>RANGO</th><th>DERIVADA MÁX.</th><th>A FAVOR</th><th>EN CONTRA</th></tr>{rows}</table>''', '', REF_NAS17)
print('ok')
