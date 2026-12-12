import sys, json, shutil
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
REF = 'Ioffe, S. y Szegedy, C. (2015). Batch normalization. Accelerating deep network training by reducing internal covariate shift. <i>Proceedings of ICML</i>, 448–456.'
def out(slug, title, body, js):
    page(99, title, body, js); shutil.move('diapo99.html', f'src/{slug}.html')
COMMON = r'''
let bsd=3;const rn=()=>{bsd=(bsd*16807)%2147483647;return bsd/2147483647};const gauss=()=>Math.sqrt(-2*Math.log(rn()+1e-12))*Math.cos(2*Math.PI*rn());
const zs=[...Array(4000)].map(()=>4.2+1.6*gauss()),mu=zs.reduce((a,b)=>a+b)/zs.length,sdv=Math.sqrt(zs.reduce((a,b)=>a+(b-mu)**2,0)/zs.length),zn=zs.map(z=>(z-mu)/sdv);
const sgm=z=>1/(1+Math.exp(-z));
function plot(W,HH,lo,hi,arrs,showSig,showSat){const X=z=>(z-lo)/(hi-lo)*W,Y=v=>HH-40-v*(HH-70);let s="";
 if(showSat)s+=`<rect x="0" y="0" width="${X(-2.5)}" height="${HH-40}" fill="${INK}" fill-opacity=".06"/><rect x="${X(2.5)}" y="0" width="${W-X(2.5)}" height="${HH-40}" fill="${INK}" fill-opacity=".06"/>`;
 arrs.forEach(([arr,col,op])=>{const bw=(hi-lo)/50,c={};arr.forEach(z=>{const k=Math.floor((z-lo)/bw);c[k]=(c[k]||0)+1});const mx=Math.max(...Object.values(c));
  Object.entries(c).forEach(([k,v])=>{const x0=X(lo+k*bw),x1=X(lo+(+k+1)*bw);s+=`<rect x="${x0}" y="${Y(v/mx*0.65)}" width="${Math.max(0,x1-x0-1)}" height="${Y(0)-Y(v/mx*0.65)}" fill="${col}" fill-opacity="${op}"/>`})});
 if(showSig){let p="";for(let i=0;i<=300;i++){const z=lo+(hi-lo)*i/300;p+=(i?"L":"M")+X(z).toFixed(1)+" "+Y(sgm(z)).toFixed(1)}s+=`<path d="${p}" fill="none" stroke="${INK}" stroke-width="4.5"/>`}
 s+=`<line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="${INK}" stroke-opacity=".4"/>`;
 for(let z=Math.ceil(lo/2)*2;z<=hi;z+=2)s+=`<text x="${X(z)}" y="${Y(0)+24}" text-anchor="middle" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".55">${z<0?"−"+(-z):z}</text>`;
 return s}'''

# 1. El problema
out('bn_1', 'BATCH <span>NORMALIZATION</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px" class="blk"><div class="lbl" style="color:#1A1A1A">LA SIGMOIDE Y LAS ENTRADAS DE UN LOTE</div><svg id="p" width="1408" height="470" style="display:block;margin-top:8px"></svg></div>
<div style="position:absolute;left:0;width:1600px;top:776px;text-align:center;font-size:22px;color:#1A1A1A">
 La mayoría de las entradas del lote caen en la parte plana</div>
''', r'''
document.getElementById("p").innerHTML=plot(1408,470,-7,9,[[zs,INK,.4]],true,false);''')

# 2. Los pasos
out('bn_2', 'NORMALIZAR <span>EL LOTE</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px;display:grid;grid-template-columns:1fr 60px 1fr 60px 1fr;align-items:start">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">1. MEDIR EL LOTE</div><svg id="a" width="400" height="400" style="display:block;margin-top:6px"></svg><div class="eq" style="font-size:28px;text-align:center" data-tex="\\mu \\quad \\sigma"></div><div style="font-size:17px;text-align:center;opacity:.75;margin-top:6px;white-space:nowrap">el promedio y qué tan dispersos están</div></div>
 <div style="padding-top:170px;text-align:center"><svg width="50" height="24"><line x1="2" y1="12" x2="34" y2="12" stroke="#1A1A1A" stroke-width="3"/><path d="M48 12 l-15 -8 l0 16 z" fill="#1A1A1A"/></svg></div>
 <div class="blk red"><div class="lbl">2. CENTRAR EN CERO</div><svg id="b" width="400" height="400" style="display:block;margin-top:6px"></svg><div class="eq" style="font-size:28px;text-align:center" data-tex="z \\;\\to\\; \\dfrac{z-\\mu}{\\sigma}"></div><div style="font-size:17px;text-align:center;opacity:.75;margin-top:6px;white-space:nowrap">restar el promedio y dividir por la dispersión</div></div>
 <div style="padding-top:170px;text-align:center"><svg width="50" height="24"><line x1="2" y1="12" x2="34" y2="12" stroke="#1A1A1A" stroke-width="3"/><path d="M48 12 l-15 -8 l0 16 z" fill="#1A1A1A"/></svg></div>
 <div class="blk"><div class="lbl" style="color:#1A1A1A">3. LA RED AJUSTA</div><svg id="c" width="400" height="400" style="display:block;margin-top:6px"></svg><div class="eq" style="font-size:28px;text-align:center" data-tex="\\gamma \\cdot z + \\beta"></div><div style="font-size:17px;text-align:center;opacity:.75;margin-top:6px;white-space:nowrap">la red aprende cuánto estirar y cuánto mover</div></div>
</div>''', r'''
const g=1.3,b=0.4,zy=zn.map(z=>g*z+b);
document.getElementById("a").innerHTML=plot(400,400,-5,9,[[zs,INK,.5]],false,false);
document.getElementById("b").innerHTML=plot(400,400,-5,9,[[zs,INK,.12],[zn,RED,.8]],false,false);
document.getElementById("c").innerHTML=plot(400,400,-5,9,[[zy,INK,.6]],false,false);''')

# 3. El resultado
out('bn_3', 'DE VUELTA <span>A LA ZONA ÚTIL</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px" class="blk red"><div class="lbl">EL MISMO LOTE ANTES Y DESPUÉS DE NORMALIZAR</div><svg id="p" width="1408" height="470" style="display:block;margin-top:8px"></svg></div>
<div style="position:absolute;left:0;width:1600px;top:776px;text-align:center;font-size:22px;color:#1A1A1A">
 En gris el lote original, en <span style="color:#E63027">rojo</span> el mismo lote normalizado, justo donde la sigmoide tiene pendiente</div>''', r'''
document.getElementById("p").innerHTML=plot(1408,470,-7,9,[[zs,INK,.3],[zn,RED,.8]],true,false);''')
print('ok')
