#!/usr/bin/env python3
"""Genera 3 diapos sobre doblar el espacio: doblar_a.html, doblar_b.html, doblar_c.html (numeradas con NUMS)."""
import re, sys
NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]
base = open('diapo33.html').read() if False else open('doblar_base.html').read()
HEAD = base[:base.index('<div class="kicker">')]
REF = 'Olah, C. (2014). Neural networks, manifolds, and topology. colah.github.io/posts/2014-03-NN-Manifolds-Topology'

COMMON = r'''
const Wm=[[3.03,-1.75],[1.75,3.03]],bv=[-0.5,0.5],C=0.4,sg=z=>1/(1+Math.exp(-z));
const Lz=([x,y])=>[Wm[0][0]*x+Wm[0][1]*y+bv[0],Wm[1][0]*x+Wm[1][1]*y+bv[1]];
const H=p=>Lz(p).map(sg);
const G=p=>{const h=H(p);return h[1]-h[0]-C};
let seed=12;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const pts=[];while(pts.length<110){const p=[-0.94+1.88*rnd(),-0.94+1.88*rnd()],g=G(p);if(Math.abs(g)>0.04)pts.push([p,g>0?1:0])}
const dot=(q,v)=>v?`<circle cx="${q[0]}" cy="${q[1]}" r="8.5" fill="${RED}"/>`:`<circle cx="${q[0]}" cy="${q[1]}" r="7" fill="${PAPER}" stroke="${INK}" stroke-width="3"/>`;
// marco: mapea con map y ajusta al cuadro WxH
function frame(map,W,H0){
 let xs=[],ys=[];for(let i=0;i<=40;i++)for(let j=0;j<=40;j++){const q=map([-1+i/20,-1+j/20]);xs.push(q[0]);ys.push(q[1])}
 const mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys),S=Math.min((W-40)/(mxx-mnx),(H0-40)/(mxy-mny));
 const ox=(W-(mxx-mnx)*S)/2,oy=(H0-(mxy-mny)*S)/2;
 return p=>{const q=map(p);return [ox+(q[0]-mnx)*S,oy+(mxy-q[1])*S]}}
function gridSVG(T){let s="";for(let k=0;k<=16;k++){const t=-1+k/8;let a="",b="";for(let m=0;m<=80;m++){const u=-1+m/40,p=T([t,u]),q=T([u,t]);a+=(m?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1);b+=(m?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)}
 const ax=k==8;s+=`<path d="${a}" fill="none" stroke="${INK}" stroke-opacity="${ax?.5:.2}" stroke-width="${ax?2:1.2}"/><path d="${b}" fill="none" stroke="${INK}" stroke-opacity="${ax?.5:.2}" stroke-width="${ax?2:1.2}"/>`}
 let e="";[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].forEach((c,i,arr)=>{if(!i)return;const a=arr[i-1];for(let m=0;m<=40;m++){const p=T([a[0]+(c[0]-a[0])*m/40,a[1]+(c[1]-a[1])*m/40]);e+=(e?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)}});
 return s+`<path d="${e}" fill="none" stroke="${INK}" stroke-width="2.5"/>`}
let CID=0;function curveSVG(T,w=4.5){const det=Wm[0][0]*Wm[1][1]-Wm[0][1]*Wm[1][0],Wi=[[Wm[1][1]/det,-Wm[0][1]/det],[-Wm[1][0]/det,Wm[0][0]/det]];
 const lg=v=>Math.log(v/(1-v));let f="";
 for(let k=1;k<400;k++){const t=(1-C)*(0.5-0.5*Math.cos(Math.PI*k/400));const z=[lg(t)-bv[0],lg(C+t)-bv[1]],x=[Wi[0][0]*z[0]+Wi[0][1]*z[1],Wi[1][0]*z[0]+Wi[1][1]*z[1]];
  if(Math.abs(x[0])>3||Math.abs(x[1])>3)continue;const p=T(x);f+=(f?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)}
 let e="";[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].forEach((c,i,arr)=>{if(!i)return;const a=arr[i-1];for(let m=0;m<=40;m++){const p=T([a[0]+(c[0]-a[0])*m/40,a[1]+(c[1]-a[1])*m/40]);e+=(e?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)}});
 const id="cv"+(CID++);return `<clipPath id="${id}"><path d="${e}Z"/></clipPath><path d="${f}" fill="none" stroke="${RED}" stroke-width="${w}" clip-path="url(#${id})"/>`}
'''


def page(num, title, body, js):
    s = HEAD + f'''<div class="kicker">01 LA NEURONA ARTIFICIAL</div>
<h1>{title}</h1>
{body}
<div class="ref"><b>Lectura</b>{REF}</div>
<div class="num">{num}</div>
</div>
<script>
document.querySelectorAll('[data-tex]').forEach(e=>katex.render(e.dataset.tex,e,{{throwOnError:false}}));
{COMMON}
{js}
</script>
</body></html>'''
    open(f'diapo{num}.html', 'w').write(s)


LEG = lambda items: '<div style="position:absolute;left:96px;top:790px;display:flex;gap:34px;font-size:17px;align-items:center">' + ''.join(f'<span style="display:flex;align-items:center;gap:10px">{i}</span>' for i in items) + '</div>'
L_RED = '<svg width="36" height="10"><line x1="0" y1="5" x2="36" y2="5" stroke="#E63027" stroke-width="4"/></svg>'
L_DASH = '<svg width="36" height="10"><line x1="0" y1="5" x2="36" y2="5" stroke="#1A1A1A" stroke-width="3" stroke-dasharray="7 5"/></svg>'
L_RING = '<svg width="26" height="26"><circle cx="13" cy="13" r="11" fill="none" stroke="#E63027" stroke-width="2.5"/></svg>'
ARROW = lambda tex: f'''<div style="display:flex;flex-direction:column;align-items:center;padding-top:200px">
 <svg width="90" height="24"><line x1="6" y1="12" x2="70" y2="12" stroke="#1A1A1A" stroke-width="3"/><path d="M86 12 l-16 -9 l0 18 z" fill="#1A1A1A"/></svg>
 <div class="eq" style="font-size:24px;white-space:nowrap" data-tex="{tex}"></div></div>'''

# ---------- A. El problema ----------
page(NUMS[0], 'NINGUNA RECTA <span>LOS SEPARA</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px;display:grid;grid-template-columns:620px 1fr;gap:80px">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">DOS CLASES EN EL PLANO</div><svg id="a" width="620" height="480" style="display:block"></svg></div>
 <div class="blk red"><div class="lbl" id="lb">LA MEJOR RECTA</div><svg id="b" width="620" height="480" style="display:block"></svg></div>
</div>''' + LEG([L_DASH + 'Mejor recta posible', L_RING + 'Punto mal clasificado']), r'''
const T=frame(p=>p,620,480);
let s=gridSVG(T);pts.forEach(([p,v])=>s+=dot(T(p),v));document.getElementById("a").innerHTML=s;
// mejor recta por búsqueda exhaustiva
let best={e:1e9};for(let a=0;a<360;a+=1){const n=[Math.cos(a*Math.PI/180),Math.sin(a*Math.PI/180)];for(let c=-1.5;c<=1.5;c+=0.01){let e=0;pts.forEach(([p,v])=>{if((n[0]*p[0]+n[1]*p[1]>c?1:0)!==v)e++});if(e<best.e)best={e,n,c}}}
let g=gridSVG(T);
const {n,c}=best,d=[-n[1],n[0]],p0=[n[0]*c,n[1]*c],A=T([p0[0]-d[0]*3,p0[1]-d[1]*3]),B=T([p0[0]+d[0]*3,p0[1]+d[1]*3]);
g+=`<clipPath id="cl"><path d="M${[[-1,-1],[1,-1],[1,1],[-1,1]].map(T).map(q=>q.join(" ")).join(" L")} Z"/></clipPath>`;
g+=`<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${INK}" stroke-width="3.5" stroke-dasharray="10 7" clip-path="url(#cl)"/>`;
pts.forEach(([p,v])=>{const q=T(p);g+=dot(q,v);if((n[0]*p[0]+n[1]*p[1]>c?1:0)!==v)g+=`<circle cx="${q[0]}" cy="${q[1]}" r="17" fill="none" stroke="${RED}" stroke-width="3"/>`});
document.getElementById("b").innerHTML=g;
document.getElementById("lb").textContent=`LA MEJOR RECTA FALLA EN ${best.e} PUNTOS`;
''')

# ---------- B. La capa en dos pasos ----------
page(NUMS[1], 'UNA CAPA <span>DOBLA EL PLANO</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px;display:grid;grid-template-columns:400px 1fr 400px 1fr 400px">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">1. ESPACIO ORIGINAL</div><svg id="a" width="400" height="440" style="display:block"></svg></div>
 ''' + ARROW('Wx + b') + '''
 <div class="blk"><div class="lbl" style="color:#1A1A1A">2. GIRA Y ESTIRA</div><svg id="b" width="400" height="440" style="display:block"></svg></div>
 ''' + ARROW('\\sigma') + '''
 <div class="blk red"><div class="lbl">3. DOBLA</div><svg id="c" width="400" height="440" style="display:block"></svg></div>
</div>
<div style="position:absolute;left:96px;top:760px;width:1408px;display:flex;justify-content:space-between;align-items:center">
 <div style="display:flex;gap:14px"><span class="tag good">LAS RECTAS SIGUEN RECTAS</span><span class="tag bad">LAS RECTAS SE CURVAN</span></div>
 <div class="eq" style="font-size:30px;margin:0" data-tex="h = \\sigma(Wx + b)"></div>
</div>''', r'''
[["a",p=>p],["b",Lz],["c",H]].forEach(([id,m])=>{const T=frame(m,400,440);let s=gridSVG(T);pts.forEach(([p,v])=>s+=dot(T(p),v));document.getElementById(id).innerHTML=s});
''')

# ---------- C. Una recta basta en el espacio doblado ----------
page(NUMS[2], 'EN EL ESPACIO DOBLADO, <span>UNA RECTA BASTA</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px;display:grid;grid-template-columns:600px 1fr 600px">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">EN EL ESPACIO ORIGINAL, UNA CURVA</div><svg id="a" width="600" height="480" style="display:block"></svg></div>
 ''' + ARROW('h = \\sigma(Wx + b)') + '''
 <div class="blk red"><div class="lbl">EN EL ESPACIO DOBLADO, UNA RECTA</div><svg id="b" width="600" height="480" style="display:block"></svg></div>
</div>''' + LEG([L_RED + 'Frontera de decisión']), r'''
[["a",p=>p],["b",H]].forEach(([id,m])=>{const T=frame(m,600,480);let s=gridSVG(T)+curveSVG(T);pts.forEach(([p,v])=>s+=dot(T(p),v));document.getElementById(id).innerHTML=s});
''')
print('ok')
