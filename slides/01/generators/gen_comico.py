#!/usr/bin/env python3
"""Diapo 'doblar, cortar y desdoblar' con gatos y perros. Uso: python3 gen_comico.py NUM"""
import sys
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
NUM = int(sys.argv[1])

ICONS = r'''
const cat=([x,y],s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">
 <path d="M-15 -6 L-13 -24 L-3 -13 Z M15 -6 L13 -24 L3 -13 Z" fill="${RED}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
 <circle r="15" fill="${RED}" stroke="${INK}" stroke-width="2"/>
 <circle cx="-5.5" cy="-3" r="2.3" fill="${INK}"/><circle cx="5.5" cy="-3" r="2.3" fill="${INK}"/>
 <path d="M-2 3 L2 3 L0 5.5 Z" fill="${INK}"/>
 <path d="M-6 8 q3 3 6 0 q3 3 6 0" fill="none" stroke="${INK}" stroke-width="1.6"/>
 <path d="M-9 4 L-21 2 M-9 7 L-21 9 M9 4 L21 2 M9 7 L21 9" stroke="${INK}" stroke-width="1.4"/></g>`;
const dog=([x,y],s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">
 <circle r="15" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>
 <path d="M-12 -10 Q-26 -8 -22 10 Q-16 12 -12 2 Z M12 -10 Q26 -8 22 10 Q16 12 12 2 Z" fill="${INK}"/>
 <circle cx="-5.5" cy="-3" r="2.3" fill="${INK}"/><circle cx="5.5" cy="-3" r="2.3" fill="${INK}"/>
 <ellipse cx="0" cy="5" rx="4.5" ry="3.2" fill="${INK}"/>
 <path d="M0 8 L0 11 M-4 11 q4 3 8 0" fill="none" stroke="${INK}" stroke-width="1.6"/></g>`;
const scissors=([x,y],ang)=>`<g transform="translate(${x} ${y}) rotate(${ang}) scale(1.15)">
 <line x1="0" y1="0" x2="34" y2="-7" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
 <line x1="0" y1="0" x2="34" y2="7" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
 <circle cx="-10" cy="-8" r="7" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/><circle cx="-10" cy="8" r="7" fill="${PAPER}" stroke="${INK}" stroke-width="3.5"/>
 <line x1="-4" y1="-5" x2="0" y2="0" stroke="${INK}" stroke-width="4"/><line x1="-4" y1="5" x2="0" y2="0" stroke="${INK}" stroke-width="4"/></g>`;
// elegir animales separados entre sí y lejos de la frontera
const animals=[[-0.75,0.78],[-0.38,0.82],[0.02,0.86],[0.42,0.84],[-0.82,0.32],[-0.4,0.4],[0.02,0.48],[0.3,0.62],
 [0.9,0.9],[0.86,0.4],[0.6,0.1],[0.1,0.02],[-0.5,0.0],[-0.82,-0.38],[-0.3,-0.6],[0.4,-0.52],[0.82,-0.75]].map(p=>[p,G(p)>0?1:0]);
const draw=(T,k=1)=>animals.map(([p,v])=>v?cat(T(p),k):dog(T(p),k)).join("");
'''

page(NUM, 'DOBLAR, CORTAR <span>Y DESDOBLAR</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px;display:grid;grid-template-columns:400px 1fr 400px 1fr 400px">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">1. GATOS Y PERROS MEZCLADOS</div><svg id="a" width="400" height="460" style="display:block"></svg></div>
 <div style="display:flex;flex-direction:column;align-items:center;padding-top:200px;gap:6px"><svg width="70" height="24"><line x1="4" y1="12" x2="52" y2="12" stroke="#1A1A1A" stroke-width="3"/><path d="M66 12 l-16 -9 l0 18 z" fill="#1A1A1A"/></svg><span class="lbl" style="color:#1A1A1A;font-size:18px">DOBLAR</span></div>
 <div class="blk red"><div class="lbl">2. DOBLADO, UN CORTE RECTO</div><svg id="b" width="400" height="460" style="display:block"></svg></div>
 <div style="display:flex;flex-direction:column;align-items:center;padding-top:200px;gap:6px"><svg width="70" height="24"><line x1="4" y1="12" x2="52" y2="12" stroke="#1A1A1A" stroke-width="3"/><path d="M66 12 l-16 -9 l0 18 z" fill="#1A1A1A"/></svg><span class="lbl" style="color:#1A1A1A;font-size:18px">DESDOBLAR</span></div>
 <div class="blk"><div class="lbl" style="color:#1A1A1A">3. DESDOBLADO, EL CORTE ES CURVO</div><svg id="c" width="400" height="460" style="display:block"></svg></div>
</div>
<div style="position:absolute;left:96px;top:784px;display:flex;gap:34px;font-size:17px;align-items:center">
 <span style="display:flex;align-items:center;gap:10px"><svg width="40" height="36" id="lc"></svg>Gato</span>
 <span style="display:flex;align-items:center;gap:10px"><svg width="48" height="36" id="ld"></svg>Perro</span>
 <span style="display:flex;align-items:center;gap:10px"><svg width="36" height="10"><line x1="0" y1="5" x2="36" y2="5" stroke="#E63027" stroke-width="4"/></svg>Corte</span>
</div>''', ICONS + r'''
const Ta=frame(p=>p,400,460),Tb=frame(H,400,460),Tc=Ta;
const light=g=>g.replace(/stroke-opacity="\.2"/g,'stroke-opacity=".12"');
document.getElementById("a").innerHTML=light(gridSVG(Ta))+draw(Ta);
// corte recto en el espacio doblado: h2 - h1 = C, con tijeras en el extremo
let sb=light(gridSVG(Tb))+curveSVG(Tb,5)+draw(Tb,0.8);
// extremos de la recta en pantalla: muestreo de la frontera
{const det=Wm[0][0]*Wm[1][1]-Wm[0][1]*Wm[1][0],Wi=[[Wm[1][1]/det,-Wm[0][1]/det],[-Wm[1][0]/det,Wm[0][0]/det]],lg=v=>Math.log(v/(1-v));
 const inD=x=>Math.abs(x[0])<=1&&Math.abs(x[1])<=1;let first=null,last=null;
 for(let k=1;k<400;k++){const t=(1-C)*k/400,z=[lg(t)-bv[0],lg(C+t)-bv[1]],x=[Wi[0][0]*z[0]+Wi[0][1]*z[1],Wi[1][0]*z[0]+Wi[1][1]*z[1]];if(inD(x)){if(!first)first=x;last=x}}
 const p=Tb(first),r=Tb(last),ang=Math.atan2(r[1]-p[1],r[0]-p[0])*180/Math.PI;sb+=scissors([p[0]+(r[0]-p[0])*0.45,p[1]+(r[1]-p[1])*0.45],ang)}
document.getElementById("b").innerHTML=sb;
document.getElementById("c").innerHTML=light(gridSVG(Tc))+curveSVG(Tc,5)+draw(Tc);
document.getElementById("lc").innerHTML=cat([20,20],0.9);document.getElementById("ld").innerHTML=dog([24,18],0.9);
''')
print('ok')
