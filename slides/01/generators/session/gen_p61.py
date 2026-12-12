import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen60 import page, svg, mininet, INK, RED, PAPER
OUT = os.path.dirname(os.path.abspath(__file__))

wide = mininet(520, 250, [1, 18, 1], r=5.5, edge_op=.18)
deepn = mininet(560, 120, [1, 2, 2, 2, 2, 2, 2, 1], col=RED, r=9, edge_op=.45)

body = f'''
<div class="a rule" style="left:96px;top:236px;width:660px"></div>
<div class="a lbl" style="left:96px;top:254px">UNA SOLA CAPA, MUY ANCHA</div>
{svg(520, 250, wide, 166, 290)}
<div class="a" style="left:96px;top:556px;display:flex;align-items:baseline;gap:14px"><span class="big" style="font-size:52px">65.535</span><span class="lbl">NEURONAS PARA LA SIERRA</span></div>

<div class="a rule" style="left:844px;top:236px;width:660px;border-color:{RED}"></div>
<div class="a lbl" style="left:844px;top:254px;color:{RED}">MUCHAS CAPAS, ANGOSTA</div>
{svg(560, 120, deepn, 894, 355)}
<div class="a" style="left:844px;top:556px;display:flex;align-items:baseline;gap:14px;color:{RED}"><span class="big" style="font-size:52px">32</span><span class="lbl">NEURONAS PARA LA SIERRA</span></div>

<div class="a" style="left:96px;top:700px;width:1408px;border-top:3px solid {INK};padding-top:26px;text-align:center;font-family:Anton;font-size:32px;line-height:1.3">No existe un teorema que garantice que la profundidad generalice mejor,<br><span style="color:{RED}">pero en los experimentos ha mostrado muy buenos resultados</span></div>
'''
open(f'{OUT}/prof_1.html', 'w').write(page(body, title='ANCHO CONTRA <span>PROFUNDIDAD</span>'))
