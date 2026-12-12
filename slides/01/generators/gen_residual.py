import sys, json, shutil
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
REF = 'He, K., Zhang, X., Ren, S. y Sun, J. (2016). Deep residual learning for image recognition. <i>Proceedings of CVPR</i>, 770–778.'
def out(slug, title, body, js):
    page(99, title, body, js); shutil.move('diapo99.html', f'src/{slug}.html')
DEFS = r'''const mk=`<defs><marker id="ak" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${INK}"/></marker><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${RED}"/></marker></defs>`;'''

# 1. El bloque residual
out('residual_1', 'UN BLOQUE <span>RESIDUAL</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px" class="blk"><svg id="d" width="1408" height="420" style="display:block;margin-top:20px"></svg></div>
<div style="position:absolute;left:0;width:1600px;top:700px;display:flex;justify-content:center">
 <div class="eq" style="font-size:40px" data-tex="a^{(l)} = a^{(l-1)} + F\\big(a^{(l-1)}\\big)"></div></div>''', DEFS + r'''
let s=mk;const y=270;
const node=(x,t)=>`<circle cx="${x}" cy="${y}" r="46" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/><text x="${x}" y="${y+9}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="24" fill="${INK}">${t}</text>`;
s+=`<line x1="196" y1="${y}" x2="440" y2="${y}" stroke="${INK}" stroke-width="4" marker-end="url(#ak)"/>`;
s+=`<rect x="450" y="${y-60}" width="300" height="120" rx="14" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/><text x="600" y="${y-6}" text-anchor="middle" font-family="Anton" font-size="30" letter-spacing="1" fill="${INK}">CAPAS</text><text x="600" y="${y+30}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="24" fill="${INK}">F(a)</text>`;
s+=`<line x1="750" y1="${y}" x2="944" y2="${y}" stroke="${INK}" stroke-width="4" marker-end="url(#ak)"/>`;
s+=`<path d="M 170 ${y-46} C 170 20, 1000 20, 1000 ${y-50}" fill="none" stroke="${RED}" stroke-width="5" marker-end="url(#ar)"/>`;
s+=`<text x="585" y="48" text-anchor="middle" font-family="Anton" font-size="26" letter-spacing="3" fill="${RED}">ATAJO</text>`;
s+=`<circle cx="1000" cy="${y}" r="46" fill="${RED}"/><path d="M980 ${y}H1020M1000 ${y-20}V${y+20}" stroke="#fff" stroke-width="7"/>`;
s+=`<line x1="1046" y1="${y}" x2="1210" y2="${y}" stroke="${INK}" stroke-width="4" marker-end="url(#ak)"/>`;
s+=node(150,"a");
s+=`<text x="1290" y="${y+10}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="30" fill="${INK}">a + F(a)</text>`;
document.getElementById("d").innerHTML=s;''')

# 2. El gradiente toma el atajo
R = json.load(open('res_sim.json'))
out('residual_2', 'EL GRADIENTE <span>TOMA EL ATAJO</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px" class="blk"><svg id="c" width="1408" height="470" style="display:block;margin-top:10px"></svg></div>
<div style="position:absolute;left:0;width:1600px;top:745px;display:flex;justify-content:center">
 <div class="eq" style="font-size:34px" data-tex="\\frac{\\partial a^{(l)}}{\\partial a^{(l-1)}} = \\textcolor{#E63027}{1} + \\frac{\\partial F}{\\partial a^{(l-1)}}"></div></div>''',
 'const R=' + json.dumps(R) + ';' + DEFS + r'''
const mk2=`<defs><marker id="ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${RED}"/></marker></defs>`;
const L=[20,16,12,8,4,0],W=1408,x0=150,dx=(W-300)/5,rows=[{k:"plain",y:100,col:INK,t:"SIN ATAJO"},{k:"res",y:330,col:RED,t:"CON ATAJO"}];
const rad=v=>Math.max(5,30+11*Math.log10(v));
const fmt=v=>v>=0.01?v.toFixed(2).replace(".",","):"10"+"⁻"+String(-Math.floor(Math.log10(v))).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
let s=mk+mk2;
rows.forEach(r=>{s+=`<text x="0" y="${r.y-72}" font-family="Anton" font-size="24" letter-spacing="2" fill="${r.col}">${r.t}</text>`;
 L.forEach((l,i)=>{const x=x0+i*dx,v=R[r.k][l],rr=rad(Math.min(v,1.6));
  if(i<5){const x2=x0+(i+1)*dx;s+=`<line x1="${x+40}" y1="${r.y}" x2="${x2-42}" y2="${r.y}" stroke="${INK}" stroke-width="3" marker-end="url(#ak)"/>`;
   if(r.k=="res"){const a0=x+24,a1=x2-26;s+=`<path d="M${a0} ${r.y-26} C ${a0+30} ${r.y-95}, ${a1-30} ${r.y-95}, ${a1} ${r.y-30}" fill="none" stroke="${RED}" stroke-width="3.5" marker-end="url(#ar2)"/>`}
   else s+=`<rect x="${(x+x2)/2-34}" y="${r.y-14}" width="68" height="28" fill="${PAPER}"/><text x="${(x+x2)/2}" y="${r.y+6}" text-anchor="middle" font-family="Anton" font-size="18" fill="${INK}" fill-opacity=".7">CAPAS</text>`;
   if(r.k=="res")s+=`<rect x="${(x+x2)/2-34}" y="${r.y-14}" width="68" height="28" fill="${PAPER}"/><text x="${(x+x2)/2}" y="${r.y+6}" text-anchor="middle" font-family="Anton" font-size="18" fill="${INK}" fill-opacity=".7">CAPAS</text>`}
  s+=`<circle cx="${x}" cy="${r.y}" r="${rr}" fill="${r.col}" fill-opacity="${r.k=='plain'?(0.25+0.75*rr/30).toFixed(2):1}"/>`;
  s+=`<text x="${x}" y="${r.y+70}" text-anchor="middle" font-family="Anton" font-size="28" fill="${r.col}">${fmt(v)}</text>`})});
L.forEach((l,i)=>s+=`<text x="${x0+i*dx}" y="${455}" text-anchor="middle" font-family="Anton" font-size="17" letter-spacing="2" fill="${INK}" fill-opacity=".55">${l==20?"SALIDA":l==0?"ENTRADA":"CAPA "+l}</text>`);
document.getElementById("c").innerHTML=s;''')

# 3. Resultados
out('residual_3', 'MÁS CAPAS, <span>MENOS ERROR</span>', '''
<div style="position:absolute;left:96px;top:236px;width:640px" class="blk"><div class="lbl" style="color:#1A1A1A">ERROR EN IMAGENET AL PASAR DE 18 A 34 CAPAS</div><svg id="a" width="640" height="470" style="display:block;margin-top:8px"></svg></div>
<div style="position:absolute;left:800px;top:236px;width:704px" class="blk red"><div class="lbl">NÚMERO DE CAPAS DE LAS REDES GANADORAS</div><svg id="b" width="704" height="470" style="display:block;margin-top:8px"></svg></div>''', r'''
{const W=640,HH=470,X=[150,490],lo=24,hi=29.5,Y=v=>40+(hi-v)/(hi-lo)*(HH-110);let s="";
 X.forEach((x,i)=>s+=`<line x1="${x}" y1="${Y(hi)}" x2="${x}" y2="${Y(lo)}" stroke="${INK}" stroke-opacity=".15" stroke-width="2"/><text x="${x}" y="${HH-20}" text-anchor="middle" font-family="Anton" font-size="26" letter-spacing="1" fill="${INK}">${i?"34 CAPAS":"18 CAPAS"}</text>`);
 const ln=(a,b,col,lab,dy)=>`<line x1="${X[0]}" y1="${Y(a)}" x2="${X[1]}" y2="${Y(b)}" stroke="${col}" stroke-width="6"/><circle cx="${X[0]}" cy="${Y(a)}" r="11" fill="${col}"/><circle cx="${X[1]}" cy="${Y(b)}" r="11" fill="${col}"/>`+
  `<text x="${X[0]-22}" y="${Y(a)+10+dy}" text-anchor="end" font-family="Anton" font-size="30" fill="${col}">${String(a).replace(".",",")}</text><text x="${X[1]+22}" y="${Y(b)+10}" font-family="Anton" font-size="30" fill="${col}">${String(b).replace(".",",")}</text>`+
  `<text x="${(X[0]+X[1])/2-(col==RED?70:0)}" y="${(Y(a)+Y(b))/2+(col==RED?62:-22)}" text-anchor="middle" font-family="Anton" font-size="22" letter-spacing="2" fill="${col}">${lab}</text>`;
 s+=ln(27.94,28.54,INK,"SIN ATAJO, EMPEORA",-14)+ln(27.88,25.03,RED,"RESIDUAL, MEJORA",14);
 document.getElementById("a").innerHTML=s}
{const D=[["ALEXNET","2012",8],["VGG","2014",19],["GOOGLENET","2014",22],["RESNET","2015",152]],W=704,HH=470,pb=70,bw=120,gap=(W-4*bw)/4,Y=v=>HH-pb-v/152*(HH-pb-95);let s=`<line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="${INK}" stroke-opacity=".4"/>`;
 D.forEach(([n,y,v],i)=>{const x=gap/2+i*(bw+gap),red=i==3;
  s+=`<rect x="${x}" y="${Y(v)}" width="${bw}" height="${Y(0)-Y(v)}" fill="${red?RED:INK}" fill-opacity="${red?1:.8}"/>`;
  s+=`<text x="${x+bw/2}" y="${Y(v)-14}" text-anchor="middle" font-family="Anton" font-size="${red?60:36}" fill="${red?RED:INK}">${v}</text>`;
  s+=`<text x="${x+bw/2}" y="${Y(0)+30}" text-anchor="middle" font-family="Anton" font-size="22" letter-spacing="1" fill="${INK}">${n}</text><text x="${x+bw/2}" y="${Y(0)+54}" text-anchor="middle" font-family="DejaVu Sans" font-size="15" fill="${INK}" fill-opacity=".6">${y}</text>`});
 document.getElementById("b").innerHTML=s}''')
print('ok')
