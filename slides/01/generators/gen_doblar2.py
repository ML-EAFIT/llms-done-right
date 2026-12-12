#!/usr/bin/env python3
"""Diapo 'doblar, cortar y desdoblar' con puntos y un doblez exagerado. Uso: python3 gen_doblar2.py NUM"""
import sys
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
NUM = int(sys.argv[1])

JS = r'''
// doblez ilustrativo: la curva x2 = f(x1) se vuelve la recta h2 = 0
const f=x=>1.25*x*x-0.45,rot=-0.3;
const Wp=([x,y])=>{const d=y-f(x),a=x*(1.15+0.25*Math.tanh(d))+0.1*Math.sin(Math.PI*y),b=0.6*Math.tanh(1.1*d)+0.32*d;const r=1+0.1*Math.sin(2*a+0.6)+0.06*Math.cos(3*b);
 return [r*(a*Math.cos(rot)-b*Math.sin(rot)),r*(a*Math.sin(rot)+b*Math.cos(rot))]};
const cls=p=>p[1]>f(p[0])?1:0;
let sd=9;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const P2=[];while(P2.length<46){const p=[-0.93+1.86*rn(),-0.93+1.86*rn()];if(Math.abs(p[1]-f(p[0]))>0.12&&!P2.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<0.2))P2.push(p)}
const scissors=([x,y],ang)=>`<g transform="translate(${x} ${y}) rotate(${ang}) scale(1.2)">
 <line x1="0" y1="0" x2="34" y2="-7" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><line x1="0" y1="0" x2="34" y2="7" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
 <circle cx="-10" cy="-8" r="7" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/><circle cx="-10" cy="8" r="7" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/>
 <line x1="-4" y1="-5" x2="0" y2="0" stroke="${INK}" stroke-width="4"/><line x1="-4" y1="5" x2="0" y2="0" stroke="${INK}" stroke-width="4"/></g>`;
function cut(T){let s="",first=null,last=null;for(let k=0;k<=300;k++){const x=-1+2*k/300,y=f(x);if(y<-1||y>1)continue;const q=T([x,y]);if(!first)first=q;last=q;s+=(s?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)}
 return {d:`<path d="${s}" fill="none" stroke="${RED}" stroke-width="5"/>`,first,last}}
function outline(T){let e="";[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].forEach((c,i,arr)=>{if(!i)return;const a=arr[i-1];for(let m=0;m<=60;m++){const p=T([a[0]+(c[0]-a[0])*m/60,a[1]+(c[1]-a[1])*m/60]);e+=(e?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)}});return e+"Z"}
// región roja: puntos con y > f(x), muestreada como polígono (borde superior + la curva)
function redRegion(T){const xs=[];for(let k=0;k<=200;k++)xs.push(-1+2*k/200);let pts=[];
 xs.forEach(x=>{const y=Math.max(-1,Math.min(1,f(x)));pts.push([x,y])});
 for(let k=200;k>=0;k--)pts.push([xs[k],1]);
 const dense=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];for(let m=0;m<4;m++)dense.push([a[0]+(b[0]-a[0])*m/4,a[1]+(b[1]-a[1])*m/4])}
 return "M"+dense.map(p=>T(p).map(v=>v.toFixed(1)).join(" ")).join(" L")+"Z"}
let PID=0;
function panel(id,map,W,Hh,scis,pad=0,cutOn=true){const T0=frame(map,W-2*pad,Hh-2*pad),T=p=>{const q=T0(p);return [q[0]+pad,q[1]+pad]};
 let s=`<path d="${outline(T)}" fill="${PAPER}"/>`;
 if(cutOn)s+=`<path d="${redRegion(T)}" fill="${RED}" fill-opacity=".1"/>`;
 s+=gridSVG(T).replace(/stroke-opacity="\.2"/g,'stroke-opacity=".14"');
 const c=cut(T);if(cutOn)s+=c.d;P2.forEach(p=>s+=dot(T(p),cls(p)));
 if(scis){const L=Math.hypot(c.last[0]-c.first[0],c.last[1]-c.first[1]),ux=(c.last[0]-c.first[0])/L,uy=(c.last[1]-c.first[1])/L,a=Math.atan2(uy,ux)*180/Math.PI;
  s+=`<line x1="${c.first[0]}" y1="${c.first[1]}" x2="${c.first[0]-ux*26}" y2="${c.first[1]-uy*26}" stroke="${RED}" stroke-width="3" stroke-dasharray="5 5"/>`;
  s+=scissors([c.first[0]-ux*44,c.first[1]-uy*44],a)}
 document.getElementById(id).innerHTML=s}
panel("a",p=>p,400,460,false,0,false);panel("b",Wp,400,460,true,44);panel("c",p=>p,400,460,false);
'''

AR = lambda t: f'<div style="display:flex;flex-direction:column;align-items:center;padding-top:200px;gap:6px"><svg width="70" height="24"><line x1="4" y1="12" x2="52" y2="12" stroke="#1A1A1A" stroke-width="3"/><path d="M66 12 l-16 -9 l0 18 z" fill="#1A1A1A"/></svg><span class="lbl" style="color:#1A1A1A;font-size:18px">{t}</span></div>'
page(NUM, 'DOBLAR, CORTAR <span>Y DESDOBLAR</span>', f'''
<div style="position:absolute;left:96px;top:236px;width:1408px;display:grid;grid-template-columns:400px 1fr 400px 1fr 400px">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">1. NINGUNA RECTA LOS SEPARA</div><svg id="a" width="400" height="460" style="display:block"></svg></div>
 {AR('DOBLAR')}
 <div class="blk red"><div class="lbl">2. DOBLADO, UN CORTE RECTO</div><svg id="b" width="400" height="460" style="display:block;overflow:visible"></svg></div>
 {AR('DESDOBLAR')}
 <div class="blk"><div class="lbl" style="color:#1A1A1A">3. DESDOBLADO, EL CORTE ES CURVO</div><svg id="c" width="400" height="460" style="display:block"></svg></div>
</div>
<div style="position:absolute;left:96px;top:790px;display:flex;gap:34px;font-size:17px;align-items:center">
 <span style="display:flex;align-items:center;gap:10px"><svg width="36" height="10"><line x1="0" y1="5" x2="36" y2="5" stroke="#E63027" stroke-width="5"/></svg>Corte</span>
</div>''', JS)
print('ok')
