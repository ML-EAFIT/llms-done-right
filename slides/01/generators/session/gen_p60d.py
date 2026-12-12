import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen60 import page, svg, INK, RED, PAPER
from gen_p60b import saw, base, TITLE
OUT = os.path.dirname(os.path.abspath(__file__))

KATEX_HEAD = '<link rel="stylesheet" href="katex/katex.min.css"><script src="katex/katex.min.js"></script>'
KATEX_RUN = "<script>document.querySelectorAll('[data-tex]').forEach(e=>katex.render(e.dataset.tex,e,{throwOnError:false}));</script>"
tx = lambda s: f'<span data-tex="{s}"></span>'

from gen60 import mininet
rows = ""
for i, k in enumerate([1, 2, 3, 4]):
    y = 420 + i*84; c = RED if k == 4 else INK
    rows += f'<div class="a lbl" style="left:844px;top:{y-10}px;color:{c};font-size:15px">{k} CAPA{"S" if k>1 else ""}</div>'
    rows += svg(170, 64, mininet(170, 64, [1] + [2]*k + [1], col=c, r=5.5, edge_op=.45), 830, y+14)
    rows += svg(380, 58, base(380, 58) + saw(380, 58, k, c, sw=3.5), 1030, y)
    rows += f'<div class="a" style="left:1440px;top:{y+8}px;width:64px;text-align:right;font-family:Anton;font-size:32px;color:{c}">{2**k}</div>'
body = f'''
<div class="a rule" style="left:96px;top:236px;width:680px;border-color:{RED}"></div>
<div class="a lbl" style="left:96px;top:254px;color:{RED}">TEOREMA</div>
<div class="a" style="left:96px;top:300px;width:210px;height:273px;border:3px solid {INK};padding:7px;background:{PAPER}"><img src="foto_telgarsky.png" style="width:100%;height:100%;object-fit:cover;display:block"></div>
<div class="a" style="left:96px;top:590px;width:210px"><div style="font-family:Anton;font-size:24px">MATUS TELGARSKY</div><div style="font-size:16px;opacity:.7;margin-top:4px">Lo demostró en 2016</div></div>
<div class="a" style="left:340px;top:300px;width:436px;font-size:21px;line-height:1.65">
 <p>Para todo entero positivo {tx("k")}, existe una función {tx("f:[0,1]\\to[0,1]")} que una red ReLU con {tx("\\Theta(k^3)")} capas y {tx("\\Theta(1)")} neuronas por capa calcula exactamente.</p>
 <p style="margin-top:22px;padding-top:18px;border-top:2px solid rgba(26,26,26,.15)">Cualquier red de profundidad {tx("O(k)")} que aproxime a {tx("f")} necesita {tx("\\Omega(2^k)")} neuronas.</p>
</div>

<div class="a rule" style="left:844px;top:236px;width:660px"></div>
<div class="a lbl" style="left:844px;top:254px">LA FUNCIÓN {tx("f")}</div>
<div class="a t" style="left:844px;top:298px;width:660px;font-size:21px;line-height:1.55">Una <b>sierra</b>: sube y baja. Cada capa de la red tiene 2 neuronas, repite la sierra y <b style="color:{RED}">duplica los tramos</b></div>
<div class="a lbl" style="left:1380px;top:386px;width:124px;text-align:right;opacity:.6;font-size:15px">TRAMOS</div>
{rows}
'''
html = page(body, title=TITLE).replace('<style>', KATEX_HEAD + '<style>', 1).replace('</body>', KATEX_RUN + '</body>')
open(f'{OUT}/prof_0.html', 'w').write(html)
