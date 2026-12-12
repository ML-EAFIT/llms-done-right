import sys, json, shutil
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
REF = 'Glorot, X. y Bengio, Y. (2010). Understanding the difficulty of training deep feedforward neural networks. <i>Proceedings of AISTATS</i>, 9, 249–256.'
def out(slug, title, body, js):
    page(99, title, body, js); shutil.move('diapo99.html', f'src/{slug}.html')
S = json.load(open('init_sim.json'))
out('init_1', 'INICIALIZACIÓN <span>CUIDADOSA</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px" class="blk"><div class="lbl" style="color:#1A1A1A">QUÉ TAN GRANDES SON LAS ACTIVACIONES EN CADA CAPA, RED DE 10 CAPAS CON TANH</div><svg id="p" width="1408" height="460" style="display:block;margin-top:8px"></svg></div>
<div style="position:absolute;left:0;width:1600px;top:776px;text-align:center;font-size:22px">Si los pesos empiezan muy grandes o muy pequeños, la señal se daña capa tras capa</div>''',
'const S=' + json.dumps(S) + ';' + r'''
const W=1408,HH=460,pl=60,pr=230,pb=40,X=l=>pl+(l-1)/9*(W-pl-pr),Y=v=>12+(1-v)*(HH-pb-12);
let s=`<line x1="${pl}" y1="${Y(0)}" x2="${W-pr}" y2="${Y(0)}" stroke="${INK}" stroke-opacity=".4"/>`;
for(let l=1;l<=10;l++)s+=`<text x="${X(l)}" y="${Y(0)+26}" text-anchor="middle" font-family="DejaVu Sans" font-size="15" fill="${INK}" fill-opacity=".6">${l}</text>`;
[0,0.5,1].forEach(v=>s+=`<text x="${pl-12}" y="${Y(v)+5}" text-anchor="end" font-family="DejaVu Sans" font-size="15" fill="${INK}" fill-opacity=".6">${String(v).replace(".",",")}</text><line x1="${pl}" y1="${Y(v)}" x2="${W-pr}" y2="${Y(v)}" stroke="${INK}" stroke-opacity=".07"/>`);
s+=`<text x="${(pl+W-pr)/2}" y="${HH-2}" text-anchor="middle" font-family="Anton" font-size="16" letter-spacing="2" fill="${INK}" fill-opacity=".6">CAPA</text>`;
const line=(a,col,w,dash,lab,sub)=>{let p="";a.forEach((v,i)=>p+=(i?"L":"M")+X(i+1).toFixed(1)+" "+Y(v).toFixed(1));
 let r=`<path d="${p}" fill="none" stroke="${col}" stroke-width="${w}" ${dash?'stroke-dasharray="10 7"':''}/>`;a.forEach((v,i)=>r+=`<circle cx="${X(i+1)}" cy="${Y(v)}" r="6" fill="${col}"/>`);
 const ly=Y(a[9]);r+=`<text x="${X(10)+20}" y="${ly}" font-family="Anton" font-size="24" letter-spacing="1" fill="${col}">${lab}</text><text x="${X(10)+20}" y="${ly+24}" font-family="DejaVu Sans" font-size="16" fill="${INK}" fill-opacity=".7">${sub}</text>`;return r};
s+=line(S.grandes,INK,3.5,true,"PESOS GRANDES","se satura")+line(S.pequenos,INK,3.5,false,"PESOS PEQUEÑOS","se apaga")+line(S.xavier,RED,5,false,"XAVIER","baja despacio");
document.getElementById("p").innerHTML=s;''')

C = '''.card{background:#1A1A1A;color:#F3EDE2;padding:30px;display:flex;flex-direction:column;gap:20px;min-height:380px}.card .t{margin-top:auto}
.card .y{font-family:Anton;font-size:22px;letter-spacing:2px;color:#E63027}.card.red{background:#E63027}.card.red .y{color:#1A1A1A}
.card .t{font-size:19px;line-height:1.4;opacity:.9}.card .katex{color:#F3EDE2}'''
out('init_2', 'POR QUÉ <span>ESAS FÓRMULAS</span>', '<style>' + C + '''</style>
<div style="position:absolute;left:96px;top:240px;width:1408px;display:grid;grid-template-columns:repeat(3,1fr);gap:28px">
 <div class="card"><div class="y">1. CADA NEURONA SUMA</div><div class="eq" style="font-size:24px;margin:0;white-space:nowrap" data-tex="\\mathrm{Var}(z) = n_{\\text{in}}\\,\\mathrm{Var}(W)\\,\\mathrm{Var}(x)"></div><div class="t">Con muchas entradas, la suma crece. Con pesos chicos, se encoge.</div></div>
 <div class="card"><div class="y">2. QUE NO CAMBIE</div><div class="eq" style="font-size:28px;margin:0" data-tex="\\mathrm{Var}(W) = \\dfrac{1}{n_{\\text{in}}}"></div><div class="t">Así la señal sale de cada capa del mismo tamaño que entró. Hacia atrás, el gradiente pide lo mismo con n<sub>out</sub>.</div></div>
 <div class="card red"><div class="y">3. LAS DOS FÓRMULAS</div><div class="eq" style="font-size:28px;margin:0" data-tex="\\text{Xavier}\\;\\; \\dfrac{2}{n_{\\text{in}}+n_{\\text{out}}}"></div><div class="eq" style="font-size:28px;margin:0" data-tex="\\text{He}\\;\\; \\dfrac{2}{n_{\\text{in}}}"></div><div class="t">Xavier promedia ida y vuelta. He duplica porque ReLU apaga la mitad.</div></div>
</div>
<div style="position:absolute;left:0;width:1600px;top:720px;text-align:center;font-family:Anton;font-size:34px">La idea es mantener <span style="color:#E63027">la varianza</span> igual en todas las capas</div>''', '')
print('ok')
