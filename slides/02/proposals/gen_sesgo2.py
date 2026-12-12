import math, random
OUT = '/home/claude/clase2/'
INK, RED, PAPER = '#1A1A1A', '#E63027', '#F3EDE2'

def page(body, bg=RED):
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1600px;height:900px;overflow:hidden;font-family:'DejaVu Sans',sans-serif}}
.slide{{position:relative;width:1600px;height:900px;overflow:hidden;background:{bg}}}
.a{{position:absolute}}.A{{font-family:Anton;font-weight:400}}
.foot{{position:absolute;left:0;right:0;bottom:0;height:112px;background:#141414;display:flex;align-items:center;justify-content:space-between;padding:0 96px;font-size:22px}}
</style></head><body><div class="slide">
{body}
<div class="foot"><span style="color:{PAPER}">Jerónimo Hoyos Botero</span></div>
</div></body></html>"""

def kicker(color=INK, top=96):
    return f'<div class="a" style="left:96px;top:{top}px;font-size:20px;letter-spacing:10px;color:{color};font-weight:bold">LLMS DONE RIGHT</div>'

# --- pequeños diagramas de cada sesgo ---
def conv_icon(s=220, col=INK, acc=RED):
    n = 6; c = s / n; o = ''
    for i in range(n):
        for j in range(n):
            o += f'<rect x="{j*c+2:.0f}" y="{i*c+2:.0f}" width="{c-4:.0f}" height="{c-4:.0f}" fill="{col}" fill-opacity="{.12 if not (1<=i<=3 and 2<=j<=4) else .55}"/>'
    o += f'<rect x="{2*c-3:.0f}" y="{1*c-3:.0f}" width="{3*c+6:.0f}" height="{3*c+6:.0f}" fill="none" stroke="{acc}" stroke-width="6"/>'
    return f'<svg width="{s}" height="{s}">{o}</svg>'

def rnn_icon(w=300, h=220, col=INK, acc=RED):
    xs = [30 + i * 60 for i in range(5)]; y = h / 2; o = ''
    for i in range(4):
        o += f'<line x1="{xs[i]+16}" y1="{y}" x2="{xs[i+1]-16}" y2="{y}" stroke="{acc}" stroke-width="5"/>'
        o += f'<polygon points="{xs[i+1]-16},{y} {xs[i+1]-28},{y-7} {xs[i+1]-28},{y+7}" fill="{acc}"/>'
    for x in xs:
        o += f'<circle cx="{x}" cy="{y}" r="16" fill="{col}"/>'
        o += f'<line x1="{x}" y1="{y+60}" x2="{x}" y2="{y+18}" stroke="{col}" stroke-opacity=".5" stroke-width="3"/>'
        o += f'<rect x="{x-9}" y="{y+60}" width="18" height="18" fill="{col}" fill-opacity=".35"/>'
    return f'<svg width="{w}" height="{h}">{o}</svg>'

def att_icon(w=300, h=220, col=INK, acc=RED):
    xs = [30 + i * 60 for i in range(5)]; y = h - 50; o = ''
    for i in range(5):
        for j in range(i + 1, 5):
            hh = (xs[j] - xs[i]) * .55
            o += f'<path d="M{xs[i]} {y} C{xs[i]} {y-hh} {xs[j]} {y-hh} {xs[j]} {y}" fill="none" stroke="{acc if i==1 else col}" stroke-opacity="{1 if i==1 else .3}" stroke-width="{4 if i==1 else 2.5}"/>'
    for x in xs:
        o += f'<circle cx="{x}" cy="{y}" r="14" fill="{col}"/>'
    return f'<svg width="{w}" height="{h}">{o}</svg>'

P = {}

# A. Tipográfica: "CON SESGO" inclinado (el sesgo hecho letra)
P['A'] = page(kicker() + f'''
<div class="a A" style="left:88px;top:190px;font-size:190px;line-height:.9;color:#fff">ARQUITECTURAS</div>
<div class="a A" style="left:110px;top:370px;font-size:190px;line-height:.9;color:{INK};transform:skewX(-16deg);transform-origin:left">CON SESGO</div>
<div class="a" style="left:96px;top:620px;width:90px;height:4px;background:{INK}"></div>
<div class="a" style="left:1030px;top:400px;opacity:.9">{conv_icon(200, INK, '#fff')}</div>
<div class="a" style="left:1240px;top:400px;opacity:.9">{att_icon(300, 200, INK, '#fff')}</div>
''')

# B. Tres arquitecturas, tres sesgos (panel crema a la derecha)
cols = [("CONVOLUCIONAL", "Lo cercano importa", conv_icon(170)),
        ("RECURRENTE", "El orden importa", rnn_icon(290, 170)),
        ("TRANSFORMER", "Todo con todo", att_icon(290, 170))]
rows = ''.join(f'<div style="display:flex;align-items:center;gap:30px;border-top:3px solid {INK};padding:14px 0"><div style="width:290px;display:flex;justify-content:center">{ic}</div><div><div class="A" style="font-size:34px;color:{INK}">{t}</div><div style="font-size:19px;color:{INK};opacity:.7;margin-top:4px">{d}</div></div></div>' for t, d, ic in cols)
P['B'] = page(f'''
<div class="a" style="left:820px;top:0;width:780px;height:900px;background:{PAPER}"></div>
{kicker()}
<div class="a A" style="left:90px;top:260px;font-size:104px;line-height:.98;color:#fff">ARQUITECTURAS<br><span style="color:{INK}">CON SESGO</span></div>
<div class="a" style="left:96px;top:520px;width:90px;height:4px;background:{INK}"></div>
<div class="a" style="left:96px;top:550px;width:620px;font-size:23px;line-height:1.5;color:{INK}">Cada red trae supuestos sobre el dato antes de verlo</div>
<div class="a" style="left:880px;top:90px;width:640px">{rows}</div>
''')

# C. Cuadrícula de píxeles a todo el fondo y franja negra inclinada con el título
random.seed(5); grid = ''; c = 60
for i in range(16):
    for j in range(28):
        v = max(0, 1 - (math.hypot(j - 19, (i - 7) * 1.1) - 5) ** 2 / 6) + random.random() * .08
        grid += f'<rect x="{j*c}" y="{i*c}" width="{c-5}" height="{c-5}" fill="{INK}" fill-opacity="{.05+.55*min(1,v):.2f}"/>'
P['C'] = page(f'''
<svg class="a" style="left:0;top:0" width="1600" height="900">{grid}</svg>
<div class="a" style="left:-60px;top:300px;width:1720px;height:280px;background:{INK};transform:rotate(-6deg)"></div>
<div class="a A" style="left:110px;top:318px;font-size:118px;line-height:1.02;color:{PAPER};transform:rotate(-6deg);transform-origin:left">ARQUITECTURAS<br><span style="color:{RED}">CON SESGO</span></div>
{kicker()}
''')

# D. Fondo tinta, título rojo inclinado, tres diagramas abajo
icons = ''.join(f'<div style="text-align:center"><div style="height:180px;display:flex;align-items:center;justify-content:center">{ic}</div><div class="A" style="font-size:22px;letter-spacing:2px;color:{PAPER};margin-top:6px">{t}</div></div>'
                for t, ic in [("LO CERCANO", conv_icon(150, PAPER)), ("EL ORDEN", rnn_icon(290, 150, PAPER)), ("TODO CON TODO", att_icon(290, 150, PAPER))])
P['D'] = page(kicker(RED) + f'''
<div class="a A" style="left:90px;top:150px;font-size:140px;line-height:.95;color:{PAPER}">ARQUITECTURAS</div>
<div class="a A" style="left:110px;top:285px;font-size:140px;line-height:.95;color:{RED};transform:skewX(-16deg);transform-origin:left">CON SESGO</div>
<div class="a" style="left:96px;top:490px;width:1408px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:40px;border-top:3px solid {RED};padding-top:20px">{icons}</div>
''', bg=INK).replace('#141414', RED).replace(f'class="A" style="color:{RED};font-size:18px', f'class="A" style="color:{INK};font-size:18px')

for k, h in P.items():
    open(OUT + f'sesgo2_{k}.html', 'w').write(h)
