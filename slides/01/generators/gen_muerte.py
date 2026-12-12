import sys, json, shutil
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
REF = 'Naskręcki, B. (s. f.). Activation functions and the vanishing gradient. En <i>Classical Foundations of Artificial Neural Networks</i>. bnaskrecki.faculty.wmi.amu.edu.pl/nnets'
FR = json.load(open('muerte_frames.json'))
LAB = ['ANTES DE ENTRENAR', 'PASO 10', 'PASO 20', 'PASO 50', 'PASO 300']
for k, f in enumerate(FR[:1]):
    prev = FR[k - 1] if k else None
    n = sum(f['d1']) + sum(f['d2'])
    prog = ''.join(f'<i style="display:block;width:46px;height:8px;background:{"#E63027" if j <= k else "#1A1A1A"};opacity:{1 if j <= k else .15}"></i>' for j in range(5))
    final = k == 4
    body = f'''
<div style="position:absolute;left:96px;top:236px;width:820px" class="blk red"><div class="lbl">LA RED</div><svg id="n" viewBox="0 0 1000 470" width="820" height="385" style="display:block;margin-top:30px"></svg></div>
<div style="position:absolute;left:970px;top:236px;width:534px;display:grid;grid-template-columns:1fr 1fr;gap:26px 30px">
 <div class="blk"><div class="lbl" style="color:#1A1A1A">LA FUNCIÓN</div><svg id="f" width="252" height="150" style="display:block;margin-top:6px"></svg><div class="eq" style="font-size:22px;margin:4px 0 0" data-tex="\\mathrm{{ReLU}}(z) = \\max(0,\\, z)"></div></div>
 <div class="blk"><div class="lbl" style="color:#1A1A1A">LOS DATOS</div><svg id="d" width="252" height="190" style="display:block;margin-top:6px"></svg><div style="font-size:15px;opacity:.7">360 puntos, dos espirales</div></div>
 <div class="blk red" style="grid-column:1 / 3"><div class="lbl">LOS PARÁMETROS</div>
  <table style="width:100%;font-size:18px;border-collapse:collapse;margin-top:6px">
   <tr><td style="padding:5px 0;opacity:.7">Arquitectura</td><td style="font-family:Anton;font-size:22px;text-align:right">2 → 12 → 12 → 1</td></tr>
   <tr><td style="padding:5px 0;opacity:.7">Activación oculta</td><td style="font-family:Anton;font-size:22px;text-align:right">RELU</td></tr>
   <tr><td style="padding:5px 0;opacity:.7">Salida y pérdida</td><td style="font-family:Anton;font-size:22px;text-align:right">SIGMOIDE, ENTROPÍA CRUZADA</td></tr>
   <tr><td style="padding:5px 0;opacity:.7">Tasa de aprendizaje</td><td style="font-family:Anton;font-size:26px;text-align:right;color:#E63027">η = 3</td></tr>
   <tr><td style="padding:5px 0;opacity:.7">Pasos de entrenamiento</td><td style="font-family:Anton;font-size:22px;text-align:right">300</td></tr>
  </table></div>
</div>
<span class="tag" style="position:absolute;right:96px;top:786px;background:#E63027;color:#fff;font-size:20px;padding:12px 20px">VAMOS A LA ANIMACIÓN &#9654;</span>
<div style="position:absolute;left:96px;top:800px;display:flex;gap:30px;font-size:17px;align-items:center">
 <span style="display:flex;align-items:center;gap:10px"><svg width="22" height="22"><circle cx="11" cy="11" r="9" fill="#E63027"/></svg>Viva</span>
 <span style="display:flex;align-items:center;gap:10px"><svg width="22" height="22"><circle cx="11" cy="11" r="9" fill="#1A1A1A" fill-opacity=".12" stroke="#1A1A1A" stroke-opacity=".35" stroke-width="1.5"/><path d="M7 7L15 15M15 7L7 15" stroke="#1A1A1A" stroke-width="2"/></svg>Muerta</span>
 <span style="display:flex;align-items:center;gap:10px"><svg width="26" height="26"><circle cx="13" cy="13" r="9" fill="#1A1A1A" fill-opacity=".12"/><circle cx="13" cy="13" r="12" fill="none" stroke="#E63027" stroke-width="2.5"/></svg>Murió en este tramo</span></div>'''
    js = 'const DX=' + json.dumps(json.load(open('espiral.json'))['X']) + ';const DY=' + json.dumps(json.load(open('espiral.json'))['Y']) + ';const F=' + json.dumps(f) + ';const P=' + json.dumps(prev) + ';' + r'''
const W=1000,HH=470,N=12,tp=24,gap=(HH-90)/(N-1),cols=[110,400,690,900];
const ys=n=>n==1?[tp+gap*(N-1)/2]:n==2?[tp+gap*3,tp+gap*8]:[...Array(n)].map((_,i)=>tp+i*gap);
const L=[{n:2},{n:12,d:F.d1,p:P?P.d1:null},{n:12,d:F.d2,p:P?P.d2:null},{n:1}],Y=L.map(l=>ys(l.n));
const dead=(l,i)=>L[l].d?L[l].d[i]:false,isNew=(l,i)=>L[l].d&&L[l].d[i]&&(!L[l].p||!L[l].p[i]);
let s="";
for(let l=0;l<3;l++)Y[l].forEach((a,i)=>Y[l+1].forEach((b,j)=>{const off=dead(l,i)||dead(l+1,j);
 s+=`<line x1="${cols[l]}" y1="${a}" x2="${cols[l+1]}" y2="${b}" stroke="${off?INK:RED}" stroke-opacity="${off?.05:.22}" stroke-width="1.3"/>`}));
L.forEach((ly,l)=>Y[l].forEach((y,i)=>{const x=cols[l],r=l==0||l==3?20:15;
 if(l==0||l==3){s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${PAPER}" stroke="${INK}" stroke-width="3"/><text x="${x}" y="${y+7}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="19" fill="${INK}">${l==0?(i?"x₂":"x₁"):"y"}</text>`;return}
 if(dead(l,i)){s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${PAPER}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" fill-opacity=".12" stroke="${INK}" stroke-opacity=".35" stroke-width="1.5"/><path d="M${x-6} ${y-6}L${x+6} ${y+6}M${x+6} ${y-6}L${x-6} ${y+6}" stroke="${INK}" stroke-width="2.2"/>`;
  if(isNew(l,i))s+=`<circle cx="${x}" cy="${y}" r="${r+6}" fill="none" stroke="${RED}" stroke-width="3"/>`}
 else s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${RED}"/>`}));
["ENTRADA","CAPA 1","CAPA 2","SALIDA"].forEach((t,l)=>s+=`<text x="${cols[l]}" y="${HH-4}" text-anchor="middle" font-family="Anton" font-size="17" letter-spacing="2" fill="${INK}" fill-opacity=".6">${t}</text>`);
document.getElementById("n").innerHTML=s;
{const W=252,H=150,X=z=>W/2+z*(W/2-10)/3,Yf=v=>H-22-v*(H-34)/3;let g=`<rect width="${W}" height="${H}" fill="${INK}" fill-opacity=".03"/><line x1="0" y1="${Yf(0)}" x2="${W}" y2="${Yf(0)}" stroke="${INK}" stroke-opacity=".35"/><line x1="${X(0)}" y1="0" x2="${X(0)}" y2="${H}" stroke="${INK}" stroke-opacity=".35"/>`;
 g+=`<path d="M${X(-3)} ${Yf(0)} L${X(0)} ${Yf(0)} L${X(3)} ${Yf(3)}" fill="none" stroke="${RED}" stroke-width="4"/>`;document.getElementById("f").innerHTML=g}
{const W=252,H=190,R=1.0,T=([x,y])=>[W/2+x/R*(H/2-6),H/2-y/R*(H/2-6)];let g="";DX.forEach((p,i)=>{const q=T(p);g+=DY[i]?`<circle cx="${q[0]}" cy="${q[1]}" r="2.6" fill="${RED}"/>`:`<circle cx="${q[0]}" cy="${q[1]}" r="2.2" fill="${PAPER}" stroke="${INK}" stroke-width="1.2"/>`});document.getElementById("d").innerHTML=g}'''
    page(99, 'CÓMO MUERE <span>UNA RED RELU</span>', body, js)
    shutil.move('diapo99.html', 'src/muerte_red.html')
print('ok')
