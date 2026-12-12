import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen60 import page, svg, mininet, INK, RED, PAPER
from gen_p60b import saw, base
OUT = os.path.dirname(os.path.abspath(__file__))
KATEX_HEAD = '<link rel="stylesheet" href="katex/katex.min.css"><script src="katex/katex.min.js"></script>'
KATEX_RUN = "<script>document.querySelectorAll('[data-tex]').forEach(e=>katex.render(e.dataset.tex,e,{throwOnError:false}));</script>"
tx = lambda s: f'<span data-tex="{s}"></span>'
kx = lambda h: h.replace('<style>', KATEX_HEAD + '<style>', 1).replace('</body>', KATEX_RUN + '</body>')

# ---------- diapo 1: el teorema (mismo esquema que la diapo de Cybenko) ----------
teo = f'''
<div class="a" style="left:96px;top:236px;width:1040px;border-top:6px solid {RED};padding-top:14px">
 <div class="lbl" style="color:{RED}">TEOREMA, TELGARSKY</div>
 <div style="font-size:27px;line-height:1.65;margin-top:26px">
  <p>Para todo entero positivo {tx("k")}, existe una función {tx("f:[0,1]\\to[0,1]")} que una red ReLU con {tx("\\Theta(k^3)")} capas y {tx("\\Theta(1)")} neuronas por capa calcula exactamente.</p>
  <p style="margin-top:30px">Cualquier red de profundidad {tx("O(k)")} que aproxime a {tx("f")} necesita {tx("\\Omega(2^k)")} neuronas.</p>
  <p style="margin-top:30px;opacity:.7;font-size:23px">En otras palabras, con poca profundidad el ancho tiene que crecer de forma exponencial.</p>
 </div>
</div>
<div class="a" style="left:1214px;top:236px;width:290px;height:377px;border:3px solid {INK};padding:8px;background:{PAPER}"><img src="foto_telgarsky.png" style="width:100%;height:100%;object-fit:cover;display:block"></div>
<div class="a" style="left:1214px;top:632px;width:290px;text-align:center"><div style="font-family:Anton;font-size:24px">MATUS TELGARSKY</div><div style="font-size:16px;opacity:.7;margin-top:4px">Lo demostró en 2016</div></div>
'''
open(f'{OUT}/prof_0.html', 'w').write(kx(page(teo, title='LA PROFUNDIDAD <span>AHORRA NEURONAS</span>')))

# ---------- diapo 2: la función f ----------
rows = ""
for i, k in enumerate([1, 2, 3, 4]):
    y = 372 + i*108; c = RED if k == 4 else INK
    rows += f'<div class="a lbl" style="left:96px;top:{y+26}px;color:{c}">{k} CAPA{"S" if k>1 else ""}</div>'
    rows += svg(250, 80, mininet(250, 80, [1] + [2]*k + [1], col=c, r=7, edge_op=.45), 230, y+4)
    rows += svg(860, 80, base(860, 80) + saw(860, 80, k, c, sw=4), 540, y)
    rows += f'<div class="a" style="left:1424px;top:{y+14}px;width:80px;text-align:right;font-family:Anton;font-size:44px;color:{c}">{2**k}</div>'
fun = f'''
<div class="a rule" style="left:96px;top:236px;width:1408px"></div>
<div class="a t" style="left:96px;top:258px;width:1408px;font-size:24px;opacity:.9">Una <b>sierra</b>: sube y baja. Cada capa de la red tiene 2 neuronas, repite la sierra y <b style="color:{RED}">duplica los tramos</b></div>
<div class="a lbl" style="left:230px;top:330px;opacity:.55;font-size:16px">RED</div>
<div class="a lbl" style="left:540px;top:330px;opacity:.55;font-size:16px">FUNCIÓN QUE CALCULA</div>
<div class="a lbl" style="left:1404px;top:330px;width:100px;text-align:right;opacity:.55;font-size:16px">TRAMOS</div>
{rows}
'''
open(f'{OUT}/prof_0b.html', 'w').write(kx(page(fun, title=f'LA FUNCIÓN <span>DEL TEOREMA</span>')))
