#!/usr/bin/env python3
"""Técnicas contra el desvanecimiento (41 a 43) y síntesis (47 a 49)."""
import sys, json
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))

REF_HE = 'He, K., Zhang, X., Ren, S. y Sun, J. (2016). Deep residual learning for image recognition. <i>Proceedings of CVPR</i>, 770–778.'
REF_BN = 'Ioffe, S. y Szegedy, C. (2015). Batch normalization. Accelerating deep network training by reducing internal covariate shift. <i>Proceedings of ICML</i>, 448–456.'
REF_XAV = 'Glorot, X. y Bengio, Y. (2010). Understanding the difficulty of training deep feedforward neural networks. <i>Proceedings of AISTATS</i>, 9, 249–256.'
REF_N20 = 'Naskręcki, B. (s. f.). <i>Classical Foundations of Artificial Neural Networks</i>, cap. 20. bnaskrecki.faculty.wmi.amu.edu.pl/nnets'

CARD = '''.card{background:#1A1A1A;color:#F3EDE2;padding:28px 30px;display:flex;flex-direction:column}
.card .y{font-family:Anton;font-size:22px;letter-spacing:2px;color:#E63027}
.card b{font-family:Anton;font-weight:400;font-size:36px;line-height:1.05;margin-top:10px}
.card span{font-size:18px;margin-top:12px;opacity:.85;line-height:1.35}
.card.red{background:#E63027}.card.red .y{color:#1A1A1A}'''


def pg(num, title, body, js='', css='', ref=REF_N20, year=None):
    global REF
    REF = ref
    if year: body = f'<div class="year">{year}</div>' + body
    if css: body = f'<style>{css}</style>' + body
    page(num, title, body, js)


# ---------- 41. Conexiones residuales ----------
pg(40, 'CONEXIONES <span>RESIDUALES</span>', '''
<div style="position:absolute;left:96px;top:240px;width:760px" class="blk"><div class="lbl" style="color:#1A1A1A">UN ATAJO ALREDEDOR DE LA CAPA</div><svg id="d" width="760" height="460" style="display:block;margin-top:6px"></svg></div>
<div style="position:absolute;left:920px;top:240px;width:584px;height:520px;display:flex;flex-direction:column;justify-content:space-between">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">EN VEZ DE</div><div class="eq" data-tex="a^{(l)} = \\sigma\\big(z^{(l)}\\big)"></div></div>
 <div class="blk red"><div class="lbl">SE USA</div><div class="eq" data-tex="a^{(l)} = \\sigma\\big(z^{(l)}\\big) + a^{(l-1)}"></div></div>
 <div class="blk red"><div class="lbl">EL GRADIENTE SIEMPRE TIENE UN CAMINO DIRECTO</div><div class="eq" data-tex="\\dfrac{\\partial a^{(l)}}{\\partial a^{(l-1)}} = \\sigma'\\big(z^{(l)}\\big)\\,W^{(l)} + \\textcolor{#E63027}{I}"></div></div>
 <div class="blk" style="margin-bottom:0"><div class="lbl" style="color:#1A1A1A">PERMITIÓ ENTRENAR</div><div class="val" style="color:#E63027">MÁS DE 100 CAPAS</div></div>
</div>''', js=r'''
let s=`<defs><marker id="ak" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${RED}"/></marker></defs>`;
const y=300;
const node=(x,t,red)=>`<circle cx="${x}" cy="${y}" r="42" fill="${red?RED:PAPER}" stroke="${red?RED:INK}" stroke-width="3.5"/><text x="${x}" y="${y+9}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="24" fill="${red?'#fff':INK}">${t}</text>`;
const box=(x,t)=>`<rect x="${x-80}" y="${y-48}" width="160" height="96" rx="12" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/><text x="${x}" y="${y+10}" text-anchor="middle" font-family="Anton" font-size="28" letter-spacing="1" fill="${INK}">${t}</text>`;
s+=`<line x1="112" y1="${y}" x2="226" y2="${y}" stroke="${INK}" stroke-width="3.5" marker-end="url(#ak)"/>`;
s+=`<line x1="390" y1="${y}" x2="528" y2="${y}" stroke="${INK}" stroke-width="3.5" marker-end="url(#ak)"/>`;
s+=`<line x1="612" y1="${y}" x2="700" y2="${y}" stroke="${INK}" stroke-width="3.5" marker-end="url(#ak)"/>`;
s+=`<path d="M 150 ${y} C 150 120, 570 120, 570 ${y-44}" fill="none" stroke="${RED}" stroke-width="4" marker-end="url(#ar)"/>`;
s+=`<text x="360" y="70" text-anchor="middle" font-family="Anton" font-size="22" letter-spacing="2" fill="${RED}">IDENTIDAD</text><text x="360" y="100" text-anchor="middle" font-family="DejaVu Sans" font-size="17" fill="${RED}">deja pasar el gradiente intacto</text>`;
s+=node(70,"a⁽ˡ⁻¹⁾")+box(310,"CAPA σ")+`<circle cx="570" cy="${y}" r="40" fill="${RED}"/><text x="570" y="${y+16}" text-anchor="middle" font-family="Anton" font-size="46" fill="#fff">+</text>`;
s+=`<text x="706" y="${y-24}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="26" fill="${INK}">a⁽ˡ⁾</text>`;
s+=`<text x="310" y="${y+110}" text-anchor="middle" font-family="DejaVu Sans" font-size="18" fill="${INK}" fill-opacity=".7">puede atenuar el gradiente</text>`;
document.getElementById("d").innerHTML=s;''', ref=REF_HE, year='He y otros, 2015')

# ---------- 42. Batch normalization ----------
pg(40, 'BATCH <span>NORMALIZATION</span>', '''
<div style="position:absolute;left:96px;top:240px;width:820px" class="blk"><div class="lbl" style="color:#1A1A1A">DÓNDE CAEN LAS ENTRADAS DE UNA SIGMOIDE</div><svg id="p" width="820" height="440" style="display:block;margin-top:6px"></svg></div>
<div style="position:absolute;left:980px;top:240px;width:524px;height:520px;display:flex;flex-direction:column;justify-content:space-between">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">MEDIA Y VARIANZA DEL LOTE</div><div class="eq" style="font-size:26px" data-tex="\\mu_B = \\tfrac{1}{m}\\textstyle\\sum_i z_i"></div><div class="eq" style="font-size:26px" data-tex="\\sigma_B^2 = \\tfrac{1}{m}\\textstyle\\sum_i (z_i-\\mu_B)^2"></div></div>
 <div class="blk red"><div class="lbl">NORMALIZAR</div><div class="eq" data-tex="\\hat z_i = \\dfrac{z_i - \\mu_B}{\\sqrt{\\sigma_B^2 + \\varepsilon}}"></div></div>
 <div class="blk" style="margin-bottom:0"><div class="lbl" style="color:#1A1A1A">ESCALA Y DESPLAZAMIENTO APRENDIDOS</div><div class="eq" data-tex="y_i = \\gamma\\,\\hat z_i + \\beta"></div></div>
</div>
<div style="position:absolute;left:96px;top:760px;display:flex;gap:34px;font-size:17px;align-items:center">
 <span style="display:flex;align-items:center;gap:10px"><svg width="26" height="18"><rect width="26" height="18" fill="#1A1A1A" fill-opacity=".35"/></svg>Antes, en la zona saturada</span>
 <span style="display:flex;align-items:center;gap:10px"><svg width="26" height="18"><rect width="26" height="18" fill="#E63027" fill-opacity=".75"/></svg>Después de normalizar</span>
</div>''', js=r'''
let sd=3;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};const gauss=()=>Math.sqrt(-2*Math.log(rn()+1e-12))*Math.cos(2*Math.PI*rn());
const zs=[...Array(4000)].map(()=>4.2+1.6*gauss()),mu=zs.reduce((a,b)=>a+b)/zs.length,sdv=Math.sqrt(zs.reduce((a,b)=>a+(b-mu)**2,0)/zs.length),zn=zs.map(z=>(z-mu)/sdv);
const W=820,HH=440,lo=-7,hi=9,X=z=>(z-lo)/(hi-lo)*W,Y=v=>HH-40-v*(HH-80);
let s=`<rect x="0" y="0" width="${X(-2.5)}" height="${HH-40}" fill="${RED}" fill-opacity=".08"/><rect x="${X(2.5)}" y="0" width="${W-X(2.5)}" height="${HH-40}" fill="${RED}" fill-opacity=".08"/>`;
const hist=(arr,col,op)=>{const bw=0.4,c={};arr.forEach(z=>{const k=Math.floor(z/bw);c[k]=(c[k]||0)+1});const mx=Math.max(...Object.values(c));let r="";Object.entries(c).forEach(([k,v])=>{const x0=X(k*bw),x1=X((+k+1)*bw);r+=`<rect x="${x0}" y="${Y(v/mx*0.85)}" width="${x1-x0-1}" height="${Y(0)-Y(v/mx*0.85)}" fill="${col}" fill-opacity="${op}"/>`});return r};
s+=hist(zs,INK,.35)+hist(zn,RED,.75);
let p="";for(let i=0;i<=400;i++){const z=lo+(hi-lo)*i/400;p+=(i?"L":"M")+X(z).toFixed(1)+" "+Y(1/(1+Math.exp(-z))).toFixed(1)}
s+=`<path d="${p}" fill="none" stroke="${INK}" stroke-width="5"/>`;
s+=`<line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="${INK}" stroke-opacity=".4"/>`;
for(let z=-6;z<=8;z+=2)s+=`<text x="${X(z)}" y="${Y(0)+24}" text-anchor="middle" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".55">${z}</text>`;
s+=`<text x="${X(5.6)}" y="${Y(1)-16}" text-anchor="middle" font-family="Anton" font-size="20" letter-spacing="2" fill="${INK}">σ(z)</text>`;
document.getElementById("p").innerHTML=s;''', ref=REF_BN, year='Ioffe y Szegedy, 2015')

# ---------- 43. Inicialización ----------
sim = json.load(open('init_sim.json'))
pg(40, 'INICIALIZACIÓN <span>CUIDADOSA</span>', '''
<div style="position:absolute;left:96px;top:240px;width:820px" class="blk"><div class="lbl" style="color:#1A1A1A">DESVIACIÓN DE LAS ACTIVACIONES EN UNA RED DE 10 CAPAS CON TANH</div><svg id="p" width="820" height="440" style="display:block;margin-top:6px"></svg></div>
<div style="position:absolute;left:980px;top:240px;width:524px;height:520px;display:flex;flex-direction:column;justify-content:space-between">
 <div class="blk red"><div class="lbl">XAVIER, PARA SIGMOIDE Y TANH</div><div class="eq" data-tex="W_{ij} \\sim \\mathcal{N}\\!\\left(0,\\; \\dfrac{2}{n_{\\text{in}} + n_{\\text{out}}}\\right)"></div><div style="font-size:16px;opacity:.65;margin-top:8px">Glorot y Bengio, 2010</div></div>
 <div class="blk" style="margin-bottom:0"><div class="lbl" style="color:#1A1A1A">HE, PARA RELU</div><div class="eq" data-tex="W_{ij} \\sim \\mathcal{N}\\!\\left(0,\\; \\dfrac{2}{n_{\\text{in}}}\\right)"></div><div style="font-size:16px;opacity:.65;margin-top:8px">He y otros, 2015</div></div>
</div>''', js='const S=' + json.dumps(sim) + ';' + r'''
const W=820,HH=440,pl=60,pb=40,X=l=>pl+(l-1)/9*(W-pl-170),Y=v=>12+(1-v)*(HH-pb-12);
let s=`<line x1="${pl}" y1="${Y(0)}" x2="${W-170}" y2="${Y(0)}" stroke="${INK}" stroke-opacity=".4"/><line x1="${pl}" y1="${Y(0)}" x2="${pl}" y2="${Y(1)}" stroke="${INK}" stroke-opacity=".4"/>`;
for(let l=1;l<=10;l++)s+=`<text x="${X(l)}" y="${Y(0)+24}" text-anchor="middle" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".6">${l}</text>`;
[0,0.5,1].forEach(v=>s+=`<text x="${pl-10}" y="${Y(v)+5}" text-anchor="end" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".6">${String(v).replace(".",",")}</text><line x1="${pl}" y1="${Y(v)}" x2="${W-170}" y2="${Y(v)}" stroke="${INK}" stroke-opacity=".07"/>`);
s+=`<text x="${(pl+W-170)/2}" y="${HH-2}" text-anchor="middle" font-family="Anton" font-size="16" letter-spacing="2" fill="${INK}" fill-opacity=".6">CAPA</text>`;
const line=(arr,col,w,dash,lab,sub)=>{let p="";arr.forEach((v,i)=>p+=(i?"L":"M")+X(i+1).toFixed(1)+" "+Y(v).toFixed(1));
 let r=`<path d="${p}" fill="none" stroke="${col}" stroke-width="${w}" ${dash?'stroke-dasharray="9 6"':''}/>`;arr.forEach((v,i)=>r+=`<circle cx="${X(i+1)}" cy="${Y(v)}" r="5" fill="${col}"/>`);
 const ly=Y(arr[9]);r+=`<text x="${X(10)+16}" y="${ly-2}" font-family="Anton" font-size="18" letter-spacing="1" fill="${col}">${lab}</text><text x="${X(10)+16}" y="${ly+18}" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".7">${sub}</text>`;return r};
s+=line(S.grandes,INK,3,true,"PESOS GRANDES","se satura");
s+=line(S.pequenos,INK,3,false,"PESOS PEQUEÑOS","se apaga");
s+=line(S.xavier,RED,4.5,false,"XAVIER","se mantiene");
document.getElementById("p").innerHTML=s;''', ref=REF_XAV)

# ---------- 47. Línea de tiempo ----------
EV = [(1943, 'NEURONA FORMAL', 'McCulloch y Pitts', True), (1958, 'PERCEPTRÓN', 'Rosenblatt', True),
      (1969, 'EL LÍMITE DEL XOR', 'Minsky y Papert', False), (1986, 'BACKPROPAGATION', 'Rumelhart, Hinton y Williams', True),
      (1989, 'APROXIMACIÓN UNIVERSAL', 'Cybenko y Hornik', False), (1991, 'GRADIENTE QUE SE DESVANECE', 'Hochreiter', False),
      (2010, 'INICIALIZACIÓN XAVIER', 'Glorot y Bengio', False), (2011, 'RELU', 'Glorot, Bordes y Bengio', False),
      (2015, 'RESNET Y BATCH NORM', 'He y otros, Ioffe y Szegedy', False)]
pg(46, 'LA HISTORIA <span>EN UNA LÍNEA</span>', '''
<svg id="t" width="1408" height="520" style="position:absolute;left:96px;top:250px"></svg>
<div style="position:absolute;left:96px;top:790px;display:flex;gap:34px;font-size:17px;align-items:center">
 <span style="display:flex;align-items:center;gap:10px"><svg width="22" height="22"><circle cx="11" cy="11" r="9" fill="#E63027"/></svg>Los tres avances clave</span>
</div>''', js='const E=' + json.dumps(EV) + ';' + r'''
const W=1408,y0=260,X=i=>95+i*(W-190)/(E.length-1);
let s=`<rect x="${X(2)+10}" y="${y0-14}" width="${X(3)-X(2)-20}" height="28" fill="${INK}"/><text x="${(X(2)+X(3))/2}" y="${y0+7}" text-anchor="middle" font-family="Anton" font-size="17" letter-spacing="3" fill="${PAPER}">INVIERNO</text>`;
s+=`<line x1="0" y1="${y0}" x2="${W}" y2="${y0}" stroke="${INK}" stroke-width="3"/>`;
E.forEach(([yr,t,a,key],i)=>{const x=X(i),up=i%2==0,yt=up?y0-150:y0+110,col=key?RED:INK;
 s+=`<line x1="${x}" y1="${y0}" x2="${x}" y2="${up?y0-62:y0+62}" stroke="${col}" stroke-width="2"/>`;
 s+=`<circle cx="${x}" cy="${y0}" r="${key?14:9}" fill="${key?RED:PAPER}" stroke="${col}" stroke-width="3"/>`;
 s+=`<text x="${x}" y="${up?y0-70:y0+96}" text-anchor="middle" font-family="Anton" font-size="34" fill="${col}">${yr}</text>`;
 const words=t.split(" "),lines=[];let cur="";words.forEach(w=>{if((cur+" "+w).trim().length>13){lines.push(cur.trim());cur=w}else cur+=" "+w});lines.push(cur.trim());
 const base=up?y0-150-(lines.length-1)*22:y0+128;
 lines.forEach((ln,k)=>s+=`<text x="${x}" y="${base+k*22}" text-anchor="middle" font-family="Anton" font-size="19" letter-spacing="1" fill="${INK}">${ln}</text>`);
 s+=`<text x="${x}" y="${base+lines.length*22}" text-anchor="middle" font-family="DejaVu Sans" font-size="13" fill="${INK}" fill-opacity=".65">${a}</text>`});
document.getElementById("t").innerHTML=s;''')

# ---------- 48. Lo que viene ----------
pg(46, 'LO QUE <span>VIENE DESPUÉS</span>', '''
<div style="position:absolute;left:96px;top:240px;width:1408px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
 <div class="card"><div class="y">1989 Y 2012</div><b>REDES CONVOLUCIONALES</b><span>LeNet y AlexNet. Comparten pesos sobre el espacio de la imagen.</span></div>
 <div class="card"><div class="y">1986 Y 1990</div><b>REDES RECURRENTES</b><span>Jordan y Elman. Comparten pesos a lo largo del tiempo.</span></div>
 <div class="card"><div class="y">1997</div><b>LSTM</b><span>Hochreiter y Schmidhuber. Compuertas de memoria contra el gradiente que se desvanece.</span></div>
 <div class="card red"><div class="y">2014 Y 2017</div><b>ATENCIÓN Y TRANSFORMERS</b><span>Bahdanau y otros, Vaswani y otros. La base de GPT y de los LLMs actuales.</span></div>
</div>
<div style="position:absolute;left:96px;top:640px;width:1408px" class="blk red"><div class="lbl">TODAS USAN LA MISMA MAQUINARIA</div>
 <div style="font-family:Anton;font-size:36px;line-height:1.2;margin-top:8px">Funciones diferenciables con parámetros, <span style="color:#E63027">entrenadas con descenso de gradiente y backpropagation</span></div></div>''', css=CARD + '.card{min-height:340px}')

# ---------- 49. Los tres avances ----------
pg(46, 'LOS TRES <span>AVANCES CLAVE</span>', '''
<div style="position:absolute;left:96px;top:250px;width:1408px;display:grid;grid-template-columns:repeat(3,1fr);gap:30px">
 <div class="card"><div class="y" style="font-size:64px;letter-spacing:0">1943</div><b>LA NEURONA FORMAL</b><span>McCulloch y Pitts. El cómputo del cerebro se puede escribir en matemáticas.</span></div>
 <div class="card"><div class="y" style="font-size:64px;letter-spacing:0">1958</div><b>APRENDER DE EJEMPLOS</b><span>Rosenblatt. Aprender, no solo calcular, se puede automatizar.</span></div>
 <div class="card red"><div class="y" style="font-size:64px;letter-spacing:0">1986</div><b>BACKPROPAGATION</b><span>Rumelhart, Hinton y Williams. Las capas ocultas aprenden solas y se supera la barrera de la separabilidad lineal.</span></div>
</div>''', css=CARD + '.card{min-height:430px}')
print('ok')
