import math, random
import os; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'slides', '')
BG, LINE, ACC = '#111111', '#E8F5D0', '#B8F02E'

def arrow(x1, y1, x2, y2, col, w=3, op=1, head=9):
    a = math.atan2(y2 - y1, x2 - x1)
    p1 = (x2 - head * math.cos(a - .45), y2 - head * math.sin(a - .45))
    p2 = (x2 - head * math.cos(a + .45), y2 - head * math.sin(a + .45))
    return (f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{col}" stroke-opacity="{op}" stroke-width="{w}"/>'
            f'<polygon points="{x2:.0f},{y2:.0f} {p1[0]:.0f},{p1[1]:.0f} {p2[0]:.0f},{p2[1]:.0f}" fill="{col}" fill-opacity="{op}"/>')

def T(x, y, t, size=16, col=LINE, op=.6, anchor="middle", font="Anton", ls=1, italic=False):
    st = ' font-style="italic"' if italic else ''
    return f'<text x="{x:.0f}" y="{y:.0f}" text-anchor="{anchor}" font-family="{font}" font-size="{size}" letter-spacing="{ls}" fill="{col}" fill-opacity="{op}"{st}>{t}</text>'

def textura():
    s = ''
    for i in range(0, 900, 30):
        for j in range(0, 1600, 30):
            s += f'<circle cx="{j}" cy="{i}" r="1.3" fill="{LINE}" fill-opacity=".07"/>'
    return s

def recurrente():
    """LSTM desenrollada: cuatro celdas con entradas, salidas y memoria."""
    s = ''; xs = [270 + i * 130 for i in range(4)]; y = 196; w, h = 76, 62
    s += T(xs[0] - 110, y + 7, 'h₀', 18, LINE, .5, font='DejaVu Serif', italic=True)
    for i, x in enumerate(xs):
        s += f'<rect x="{x-w/2}" y="{y-h/2}" width="{w}" height="{h}" rx="12" fill="{BG}" stroke="{LINE}" stroke-opacity=".7" stroke-width="3"/>'
        s += T(x, y + 7, 'LSTM', 17, LINE, .75)
        s += arrow(x, y + 78, x, y + h / 2 + 4, LINE, 2.5, .5)
        s += T(x, y + 100, f'x{"₁₂₃₄"[i]}', 18, LINE, .55, font='DejaVu Serif', italic=True)
        s += arrow(x, y - h / 2, x, y - 82, LINE, 2.5, .5)
        s += T(x, y - 90, f'h{"₁₂₃₄"[i]}', 18, LINE, .55, font='DejaVu Serif', italic=True)
        if i < 3:
            s += arrow(x + w / 2, y, xs[i + 1] - w / 2 - 2, y, ACC, 4, 1, 11)
    s += arrow(xs[0] - 85, y, xs[0] - w / 2 - 2, y, ACC, 4, 1, 11)
    # línea de memoria (estado de la celda) por encima
    s += f'<path d="M{xs[0]-85} {y-48} H{xs[-1]+70}" stroke="{ACC}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="7 6" fill="none"/>'
    s += T(xs[-1] + 78, y - 43, 'MEMORIA', 13, ACC, .85, anchor='start', ls=3)
    return s

def convolucional():
    """Imagen, filtro y mapas de características que se achican."""
    s = ''; c = 21; x0, y0 = 930, 40; random.seed(2)
    for i in range(8):
        for j in range(8):
            v = max(0, 1 - (math.hypot(j - 3.5, i - 3.5) - 2.2) ** 2 / 2.2) + random.random() * .1
            s += f'<rect x="{x0+j*c}" y="{y0+i*c}" width="{c-3}" height="{c-3}" fill="{LINE}" fill-opacity="{.07+.5*min(1,v):.2f}"/>'
    kx, ky = x0 + 4 * c, y0 + 1 * c
    s += f'<rect x="{kx-3}" y="{ky-3}" width="{3*c+3}" height="{3*c+3}" fill="none" stroke="{ACC}" stroke-width="4"/>'
    # mapas de características apilados, con su contenido en píxeles
    def stack(x, y, w, n, off, cells):
        r = ''
        for k in range(n - 1, -1, -1):
            xx, yy = x + k * off, y + k * off
            r += f'<rect x="{xx}" y="{yy}" width="{w}" height="{w}" fill="{BG}" stroke="{LINE}" stroke-opacity="{.8 if k==0 else .35}" stroke-width="2"/>'
        cc = w / cells
        for i in range(cells):
            for j in range(cells):
                r += f'<rect x="{x+j*cc+2:.1f}" y="{y+i*cc+2:.1f}" width="{cc-4:.1f}" height="{cc-4:.1f}" fill="{LINE}" fill-opacity="{.06+.4*random.random():.2f}"/>'
        return r
    fx, fy = 1150, 54
    s += f'<line x1="{kx+3*c}" y1="{ky}" x2="{fx}" y2="{fy+28}" stroke="{ACC}" stroke-width="2" stroke-dasharray="5 5"/>'
    s += f'<line x1="{kx+3*c}" y1="{ky+3*c}" x2="{fx}" y2="{fy+44}" stroke="{ACC}" stroke-width="2" stroke-dasharray="5 5"/>'
    s += stack(fx, fy, 104, 4, 8, 6)
    s += f'<rect x="{fx+3}" y="{fy+25}" width="16" height="16" fill="{ACC}"/>'
    # segundo bloque, más chico
    sx, sy = 1305, 70
    s += f'<line x1="{fx+104+24}" y1="{fy+52+12}" x2="{sx}" y2="{sy+34}" stroke="{LINE}" stroke-opacity=".4" stroke-width="2" stroke-dasharray="5 5"/>'
    s += stack(sx, sy, 64, 5, 8, 4)
    # capa densa y salida
    ex = sx + 64 + 4 * 8  # borde derecho del mapa del fondo
    ny = [44 + k * 26 for k in range(6)]; nx = 1450
    for yv in ny:
        s += f'<line x1="{ex}" y1="{sy+32+16}" x2="{nx}" y2="{yv}" stroke="{LINE}" stroke-opacity=".3" stroke-width="1.5"/>'
    out = [88, 132]
    for yv in ny:
        for yo in out:
            s += f'<line x1="{nx}" y1="{yv}" x2="{1530}" y2="{yo}" stroke="{LINE}" stroke-opacity=".18" stroke-width="1.2"/>'
    for yv in ny:
        s += f'<circle cx="{nx}" cy="{yv}" r="8" fill="{BG}" stroke="{LINE}" stroke-opacity=".8" stroke-width="2.5"/>'
    for yo in out:
        s += f'<circle cx="1530" cy="{yo}" r="10" fill="{ACC}"/>'
    s += T(1014, 229, 'IMAGEN', 13, LINE, .5, ls=3) + T(1240, 229, 'FILTROS', 13, LINE, .5, ls=3) + T(1490, 229, 'CLASES', 13, LINE, .5, ls=3)
    return s

def atencion():
    """Una frase en la que cada palabra mira a las demás."""
    words = ['el', 'modelo', 'presta', 'atención', 'a', 'cada', 'palabra', 'de', 'la', 'frase']
    xs = [520 + i * 108 for i in range(len(words))]; y = 742; s = ''
    random.seed(4)
    for i in range(len(xs)):
        for j in range(i + 1, len(xs)):
            if i == 3 or j == 3: continue
            if random.random() < .5:
                h = (xs[j] - xs[i]) * .42
                s += f'<path d="M{xs[i]} {y-16} C{xs[i]} {y-16-h:.0f} {xs[j]} {y-16-h:.0f} {xs[j]} {y-16}" fill="none" stroke="{LINE}" stroke-opacity=".16" stroke-width="2"/>'
    q = 3; wts = [.35, .9, .6, 0, .2, .55, .95, .15, .3, .7]
    for j in range(len(xs)):
        if j == q: continue
        h = abs(xs[j] - xs[q]) * .42
        s += f'<path d="M{xs[q]} {y-16} C{xs[q]} {y-16-h:.0f} {xs[j]} {y-16-h:.0f} {xs[j]} {y-16}" fill="none" stroke="{ACC}" stroke-opacity="{.35+.65*wts[j]:.2f}" stroke-width="{1.5+6*wts[j]:.1f}"/>'
    for i, (x, w) in enumerate(zip(xs, words)):
        s += f'<circle cx="{x}" cy="{y-16}" r="{9 if i==q else 6}" fill="{ACC if i==q else LINE}"/>'
        s += T(x, y + 14, w, 20 if i == q else 17, ACC if i == q else LINE, 1 if i == q else .6)
    return s

def portada():
    fondo = textura() + recurrente() + convolucional() + atencion()
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1600px;height:900px;overflow:hidden;font-family:'DejaVu Sans',sans-serif}}
.slide{{position:relative;width:1600px;height:900px;overflow:hidden;background:{BG}}}
.a{{position:absolute}}.A{{font-family:Anton;font-weight:400}}
</style></head><body><div class="slide">
<svg style="position:absolute;left:0;top:0" width="1600" height="900">{fondo}</svg>
<div class="a" style="left:-100px;top:300px;width:1800px;height:300px;background:{ACC};transform:rotate(-7deg);display:flex;align-items:center;padding-left:230px">
<div class="A" style="font-size:124px;line-height:1.02;color:{BG}">ARQUITECTURAS<br>CON SESGO</div></div>
<div class="a" style="left:96px;top:56px;font-size:20px;letter-spacing:10px;color:{LINE};font-weight:bold">LLMS DONE RIGHT</div>
<div class="a" style="left:0;right:0;bottom:0;height:100px;background:{ACC};display:flex;align-items:center;padding:0 96px;font-size:22px;color:{BG}">Jerónimo Hoyos Botero</div>
</div></body></html>"""

open(OUT + 'portada.html', 'w', encoding='utf-8').write(portada())
