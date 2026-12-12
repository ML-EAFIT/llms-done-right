import sys
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
REF = 'Bengio, Y., Simard, P. y Frasconi, P. (1994). Learning long-term dependencies with gradient descent is difficult. <i>IEEE Transactions on Neural Networks</i>, 5(2), 157–166.'
body = '''
<div style="position:absolute;left:96px;top:236px;width:1408px" class="blk red"><div class="lbl">CUÁNTO GRADIENTE LLEGA A CADA CAPA DE UNA RED CON SIGMOIDE</div>
 <svg id="n" width="1408" height="480" style="display:block;margin-top:6px"></svg></div>
<div style="position:absolute;right:96px;top:780px;display:flex;align-items:center;gap:20px">
 <span style="font-family:Anton;font-size:26px">¿Cómo evitarlo?</span>
 <span class="tag" style="background:#E63027;color:#fff;font-size:20px;padding:10px 20px">VEAMOS ALGUNAS ESTRATEGIAS &#9654;</span></div>'''
js = r'''
const Lc=6,ys=[25,80,135,190],x0=110,dx=(1408-220)/(Lc-1);let s=`<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${RED}"/></marker></defs>`;
const g=l=>Math.pow(0.25,Lc-1-l),op=l=>0.08+0.92*Math.pow(g(l),0.28);
for(let l=0;l<Lc-1;l++)ys.forEach(a=>ys.forEach(b=>s+=`<line x1="${x0+l*dx}" y1="${a}" x2="${x0+(l+1)*dx}" y2="${b}" stroke="${RED}" stroke-opacity="${(op(l)*0.55).toFixed(2)}" stroke-width="1.5"/>`));
for(let l=0;l<Lc;l++){const x=x0+l*dx;ys.forEach(y=>s+=`<circle cx="${x}" cy="${y}" r="24" fill="${PAPER}"/><circle cx="${x}" cy="${y}" r="24" fill="${RED}" fill-opacity="${op(l).toFixed(2)}" stroke="${INK}" stroke-opacity=".45" stroke-width="2"/>`);
 s+=`<text x="${x}" y="248" text-anchor="middle" font-family="Anton" font-size="18" letter-spacing="2" fill="${INK}" fill-opacity=".7">CAPA ${l+1}</text>`;
 const v=g(l),t=v>=1?"1":v.toFixed(v<0.01?4:(v<0.1?3:2)).replace(".",",");
 s+=`<text x="${x}" y="305" text-anchor="middle" font-family="Anton" font-size="${l==Lc-1?44:34}" fill="${l==Lc-1?RED:INK}" fill-opacity="${(0.35+0.65*op(l)).toFixed(2)}">${t}</text>`;
 if(l<Lc-1)s+=`<text x="${x+dx/2}" y="296" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="17" fill="${RED}">× 0,25</text>`}
s+=`<line x1="${x0+(Lc-1)*dx}" y1="385" x2="${x0+18}" y2="385" stroke="${RED}" stroke-width="4" marker-end="url(#ar)"/>`;
s+=`<text x="${x0+(Lc-1)*dx/2}" y="420" text-anchor="middle" font-family="Anton" font-size="20" letter-spacing="3" fill="${RED}">EL GRADIENTE VIAJA HACIA ATRÁS Y SE ENCOGE</text>`;
s+=`<text x="${x0}" y="345" text-anchor="middle" font-family="Anton" font-size="17" letter-spacing="2" fill="${INK}" fill-opacity=".55">CASI NO APRENDE</text><text x="${x0+(Lc-1)*dx}" y="345" text-anchor="middle" font-family="Anton" font-size="17" letter-spacing="2" fill="${RED}">APRENDE</text>`;
document.getElementById("n").innerHTML=s;'''
page(int(sys.argv[1]), 'LAS PRIMERAS CAPAS <span>DEJAN DE APRENDER</span>', body, js)
print('ok')
