import sys, json, shutil
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
REF = 'Naskręcki, B. (s. f.). The universal approximation theorem. En <i>Classical Foundations of Artificial Neural Networks</i>, cap. 19. bnaskrecki.faculty.wmi.amu.edu.pl/nnets'
def out(slug, title, body, js, ref=None):
    global REF
    if ref: REF = ref
    page(99, title, body, js); shutil.move('diapo99.html', f'src/{slug}.html')
PL = r'''
const sgm=z=>1/(1+Math.exp(-Math.max(-60,Math.min(60,z))));
function axes(W,HH,xl,xh,yl,yh,pad=30){const X=x=>pad+(x-xl)/(xh-xl)*(W-2*pad),Y=y=>HH-pad-(y-yl)/(yh-yl)*(HH-2*pad);
 let s=`<rect width="${W}" height="${HH}" fill="${INK}" fill-opacity=".03"/><line x1="${pad}" y1="${Y(Math.max(yl,0))}" x2="${W-pad}" y2="${Y(Math.max(yl,0))}" stroke="${INK}" stroke-opacity=".35"/>`;return {X,Y,s}}
function curve(A,f,xl,xh,col,w,dash){let p="";for(let i=0;i<=400;i++){const x=xl+(xh-xl)*i/400;p+=(i?"L":"M")+A.X(x).toFixed(1)+" "+A.Y(f(x)).toFixed(1)}return `<path d="${p}" fill="none" stroke="${col}" stroke-width="${w}" ${dash?'stroke-dasharray="9 7"':''}/>`}
'''
ARR = '<div style="padding-top:190px;text-align:center"><svg width="50" height="24"><line x1="2" y1="12" x2="34" y2="12" stroke="#1A1A1A" stroke-width="3"/><path d="M48 12 l-15 -8 l0 16 z" fill="#1A1A1A"/></svg></div>'

# 1. De la sigmoide al pulso
out('uat_pulso', 'LA IDEA, <span>CONSTRUIR PULSOS</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px;display:grid;grid-template-columns:1fr 60px 1fr 60px 1fr;align-items:start">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">1. LA SIGMOIDE SE VUELVE ESCALÓN</div><svg id="a" width="400" height="360" style="display:block;margin-top:8px"></svg><div class="eq" style="font-size:26px;text-align:center" data-tex="\\sigma(k\\,x),\\quad k \\to \\infty"></div></div>
 ''' + ARR + '''
 <div class="blk"><div class="lbl" style="color:#1A1A1A">2. DOS ESCALONES HACEN UN PULSO</div><svg id="b" width="400" height="360" style="display:block;margin-top:8px"></svg><div class="eq" style="font-size:26px;text-align:center" data-tex="\\sigma\\big(k(x-a)\\big) - \\sigma\\big(k(x-b)\\big)"></div></div>
 ''' + ARR + '''
 <div class="blk red"><div class="lbl">3. MUCHOS PULSOS, CUALQUIER FUNCIÓN</div><svg id="c" width="400" height="360" style="display:block;margin-top:8px"></svg><div class="eq" style="font-size:26px;text-align:center" data-tex="\\textstyle\\sum_i f(x_i)\\cdot\\text{pulso}_i(x)"></div></div>
</div>''', PL + r'''
{const A=axes(400,360,-3,3,-0.1,1.1);let s=A.s;[[1,.3],[4,.6],[40,1]].forEach(([k,o])=>s+=curve(A,x=>sgm(k*x),-3,3,INK,4,false).replace('stroke="'+INK+'"','stroke="'+INK+'" stroke-opacity="'+o+'"'));
 s+=`<text x="${A.X(1.2)}" y="${A.Y(0.45)}" font-family="DejaVu Sans" font-size="16" fill="${INK}" fill-opacity=".6">k = 1</text><text x="${A.X(0.15)}" y="${A.Y(0.08)}" font-family="DejaVu Sans" font-size="16" fill="${INK}">k = 40</text>`;
 document.getElementById("a").innerHTML=s}
{const A=axes(400,360,-3,3,-0.1,1.1),k=12,a=-1,b=1;let s=A.s;
 s+=curve(A,x=>sgm(k*(x-a)),-3,3,INK,2.5,true)+curve(A,x=>sgm(k*(x-b)),-3,3,INK,2.5,true).replace('stroke="'+INK+'"','stroke="'+INK+'" stroke-opacity=".45"');
 s+=curve(A,x=>sgm(k*(x-a))-sgm(k*(x-b)),-3,3,RED,5,false);
 s+=`<text x="${A.X(a)}" y="${A.Y(0)+24}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="20" fill="${INK}">a</text><text x="${A.X(b)}" y="${A.Y(0)+24}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="20" fill="${INK}">b</text>`;
 document.getElementById("b").innerHTML=s}
{const A=axes(400,360,0,1,-0.9,1.1),f=x=>0.6*Math.sin(2*Math.PI*x)+0.3*x,N=8,k=200;let s=A.s;
 for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,h=f((a+b)/2);s+=`<rect x="${A.X(a)+1}" y="${Math.min(A.Y(h),A.Y(0))}" width="${A.X(b)-A.X(a)-2}" height="${Math.abs(A.Y(h)-A.Y(0))}" fill="${RED}" fill-opacity=".18"/>`}
 s+=curve(A,f,0,1,INK,3,true);
 s+=curve(A,x=>{let v=0;for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;v+=f((a+b)/2)*(sgm(k*(x-a))-sgm(k*(x-b)))}return v},0,1,RED,4,false);
 document.getElementById("c").innerHTML=s}''')

# 2. Más pulsos, mejor
FX = r'const f=x=>0.6*Math.sin(2*Math.PI*x)+0.3*x+0.25*Math.sin(7*x);'
out('uat_pulsos', 'MÁS PULSOS, <span>MENOS ERROR</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px;display:grid;grid-template-columns:repeat(3,1fr);gap:30px" id="g"></div>
<div style="position:absolute;left:96px;top:790px;display:flex;gap:30px;font-size:17px;align-items:center">
 <span style="display:flex;align-items:center;gap:10px"><svg width="36" height="10"><line x1="0" y1="5" x2="36" y2="5" stroke="#1A1A1A" stroke-width="3" stroke-dasharray="8 6"/></svg>Función objetivo</span>
 <span style="display:flex;align-items:center;gap:10px"><svg width="36" height="10"><line x1="0" y1="5" x2="36" y2="5" stroke="#E63027" stroke-width="4"/></svg>Suma de pulsos</span></div>''', PL + FX + r'''
const ap=(N)=>x=>{let v=0;const k=12*N;for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;v+=f((a+b)/2)*(sgm(k*(x-a))-sgm(k*(x-b)))}return v};
document.getElementById("g").innerHTML=[3,10,40].map((N,j)=>{const A=axes(440,430,0,1,-1,1.25),g=ap(N);let e=0;for(let i=1;i<200;i++){const x=i/200;e=Math.max(e,Math.abs(g(x)-f(x)))}
 const s=A.s+curve(A,f,0,1,INK,3,true)+curve(A,g,0,1,RED,4,false);
 return `<div class="blk${j==2?' red':''}"><div class="lbl" style="${j==2?'':'color:#1A1A1A'}">${N} PULSOS, ${2*N} NEURONAS</div><svg width="440" height="430" style="display:block;margin-top:8px">${s}</svg><div style="font-family:Anton;font-size:24px;margin-top:6px">ERROR MÁXIMO <span style="color:#E63027">${e.toFixed(2).replace(".",",")}</span></div></div>`}).join("");''')

# 3. Profundidad
out('uat_profundidad', 'COMPONER <span>DOBLA LOS TRAMOS</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px;display:grid;grid-template-columns:repeat(4,1fr);gap:26px" id="g"></div>
<div style="position:absolute;left:0;width:1600px;top:722px;text-align:center;font-family:Anton;font-size:30px">Cada capa aplica la misma función a la salida de la anterior, <span class="eq" style="font-size:30px;margin:0" data-tex="t(t(t(t(x))))"></span>. <span style="color:#E63027">Los tramos se duplican</span></div>''', PL + r'''
const relu=x=>Math.max(0,x),t=x=>2*relu(x)-4*relu(x-0.5);
document.getElementById("g").innerHTML=[1,2,3,4].map(L=>{const A=axes(330,330,0,1,-0.05,1.1,20),g=x=>{for(let i=0;i<L;i++)x=t(x);return x};
 return `<div class="blk${L==4?' red':''}"><div class="lbl" style="${L==4?'':'color:#1A1A1A'}">${L} ${L>1?"CAPAS":"CAPA"}</div><svg width="330" height="330" style="display:block;margin-top:8px">${A.s+curve(A,g,0,1,L==4?RED:INK,3.5,false)}</svg><div style="font-family:Anton;font-size:40px;margin-top:4px;color:${L==4?'#E63027':'#1A1A1A'}">${2**L} <span style="font-size:22px">TRAMOS</span></div></div>`}).join("");''',
 ref='Telgarsky, M. (2016). Benefits of depth in neural networks. <i>Proceedings of COLT</i>, 49, 1517–1539.')

# 4. Leshno
out('uat_leshno', 'CASI CUALQUIER <span>ACTIVACIÓN SIRVE</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1408px;display:grid;grid-template-columns:repeat(5,1fr);gap:22px" id="g"></div>
<div style="position:absolute;left:0;width:1600px;top:720px;text-align:center;font-family:Anton;font-size:34px">Funciona con cualquier activación <span style="color:#E63027">que no sea un polinomio</span></div>''', PL + r'''
const erf=x=>{const t=1/(1+0.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return x>=0?y:-y};
const F=[["SIGMOIDE",sgm,-0.2,1.2,1],["TANH",Math.tanh,-1.2,1.2,1],["RELU",x=>Math.max(0,x),-0.5,3,1],["GELU",x=>0.5*x*(1+erf(x/Math.SQRT2)),-0.5,3,1],["POLINOMIO z²",x=>x*x/3,-0.5,3,0]];
document.getElementById("g").innerHTML=F.map(([n,f,yl,yh,ok])=>{const A=axes(265,250,-3,3,yl,yh,16);
 return `<div class="blk${ok?'':' red'}"><div class="lbl" style="${ok?'color:#1A1A1A':''}">${n}</div><svg width="265" height="250" style="display:block;margin-top:8px">${A.s+curve(A,f,-3,3,ok?INK:RED,4,false)}</svg><div style="font-family:Anton;font-size:56px;line-height:1.1;color:${ok?'#1A1A1A':'#E63027'}">${ok?"✓":"✗"}</div></div>`}).join("");''',
 ref='Leshno, M., Lin, V. Y., Pinkus, A. y Schocken, S. (1993). Multilayer feedforward networks with a nonpolynomial activation function can approximate any function. <i>Neural Networks</i>, 6(6), 861–867.')
print('ok')

# ---------- Enunciado y significado ----------
REF_T = 'Hornik, K., Stinchcombe, M. y White, H. (1989). Multilayer feedforward networks are universal approximators. <i>Neural Networks</i>, 2(5), 359–366.'
ROW = lambda n, t, tex: f'<div style="display:grid;grid-template-columns:50px 240px 1fr;align-items:center;padding:28px 0;border-bottom:1px solid rgba(26,26,26,.12)"><span style="font-family:Anton;font-size:30px;color:#E63027">{n}</span><span style="font-family:Anton;font-size:22px;letter-spacing:1px">{t}</span><span class="eq" style="font-size:22px;margin:0;white-space:nowrap" data-tex="{tex}"></span></div>'
out('teorema', 'TEOREMA DE <span>APROXIMACIÓN UNIVERSAL</span>', '''
<div class="year">1989</div>
<style>.ph{position:absolute;left:1214px;top:236px;width:290px;height:377px;border:3px solid #1A1A1A;padding:8px;background:#F3EDE2}.ph img{width:100%;height:100%;object-fit:cover;display:block}</style>
<div class="ph"><img src="foto_cybenko.png"></div>
<div style="position:absolute;left:1214px;top:632px;width:290px;text-align:center"><div style="font-family:Anton;font-size:24px">GEORGE CYBENKO</div><div style="font-size:16px;opacity:.7;margin-top:4px">El primero en demostrarlo, 1989</div></div>
<div style="position:absolute;left:96px;top:236px;width:1060px" class="blk red"><div class="lbl">TEOREMA, HORNIK, STINCHCOMBE Y WHITE</div>
<div style="font-size:22px;line-height:1.65;margin-top:18px">
<p style="margin:0 0 20px">Sea <span data-tex="\\sigma:\\mathbb{R}\\to\\mathbb{R}"></span> una función de activación continua, acotada y no constante (por ejemplo, la sigmoide). Sea <span data-tex="I_n=[0,1]^n"></span> el hipercubo unitario en <span data-tex="\\mathbb{R}^n"></span>. Sea <span data-tex="f: I_n\\to\\mathbb{R}"></span> cualquier función continua.</p>
<p style="margin:0">Entonces, para todo <span data-tex="\\varepsilon>0"></span>, existen un entero <span data-tex="N"></span>, constantes reales <span data-tex="v_i,\\,b_i\\in\\mathbb{R}"></span> y vectores <span data-tex="w_i\\in\\mathbb{R}^n"></span> para <span data-tex="i=1,\\dots,N"></span>, tales que</p>
<div class="eq" style="font-size:28px;text-align:center;margin:26px 0;white-space:nowrap" data-tex="\\displaystyle\\Big|\\, f(x) - \\sum_{i=1}^{N} v_i\\, \\sigma\\big(w_i^{\\top} x + b_i\\big) \\Big| < \\varepsilon \\quad \\text{para todo } x\\in I_n"></div>
<p style="margin:0;opacity:.75">En otras palabras, las funciones que puede representar una red de una capa oculta son densas en <span data-tex="C(I_n)"></span>, el espacio de funciones continuas en <span data-tex="I_n"></span>.</p>
</div></div>''', '', ref=REF_T)

out('uat_significa', 'QUÉ <span>SIGNIFICA</span>', '''
<div id="wrap" style="position:absolute;left:0;top:240px;width:1600px;height:520px">
 <div id="fm" style="position:absolute;left:0;width:1600px;top:20px;text-align:center;font-size:56px"></div>
 <svg id="br" width="1600" height="520" style="position:absolute;left:0;top:0;overflow:visible"></svg>
 <div id="lb"></div>
</div>''', r'''
katex.render("\\displaystyle\\Big|\\, \\htmlId{p1}{f(x)} - \\htmlId{p2}{\\textcolor{#E63027}{\\sum_{i=1}^{N} v_i\\, \\sigma\\big(w_i^{\\top} x + b_i\\big)}} \\Big| < \\htmlId{p3}{\\varepsilon}",document.getElementById("fm"),{trust:true,strict:false});
const W=document.getElementById("wrap").getBoundingClientRect(),L=[["p1","LA FUNCIÓN","La que queremos<br>imitar",INK],["p2","LA RED","Una capa oculta con N neuronas<br>Más neuronas, más precisión",RED],["p3","EL ERROR","Tan pequeño<br>como quieras",INK]];
const FB=document.getElementById("fm").getBoundingClientRect();const y0=FB.bottom-W.top+18;let s="",h="";
L.forEach(([id,t,d,col])=>{const r=document.getElementById(id).getBoundingClientRect();let x1=r.left-W.left,x2=r.right-W.left;const cx=(x1+x2)/2;if(x2-x1<90){x1=cx-45;x2=cx+45}
 s+=`<path d="M${x1} ${y0} Q ${x1} ${y0+16} ${x1+14} ${y0+16} L ${cx-12} ${y0+16} Q ${cx} ${y0+16} ${cx} ${y0+30} Q ${cx} ${y0+16} ${cx+12} ${y0+16} L ${x2-14} ${y0+16} Q ${x2} ${y0+16} ${x2} ${y0}" fill="none" stroke="${col}" stroke-width="3"/>`;
 h+=`<div style="position:absolute;left:${cx-(id=="p2"?190:120)}px;width:${id=="p2"?380:240}px;top:${y0+48}px;text-align:center"><div style="font-family:Anton;font-size:34px;letter-spacing:2px;color:${col}">${t}</div><div style="font-size:22px;line-height:1.4;margin-top:8px;opacity:.8">${d}</div></div>`});
document.getElementById("br").innerHTML=s;document.getElementById("lb").innerHTML=h;''', ref=REF_T)
print('ok2')

# ---------- Profundidad en 3 diapos ----------
REF_TEL = 'Telgarsky, M. (2016). Benefits of depth in neural networks. <i>Proceedings of COLT</i>, 49, 1517–1539.'
out('prof_1', 'UNA CAPA PUEDE <span>NO ALCANZAR</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1000px" class="blk"><div class="lbl" style="color:#1A1A1A">NEURONAS PARA CALCULAR LA PARIDAD DE n BITS, ORDEN DE MAGNITUD</div><svg id="p" width="1000" height="470" style="display:block;margin-top:8px"></svg></div>
<div style="position:absolute;left:1150px;top:250px;width:354px;display:flex;flex-direction:column;gap:34px">
 <div><div class="lbl" style="color:#1A1A1A">UNA SOLA CAPA</div><div class="eq" style="font-size:44px;margin:6px 0 0" data-tex="2^{n}"></div></div>
 <div><div class="lbl">RED PROFUNDA</div><div class="eq" style="font-size:40px;margin:6px 0 0;color:#E63027" data-tex="O(n)"></div><div style="font-size:18px;opacity:.75;margin-top:4px">con <span data-tex="O(\\log n)"></span> capas</div></div>
 <div style="font-size:20px;line-height:1.45;opacity:.8">El teorema garantiza que la red existe, pero puede ser tan ancha que no sirva en la práctica</div>
</div>''', r'''
const W=1000,HH=470,pl=70,pb=46,ns=[2,4,6,8,10,12,14,16],X=i=>pl+40+i*(W-pl-80)/(ns.length-1),lo=0,hi=Math.log10(2**16),Y=v=>12+(hi-Math.log10(v))/(hi-lo)*(HH-pb-12);
let s="";[1,10,100,1000,10000].forEach(v=>s+=`<line x1="${pl}" y1="${Y(v)}" x2="${W}" y2="${Y(v)}" stroke="${INK}" stroke-opacity="${v==1?.4:.07}"/><text x="${pl-12}" y="${Y(v)+5}" text-anchor="end" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".6">${v.toLocaleString("es")}</text>`);
ns.forEach((n,i)=>s+=`<text x="${X(i)}" y="${HH-pb+26}" text-anchor="middle" font-family="DejaVu Sans" font-size="15" fill="${INK}" fill-opacity=".6">${n}</text>`);
s+=`<text x="${(pl+W)/2}" y="${HH-2}" text-anchor="middle" font-family="Anton" font-size="16" letter-spacing="2" fill="${INK}" fill-opacity=".6">BITS DE ENTRADA n</text>`;
const ln=(f,col,lab)=>{let p="";ns.forEach((n,i)=>p+=(i?"L":"M")+X(i)+" "+Y(f(n)));let r=`<path d="${p}" fill="none" stroke="${col}" stroke-width="5"/>`;ns.forEach((n,i)=>r+=`<circle cx="${X(i)}" cy="${Y(f(n))}" r="6" fill="${col}"/>`);const n=ns[ns.length-1];return r+`<text x="${X(col==RED?5:4)}" y="${Y(f(col==RED?12:10))+(col==RED?40:-26)}" text-anchor="middle" font-family="Anton" font-size="22" letter-spacing="1" fill="${col}">${lab}</text>`};
s+=ln(n=>2**n,INK,"UNA CAPA")+ln(n=>n,RED,"PROFUNDA");
document.getElementById("p").innerHTML=s;''', ref=REF_TEL)

out('prof_3', 'LA PROFUNDIDAD <span>GANA</span>', '''
<div style="position:absolute;left:96px;top:236px;width:1000px" class="blk red"><div class="lbl">TRAMOS QUE SE PUEDEN FORMAR CON LAS MISMAS NEURONAS RELU</div><svg id="p" width="1000" height="470" style="display:block;margin-top:8px"></svg></div>
<div style="position:absolute;left:1150px;top:250px;width:354px;display:flex;flex-direction:column;gap:26px">
 <div class="lbl">TELGARSKY, 2016</div>
 <div style="font-size:20px;line-height:1.5">Hay funciones que una red de profundidad <span data-tex="O(k)"></span> calcula con ancho polinomial, y una red de profundidad constante necesita ancho <span data-tex="2^{\\Omega(k)}"></span></div>
 <div style="border-top:3px solid #1A1A1A;padding-top:18px"><div class="lbl" style="color:#1A1A1A">REGIONES LINEALES CON RELU</div>
  <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:10px;font-size:18px"><span>Una capa</span><span class="eq" style="font-size:28px;margin:0" data-tex="O(n)"></span></div>
  <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;font-size:18px;color:#E63027"><span>L capas</span><span class="eq" style="font-size:28px;margin:0" data-tex="O\\big((n/d)^{dL}\\big)"></span></div></div>
</div>''', r'''
const W=1000,HH=470,pl=70,pb=46,Ls=[1,2,3,4,5,6,7,8,9,10],X=L=>pl+30+(L-1)*(W-pl-60)/9,lo=0,hi=Math.log10(1024),Y=v=>12+(hi-Math.log10(v))/(hi-lo)*(HH-pb-12);
let s="";[1,10,100,1000].forEach(v=>s+=`<line x1="${pl}" y1="${Y(v)}" x2="${W}" y2="${Y(v)}" stroke="${INK}" stroke-opacity="${v==1?.4:.07}"/><text x="${pl-12}" y="${Y(v)+5}" text-anchor="end" font-family="DejaVu Sans" font-size="14" fill="${INK}" fill-opacity=".6">${v.toLocaleString("es")}</text>`);
Ls.forEach(L=>s+=`<text x="${X(L)}" y="${HH-pb+26}" text-anchor="middle" font-family="DejaVu Sans" font-size="15" fill="${INK}" fill-opacity=".6">${2*L}</text>`);
s+=`<text x="${(pl+W)/2}" y="${HH-2}" text-anchor="middle" font-family="Anton" font-size="16" letter-spacing="2" fill="${INK}" fill-opacity=".6">NEURONAS EN TOTAL</text>`;
const ln=(f,col,lab,dy)=>{let p="";Ls.forEach((L,i)=>p+=(i?"L":"M")+X(L)+" "+Y(f(L)));let r=`<path d="${p}" fill="none" stroke="${col}" stroke-width="5"/>`;Ls.forEach(L=>r+=`<circle cx="${X(L)}" cy="${Y(f(L))}" r="6" fill="${col}"/>`);return r+`<text x="${X(col==RED?6:8)-(col==RED?60:0)}" y="${Y(f(col==RED?6:8))+(col==RED?-30:40)}" text-anchor="${col==RED?"end":"middle"}" font-family="Anton" font-size="22" letter-spacing="1" fill="${col}">${lab}</text>`};
s+=ln(L=>2*L+1,INK,"UNA CAPA, CRECE DE A POCO",44)+ln(L=>2**L,RED,"CAPAS DE 2, SE DUPLICA",44);
document.getElementById("p").innerHTML=s;''', ref=REF_TEL)
print('ok3')

print('ok4')
