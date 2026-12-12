import math
import os; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'slides', '')
BG, LINE, ACC = '#111111', '#E8F5D0', '#B8F02E'

def icon(kind, w=120, h=64):
    s = ''
    if kind == 'conv':
        c = 12
        for i in range(5):
            for j in range(8):
                s += f'<rect x="{4+j*c}" y="{4+i*c}" width="{c-2}" height="{c-2}" fill="{LINE}" fill-opacity="{.15 if not (1<=i<=3 and 3<=j<=5) else .55}"/>'
        s += f'<rect x="{4+3*c-2}" y="{4+c-2}" width="{3*c+2}" height="{3*c+2}" fill="none" stroke="{ACC}" stroke-width="3"/>'
    elif kind == 'opt':
        d = 'M6 10 ' + ' '.join(f'L{6+t*1.08:.0f} {10+44*(1-math.exp(-t/22)) + 3*math.sin(t/3)*math.exp(-t/30):.0f}' for t in range(0, 101, 4))
        s += f'<path d="{d}" fill="none" stroke="{ACC}" stroke-width="3"/>'
        s += f'<line x1="4" y1="60" x2="116" y2="60" stroke="{LINE}" stroke-opacity=".4" stroke-width="2"/>'
    elif kind == 'rnn':
        xs = [16, 52, 88]
        for i, x in enumerate(xs):
            s += f'<rect x="{x-12}" y="20" width="24" height="24" rx="5" fill="none" stroke="{LINE}" stroke-opacity=".8" stroke-width="2.5"/>'
            if i < 2: s += f'<line x1="{x+12}" y1="32" x2="{xs[i+1]-12}" y2="32" stroke="{ACC}" stroke-width="3"/>'
        s += f'<line x1="4" y1="10" x2="112" y2="10" stroke="{ACC}" stroke-opacity=".6" stroke-width="2" stroke-dasharray="5 4"/>'
    elif kind == 'att':
        xs = [10 + i * 25 for i in range(5)]; y = 56
        for j in range(5):
            if j == 2: continue
            hh = abs(xs[j] - xs[2]) * .55
            s += f'<path d="M{xs[2]} {y} C{xs[2]} {y-hh} {xs[j]} {y-hh} {xs[j]} {y}" fill="none" stroke="{ACC}" stroke-width="{3 if j in (0,4) else 2}"/>'
        for i, x in enumerate(xs):
            s += f'<circle cx="{x}" cy="{y}" r="{5 if i==2 else 4}" fill="{ACC if i==2 else LINE}"/>'
    elif kind == 'pre':
        for k, (t, ww) in enumerate([("el", 22), ("mo", 26), ("delo", 34), ("##", 22)]):
            x = 4 + sum(v + 4 for _, v in [("el", 22), ("mo", 26), ("delo", 34), ("##", 22)][:k])
            s += f'<rect x="{x}" y="20" width="{ww}" height="26" rx="4" fill="{ACC if k==2 else "none"}" stroke="{ACC if k==2 else LINE}" stroke-opacity=".8" stroke-width="2"/>'
            s += f'<text x="{x+ww/2}" y="38" text-anchor="middle" font-family="DejaVu Sans Mono" font-size="11" fill="{BG if k==2 else LINE}">{t}</text>'
    return f'<svg width="{w}" height="{h}">{s}</svg>'

TEMAS = [("conv", "REDES CONVOLUCIONALES", "De los píxeles a las características", "Sesgo: lo cercano importa"),
         ("opt", "OPTIMIZACIÓN MODERNA", "Entropía cruzada, Momentum, RMSProp y Adam", "Cómo entrenar mejor"),
         ("rnn", "REDES RECURRENTES Y LSTM", "Secuencias, memoria y compuertas", "Sesgo: el orden importa"),
         ("att", "ATENCIÓN Y TRANSFORMERS", "Autoatención y el Transformer", "Sesgo: todo con todo"),
         ("pre", "PREENTRENAMIENTO", "BERT, GPT y tokenizadores", "Aprender el sesgo de los datos")]

rows = ''
for i, (k, t, d, b) in enumerate(TEMAS):
    rows += (f'<div class="row"><span class="n">0{i+1}</span><div class="ic">{icon(k)}</div>'
             f'<div class="tx"><div class="tt">{t}</div><div class="d">{d}</div></div><div class="b">{b}</div></div>')

html = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1600px;height:900px;overflow:hidden;font-family:'DejaVu Sans',sans-serif}}
.slide{{position:relative;width:1600px;height:900px;overflow:hidden;background:{BG};color:{LINE}}}
.dots{{position:absolute;inset:0;background-image:radial-gradient({LINE}12 1.3px,transparent 1.4px);background-size:30px 30px}}
.kicker{{position:absolute;left:96px;top:70px;font-size:17px;letter-spacing:8px;font-weight:bold;color:{ACC}}}
h1{{position:absolute;left:92px;top:100px;font-family:Anton;font-weight:400;font-size:66px;line-height:1.05;color:{LINE}}}
h1 span{{color:{ACC}}}
.list{{position:absolute;left:96px;top:230px;width:1408px}}
.row{{display:grid;grid-template-columns:80px 150px 1fr 360px;align-items:center;border-top:2px solid {LINE}2E;padding:16px 0}}
.row:last-child{{border-bottom:2px solid {LINE}2E}}
.n{{font-family:Anton;font-size:44px;color:{ACC};line-height:1}}
.tt{{font-family:Anton;font-size:36px;letter-spacing:.5px;line-height:1.05}}
.d{{font-size:18px;opacity:.7;margin-top:6px}}
.b{{font-family:Anton;font-size:18px;letter-spacing:2px;color:{ACC};text-align:right}}
.num{{position:absolute;right:96px;bottom:40px;font-family:Anton;font-size:28px;color:{LINE}}}
</style></head><body><div class="slide"><div class="dots"></div>
<div class="kicker">LLMS DONE RIGHT</div>
<h1>TEMARIO DE <span>LA SESIÓN</span></h1>
<div class="list">{rows}</div>
<div class="num">03</div>
</div></body></html>"""
open(OUT + 'temario.html', 'w', encoding='utf-8').write(html)
