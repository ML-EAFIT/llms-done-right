import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen60 import page, svg, INK, RED, PAPER
OUT = os.path.dirname(os.path.abspath(__file__))
TITLE = 'LA PROFUNDIDAD <span>AHORRA NEURONAS</span>'

def saw(W, H, k, col, sw=4, pad=4, dash=False):
    n = 2**k
    d = " ".join(("L" if i else "M")+f"{pad+i*(W-2*pad)/n:.1f} {(H-pad) if i%2==0 else pad:.1f}" for i in range(n+1))
    da = ' stroke-dasharray="10 8"' if dash else ''
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linejoin="round"{da}/>'

def base(W, H, ink=INK, op=.35):
    return f'<line x1="0" y1="{H-4}" x2="{W}" y2="{H-4}" stroke="{ink}" stroke-opacity="{op}" stroke-width="2"/>'

P = {}

# A. Filas: cada capa es una franja horizontal
rows = ""
for i, k in enumerate([1, 2, 3, 4]):
    y = 300 + i*125; c = RED if k == 4 else INK
    rows += f'<div class="a lbl" style="left:640px;top:{y+30}px;color:{c}">{k} CAPA{"S" if k>1 else ""}</div>'
    rows += svg(620, 90, base(620, 90) + saw(620, 90, k, c), 780, y)
    rows += f'<div class="a" style="left:1430px;top:{y+20}px;font-family:Anton;font-size:40px;color:{c};text-align:right;width:74px">{2**k}</div>'
P["A"] = page(f'''
<div class="a" style="left:96px;top:300px;width:470px">
 <div class="t" style="font-size:26px;line-height:1.5;opacity:.9">El ejemplo es una <b>sierra</b>: una línea que sube y baja.</div>
 <div class="t" style="font-size:26px;line-height:1.5;opacity:.9;margin-top:26px">Cada capa tiene solo <b>2 neuronas</b>, repite la sierra y <b style="color:{RED}">duplica los tramos</b>.</div>
 <div style="margin-top:46px;border-top:4px solid {INK};padding-top:18px"><div class="big" style="font-size:64px;color:{RED}">65.536</div><div class="lbl" style="margin-top:6px">TRAMOS CON 16 CAPAS</div></div>
</div>
<div class="a lbl" style="left:1380px;top:262px;width:124px;text-align:right;opacity:.6">TRAMOS</div>
{rows}''', title=TITLE)

# B. Cuatro gráficas en fila, minimalistas, con número grande
cols = ""
for i, k in enumerate([1, 2, 3, 4]):
    x = 96 + i*362; c = RED if k == 4 else INK
    cols += svg(320, 200, base(320, 200) + saw(320, 200, k, c), x, 360)
    cols += f'<div class="a big" style="left:{x}px;top:600px;font-size:72px;color:{c}">{2**k}</div>'
    cols += f'<div class="a lbl" style="left:{x}px;top:684px;color:{c}">TRAMOS CON {k} CAPA{"S" if k>1 else ""}</div>'
P["B"] = page(f'''
<div class="a t" style="left:96px;top:250px;width:1408px;font-size:26px;opacity:.9">El ejemplo es una <b>sierra</b>. Cada capa, con solo 2 neuronas, la repite y <b style="color:{RED}">duplica los tramos</b></div>
{cols}
<div class="a t" style="left:96px;top:770px">Con 16 capas, 65.536 tramos</div>''', title=TITLE)

# C. Una sola gráfica grande: 1 capa contra 4 capas superpuestas
g = base(1408, 360) + saw(1408, 360, 1, INK, sw=3, dash=True) + saw(1408, 360, 4, RED, sw=5)
P["C"] = page(f'''
<div class="a t" style="left:96px;top:250px;width:1408px;font-size:26px;opacity:.9">El ejemplo es una <b>sierra</b>. Cada capa, con solo 2 neuronas, la repite y <b style="color:{RED}">duplica los tramos</b></div>
{svg(1408, 360, g, 96, 330)}
<div class="a" style="left:96px;top:730px;display:flex;gap:80px;align-items:baseline">
 <div><span class="big" style="font-size:48px">2</span> <span class="lbl">TRAMOS CON 1 CAPA</span></div>
 <div style="color:{RED}"><span class="big" style="font-size:48px">16</span> <span class="lbl">TRAMOS CON 4 CAPAS</span></div>
 <div style="color:{RED}"><span class="big" style="font-size:48px">65.536</span> <span class="lbl">TRAMOS CON 16 CAPAS</span></div>
</div>''', title=TITLE)

# D. Escalera: cada gráfica crece en altura con las capas, fondo tinta
cols = ""
for i, k in enumerate([1, 2, 3, 4]):
    x = 96 + i*362; c = RED if k == 4 else PAPER
    cols += svg(320, 220, base(320, 220, PAPER, .3) + saw(320, 220, k, c), x, 340)
    cols += f'<div class="a" style="left:{x}px;top:590px;border-top:4px solid {c};width:320px;padding-top:14px"><span class="big" style="font-size:56px;color:{c}">{2**k}</span> <span class="lbl" style="color:{c}">TRAMOS</span><div class="lbl" style="opacity:.6;margin-top:6px">{k} CAPA{"S" if k>1 else ""}</div></div>'
P["D"] = page(f'''
<div class="a t" style="left:96px;top:250px;width:1408px;font-size:26px;opacity:.9">El ejemplo es una <b>sierra</b>. Cada capa, con solo 2 neuronas, la repite y <b style="color:{RED}">duplica los tramos</b></div>
{cols}
<div class="a t" style="left:96px;top:770px">Con 16 capas, 65.536 tramos</div>''', bg=INK, ink=PAPER, title=TITLE)

for k, h in P.items():
    open(f'{OUT}/p60b_{k}.html', 'w').write(h)
