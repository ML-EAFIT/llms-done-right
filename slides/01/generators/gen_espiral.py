#!/usr/bin/env python3
"""5 diapos: una red con tanh dobla el espacio para separar dos espirales. Uso: python3 gen_espiral.py N1 (las 5 seguidas)."""
import sys, json
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
N0 = int(sys.argv[1])
D = json.load(open('espiral.json'))
data = {k: D[k] for k in ('X', 'Y', 'R', 'loss', 'steps')}

for k, fr in enumerate(D['frames']):
    num = N0 + k
    prog = ''.join(f'<i style="display:block;width:46px;height:8px;background:{"#E63027" if j <= k else "#1A1A1A"};opacity:{1 if j <= k else .15}"></i>' for j in range(5))
    body = f'''
<div style="position:absolute;right:96px;top:134px;display:flex;gap:6px">{prog}</div>
<div style="position:absolute;left:96px;top:236px;width:600px" class="blk"><div class="lbl" style="color:#1A1A1A">SALIDA DE LA RED EN 3D</div><div style="width:600px;height:390px;margin-top:4px;display:flex;align-items:center;justify-content:center"><img src="superficie_{fr["step"]}.png" style="max-width:600px;max-height:390px"></div></div>
<div style="position:absolute;left:700px;top:400px;width:200px;display:flex;flex-direction:column;align-items:center;gap:6px">
 <svg width="110" height="24"><line x1="6" y1="12" x2="92" y2="12" stroke="#1A1A1A" stroke-width="3"/><path d="M106 12 l-16 -9 l0 18 z" fill="#1A1A1A"/></svg>
 <span class="lbl" style="color:#1A1A1A;font-size:18px">LA RED</span></div>
<div style="position:absolute;left:904px;top:236px;width:600px" class="blk red"><div class="lbl">DENTRO DE LA RED</div><svg id="b" width="600" height="390" style="display:block;margin-top:4px"></svg></div>
<div style="position:absolute;left:96px;top:690px;width:760px">
 <div class="lbl" style="color:#1A1A1A;font-size:17px">PÉRDIDA DURANTE EL ENTRENAMIENTO</div><svg id="l" width="760" height="120" style="display:block;margin-top:4px"></svg></div>
<div style="position:absolute;left:904px;top:690px;width:600px;display:flex;flex-direction:column;gap:14px">
 <div class="eq" style="font-size:22px;margin:0;white-space:nowrap" data-tex="h = \\tanh\\big(W_3\\tanh(W_2 \\tanh(W_1 x + b_1) + b_2) + b_3\\big)"></div>
 <div style="display:flex;gap:14px"><span class="tag good">PASO {fr["step"]}</span><span class="tag {"good" if fr["acc"]==100 else "bad"}" style="{"background:#E63027" if fr["acc"]==100 else ""}">PRECISIÓN {fr["acc"]} %</span></div>
</div>'''
    js = 'const D=' + json.dumps(data) + ';const F=' + json.dumps(fr) + ';const K=' + str(k) + ';' + r'''
const dotS=(q,v)=>v?`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4.6" fill="${RED}"/>`:`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.8" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>`;
const poly=(ps,T)=>"M"+ps.map(p=>T(p).map(v=>v.toFixed(1)).join(" ")).join(" L");
// dentro de la red
{const hs=F.h,xs=hs.map(p=>p[0]),ys=hs.map(p=>p[1]);let mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
 const cx=0,cy=0,half=1.08,S=380,ox=(600-S)/2,oy=5;
 const T=([x,y])=>[ox+(x-cx+half)/(2*half)*S,oy+(cy+half-y)/(2*half)*S];
 let s=`<clipPath id="cb"><rect x="${ox}" y="${oy}" width="${S}" height="${S}"/></clipPath><rect x="${ox}" y="${oy}" width="${S}" height="${S}" fill="${INK}" fill-opacity=".03"/><g clip-path="url(#cb)">`;
 // semiplano positivo w·h+b>0
 const w=F.w,b=F.b,n=Math.hypot(w[0],w[1]),u=[w[0]/n,w[1]/n],p0=[-b*u[0]/n,-b*u[1]/n],d=[-u[1],u[0]],L=half*6;
 const A=[p0[0]-d[0]*L,p0[1]-d[1]*L],B=[p0[0]+d[0]*L,p0[1]+d[1]*L],C=[B[0]+u[0]*L,B[1]+u[1]*L],E=[A[0]+u[0]*L,A[1]+u[1]*L];
 s+=`<path d="${poly([A,B,C,E],T)}Z" fill="${RED}" fill-opacity=".12"/>`;
 F.lines.forEach((ln,i)=>{const mid=(i>>1)==8;s+=`<path d="${poly(ln,T)}" fill="none" stroke="${INK}" stroke-opacity="${mid?.45:.16}" stroke-width="${mid?1.6:1}"/>`});
 const a=T(A),bb=T(B);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${bb[0]}" y2="${bb[1]}" stroke="${RED}" stroke-width="3.5"/>`;
 hs.forEach((p,i)=>s+=dotS(T(p),D.Y[i]));s+="</g>";
 s+=`<rect x="${ox}" y="${oy}" width="${S}" height="${S}" fill="none" stroke="${INK}" stroke-width="2"/>`;
 document.getElementById("b").innerHTML=s}
// curva de pérdida, ejes logarítmicos
{const W=760,H=120,pl=46,pb=24,ls=D.loss,ymin=Math.log10(Math.min(...ls.map(p=>p[1]))),ymax=Math.log10(Math.max(...ls.map(p=>p[1])));
 const X=st=>pl+Math.log10(Math.max(st,1))/Math.log10(D.steps)*(W-pl-10),Y=v=>6+(ymax-Math.log10(v))/(ymax-ymin)*(H-pb-6);
 let s=`<line x1="${pl}" y1="${H-pb}" x2="${W-10}" y2="${H-pb}" stroke="${INK}" stroke-opacity=".4"/><line x1="${pl}" y1="6" x2="${pl}" y2="${H-pb}" stroke="${INK}" stroke-opacity=".4"/>`;
 [1,10,100,1000].forEach(t=>{if(t<=D.steps)s+=`<text x="${X(t)}" y="${H-6}" text-anchor="middle" font-family="DejaVu Sans" font-size="13" fill="${INK}" fill-opacity=".6">${t}</text>`});
 for(let e=Math.ceil(ymin);e<=Math.floor(ymax);e++)s+=`<text x="${pl-8}" y="${Y(10**e)+4}" text-anchor="end" font-family="DejaVu Sans" font-size="13" fill="${INK}" fill-opacity=".6">10${e<0?"⁻":""}${String(Math.abs(e)).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("")}</text>`;
 const path=pts=>"M"+pts.map(p=>X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join(" L");
 s+=`<path d="${path(ls)}" fill="none" stroke="${INK}" stroke-opacity=".25" stroke-width="2"/>`;
 const done=ls.filter(p=>p[0]<=Math.max(F.step,1));if(done.length>1)s+=`<path d="${path(done)}" fill="none" stroke="${RED}" stroke-width="3"/>`;
 const cur=done.length?done[done.length-1]:ls[0];s+=`<circle cx="${F.step?X(cur[0]):pl}" cy="${Y(cur[1])}" r="7" fill="${PAPER}" stroke="${RED}" stroke-width="3"/>`;
 document.getElementById("l").innerHTML=s}
'''
    page(num, 'ENTRENAR ES <span>DOBLAR EL ESPACIO</span>', body, js)
print('ok')
