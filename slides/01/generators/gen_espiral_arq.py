#!/usr/bin/env python3
"""Diapo única: el problema de las dos espirales y la arquitectura de la red. Uso: python3 gen_espiral_arq.py NUM"""
import sys, json
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
NUM = int(sys.argv[1])
D = json.load(open('espiral.json'))

body = '''
<div style="position:absolute;left:96px;top:236px;width:520px" class="blk"><div class="lbl" style="color:#1A1A1A">DOS ESPIRALES</div><svg id="a" width="520" height="400" style="display:block;margin-top:6px"></svg></div>
<div style="position:absolute;left:680px;top:236px;width:824px" class="blk red"><div class="lbl">LA RED</div><svg id="n" width="824" height="400" style="display:block;margin-top:6px"></svg></div>
<div style="position:absolute;left:96px;top:700px;width:1408px;display:flex;justify-content:space-between;align-items:center">
 <div></div>
 <div style="display:flex;flex-direction:column;align-items:flex-end;gap:16px">
    <span class="tag" style="background:#E63027;color:#fff;font-size:20px;padding:10px 20px">VAMOS A LA ANIMACIÓN &#9654;</span>
 </div>
</div>'''
js = 'const D=' + json.dumps(dict(X=D['X'], Y=D['Y'], R=D['R'])) + ';' + r'''
{const S=390,ox=(520-S)/2,oy=4,R=D.R,T=([x,y])=>[ox+(x+R)/(2*R)*S,oy+(R-y)/(2*R)*S];
 let s="";
 
 
 D.X.forEach((p,i)=>{const q=T(p);s+=D.Y[i]?`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="4.6" fill="${RED}"/>`:`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.8" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>`});
 document.getElementById("a").innerHTML=s}
// red: 2 -> 24 tanh -> 24 tanh -> 2 tanh (h) -> 1 sigmoide
{const cols=[{x:60,n:2,lab:["x₁","x₂"],t:"ENTRADA",sub:"2"},{x:250,n:6,t:"24 TANH",sub:"",big:true},{x:440,n:6,t:"24 TANH",sub:"",big:true},{x:620,n:2,lab:["h₁","h₂"],t:"ESPACIO h",sub:"",red:true},{x:770,n:1,lab:["y"],t:"SALIDA",sub:"SIGMOIDE"}];
 const ys=(c)=>{const H=250,top=22;if(c.n==1)return[top+H/2];const gap=c.big?H/(c.n+1):110;const st=top+H/2-gap*(c.n-1)/2-(c.big?gap/2:0);return [...Array(c.n)].map((_,i)=>st+i*gap+(c.big&&i>=3?gap:0))};
 let s="";const P=cols.map(ys);
 for(let k=0;k<cols.length-1;k++)P[k].forEach(a=>P[k+1].forEach(b=>s+=`<line x1="${cols[k].x}" y1="${a}" x2="${cols[k+1].x}" y2="${b}" stroke="${cols[k+1].red?RED:INK}" stroke-opacity="${cols[k+1].red?.35:.18}" stroke-width="1.4"/>`));
 cols.forEach((c,k)=>{P[k].forEach((y,i)=>{const r=c.big?15:24;s+=`<circle cx="${c.x}" cy="${y}" r="${r}" fill="${c.red?RED:PAPER}" stroke="${c.red?RED:INK}" stroke-width="3"/>`;
  if(c.lab)s+=`<text x="${c.x}" y="${y+8}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="22" fill="${c.red?'#fff':INK}">${c.lab[i]}</text>`});
  if(c.big){const mid=(P[k][2]+P[k][3])/2;s+=`<text x="${c.x}" y="${mid+10}" text-anchor="middle" font-family="Anton" font-size="26" fill="${INK}">⋮</text>`}
  s+=`<text x="${c.x}" y="338" text-anchor="middle" font-family="Anton" font-size="17" letter-spacing="1.5" fill="${c.red?RED:INK}">${c.t}</text>`});
 document.getElementById("n").innerHTML=s}
'''
REF = 'Mohapatra, R. (2026). <i>How a neural network bends space</i> [Publicación en LinkedIn]. linkedin.com/feed/update/urn:li:activity:7535184922878033920'
page(NUM, 'ENTRENAR ES <span>DOBLAR EL ESPACIO</span>', body, js)
print('ok')
