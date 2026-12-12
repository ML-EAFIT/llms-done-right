import math, os
INK, RED, PAPER, BAND = "#1A1A1A", "#E63027", "#F3EDE2", "#E8DFCF"
OUT = os.path.dirname(os.path.abspath(__file__))
REF = 'Telgarsky, M. (2016). Benefits of depth in neural networks. <i>Proceedings of COLT</i>, 49, 1517–1539.'
NS = [2, 4, 6, 8, 10, 12, 14, 16]
one = lambda n: 2**n
deep = lambda n: n
fmt = lambda v: f"{v:,}".replace(",", ".")

def page(body, bg=PAPER, ink=INK, title='UNA CAPA PUEDE <span>NO ALCANZAR</span>'):
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1600px;height:900px;overflow:hidden;font-family:'DejaVu Sans',sans-serif}}
.slide{{position:relative;width:1600px;height:900px;overflow:hidden;background:{bg};color:{ink}}}
.kicker{{position:absolute;left:96px;top:70px;font-size:17px;letter-spacing:8px;font-weight:bold;color:{RED}}}
h1{{position:absolute;left:92px;top:100px;font-family:Anton;font-weight:400;font-size:66px;line-height:1.05}}
h1 span{{color:{RED}}}
.ref{{position:absolute;left:96px;bottom:24px;font-size:13px;opacity:.6}}.ref b{{font-weight:bold;letter-spacing:1px;margin-right:10px}}
.num{{position:absolute;right:96px;bottom:22px;font-family:Anton;font-size:28px}}
.a{{position:absolute}}
.lbl{{font-family:Anton;font-size:20px;letter-spacing:2px}}
.big{{font-family:Anton;line-height:1}}
.t{{font-size:21px;line-height:1.45;opacity:.8}}
.rule{{border-top:6px solid {ink}}}
</style></head><body><div class="slide">
<div class="kicker">05 APROXIMACIÓN UNIVERSAL</div>
<h1>{title}</h1>
{body}
<div class="ref"><b>Lectura</b>{REF}</div>
<div class="num">60</div>
</div></body></html>"""

def svg(W, H, inner, x, y):
    return f'<svg class="a" style="left:{x}px;top:{y}px" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{inner}</svg>'

def T(x, y, s, size=15, fill=INK, op=.6, anchor="middle", font="DejaVu Sans", ls=0, extra=""):
    return f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-family="{font}" font-size="{size}" letter-spacing="{ls}" fill="{fill}" fill-opacity="{op}" {extra}>{s}</text>'

def chart(W, H, log=True, ink=INK, red=RED, endlabels=True, pl=80, pr=190, pt=20, pb=60, xlabel=True, sw=5, grid_op=.08):
    hi = math.log10(10**5) if log else 70000
    X = lambda i: pl + 30 + i*(W-pl-pr-30)/(len(NS)-1)
    if log: Y = lambda v: pt + (hi-math.log10(v))/hi*(H-pt-pb)
    else:   Y = lambda v: pt + (hi-v)/hi*(H-pt-pb)
    s = ""
    ticks = [1, 10, 100, 1000, 10000, 100000] if log else [0, 20000, 40000, 60000]
    for v in ticks:
        if log and v > 10**5: continue
        y = Y(v)
        s += f'<line x1="{pl}" y1="{y:.1f}" x2="{W-pr+20}" y2="{y:.1f}" stroke="{ink}" stroke-opacity="{.4 if v in (0,1) else grid_op}"/>'
        s += T(pl-12, y+5, fmt(v), 14, ink, .55, "end")
    for i, n in enumerate(NS):
        s += T(X(i), H-pb+28, n, 15, ink, .6)
    if xlabel:
        s += T((pl+W-pr)/2, H-4, "BITS DE ENTRADA", 16, ink, .6, font="Anton", ls=2)
    for f, col in [(one, ink), (deep, red)]:
        p = " ".join(("L" if i else "M")+f"{X(i):.1f} {Y(f(n)):.1f}" for i, n in enumerate(NS))
        s += f'<path d="{p}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linejoin="round"/>'
        for i, n in enumerate(NS):
            s += f'<circle cx="{X(i):.1f}" cy="{Y(f(n)):.1f}" r="{sw+1}" fill="{col}"/>'
    if endlabels:
        xe = X(len(NS)-1) + 22
        s += T(xe, Y(one(16))+2, "65.536", 34, ink, 1, "start", "Anton")
        s += T(xe, Y(one(16))+28, "UNA CAPA", 16, ink, .8, "start", "Anton", 2)
        s += T(xe, Y(deep(16))+2, "16", 34, red, 1, "start", "Anton")
        s += T(xe, Y(deep(16))+28, "RED PROFUNDA", 16, red, 1, "start", "Anton", 2)
    return s, X, Y

def mininet(W, H, layers, ink=INK, col=INK, r=7, edge_op=.25, maxshow=None):
    """dibuja una red con 'layers' = lista de tamaños (incluye entrada y salida)"""
    L = len(layers); xs = [30 + i*(W-60)/(L-1) for i in range(L)]
    pos = []
    for i, k in enumerate(layers):
        sp = min(2.6*r+4, (H-40)/max(k-1, 1))
        ys = [H/2 + (j-(k-1)/2)*sp for j in range(k)]
        pos.append([(xs[i], y) for y in ys])
    s = ""
    for a, b in zip(pos, pos[1:]):
        for p in a:
            for q in b:
                s += f'<line x1="{p[0]:.1f}" y1="{p[1]:.1f}" x2="{q[0]:.1f}" y2="{q[1]:.1f}" stroke="{ink}" stroke-opacity="{edge_op}" stroke-width="1"/>'
    for i, lay in enumerate(pos):
        for p in lay:
            io = i in (0, L-1)
            s += f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="{r}" fill="{PAPER if io else col}" stroke="{ink}" stroke-width="{2 if io else 0}"/>'
    return s

P = {}

# 1. Gráfica a todo el ancho, etiquetas al final de cada línea, sin columna derecha
s, X, Y = chart(1408, 520)
P[1] = page(f'<div class="a rule" style="left:96px;top:236px;width:1408px"></div>'
            f'<div class="a lbl" style="left:96px;top:254px">NEURONAS QUE HACEN FALTA PARA CALCULAR LA PARIDAD</div>'
            + svg(1408, 520, s, 96, 300))

# 2. Escala normal (no logarítmica): la línea negra se dispara
s, X, Y = chart(1408, 520, log=False)
P[2] = page(f'<div class="a rule" style="left:96px;top:236px;width:1408px"></div>'
            f'<div class="a lbl" style="left:96px;top:254px">NEURONAS QUE HACEN FALTA PARA CALCULAR LA PARIDAD</div>'
            + svg(1408, 520, s, 96, 300))

# 3. Dos números protagonistas
P[3] = page(f'''
<div class="a" style="left:96px;top:250px;font-size:24px;opacity:.75">Para calcular la paridad de 16 bits hacen falta</div>
<div class="a rule" style="left:96px;top:320px;width:660px"></div>
<div class="a lbl" style="left:96px;top:342px">UNA SOLA CAPA</div>
<div class="a big" style="left:90px;top:385px;font-size:200px">65.536</div>
<div class="a t" style="left:96px;top:620px">neuronas. Se duplica con cada bit</div>
<div class="a rule" style="left:844px;top:320px;width:660px;border-color:{RED}"></div>
<div class="a lbl" style="left:844px;top:342px;color:{RED}">RED PROFUNDA</div>
<div class="a big" style="left:838px;top:385px;font-size:200px;color:{RED}">16</div>
<div class="a t" style="left:844px;top:620px">neuronas. Crece de a uno</div>
''')

# 4. Barras horizontales pareadas, escala logarítmica
rows = [4, 8, 12, 16]; s = ""
W4, rowh = 1100, 105; sc = lambda v: math.log10(v)/math.log10(65536)*(W4-260)
for k, n in enumerate(rows):
    y = 20 + k*rowh
    s += T(0, y+36, f"{n} BITS", 22, INK, 1, "start", "Anton", 1)
    s += f'<rect x="140" y="{y}" width="{max(sc(one(n)),4):.1f}" height="30" fill="{INK}"/>'
    s += T(150+sc(one(n)), y+24, fmt(one(n)), 22, INK, 1, "start", "Anton")
    s += f'<rect x="140" y="{y+38}" width="{max(sc(deep(n)),4):.1f}" height="30" fill="{RED}"/>'
    s += T(150+sc(deep(n)), y+62, fmt(deep(n)), 22, RED, 1, "start", "Anton")
P[4] = page(f'<div class="a rule" style="left:96px;top:236px;width:1408px"></div>'
            f'<div class="a" style="left:96px;top:256px;display:flex;gap:40px"><span class="lbl">■ UNA SOLA CAPA</span><span class="lbl" style="color:{RED}">■ RED PROFUNDA</span></div>'
            + svg(W4, 440, s, 96, 310) +
            f'<div class="a t" style="left:1260px;top:330px;width:244px">Con cada bit, una capa necesita el doble de neuronas</div>'
            f'<div class="a t" style="left:1260px;top:470px;width:244px;color:{RED};opacity:1">La red profunda solo suma una</div>')

# 5. Dibujo de las dos redes: ancha y plana vs angosta y profunda
wide = mininet(560, 400, [4, 22, 1], r=6, edge_op=.15)
deepn = mininet(560, 300, [4, 3, 3, 3, 3, 1], col=RED, r=9, edge_op=.35)
P[5] = page(f'''
<div class="a rule" style="left:96px;top:236px;width:660px"></div>
<div class="a lbl" style="left:96px;top:254px">UNA SOLA CAPA</div>
{svg(560, 400, wide, 146, 290)}
<div class="a" style="left:96px;top:700px;display:flex;align-items:baseline;gap:14px"><span class="big" style="font-size:56px">65.536</span><span class="lbl">NEURONAS</span></div>
<div class="a t" style="left:96px;top:770px;width:640px">Para 16 bits. Cada bit nuevo duplica las neuronas</div>
<div class="a rule" style="left:844px;top:236px;width:660px;border-color:{RED}"></div>
<div class="a lbl" style="left:844px;top:254px;color:{RED}">RED PROFUNDA</div>
{svg(560, 300, deepn, 894, 340)}
<div class="a" style="left:844px;top:700px;display:flex;align-items:baseline;gap:14px;color:{RED}"><span class="big" style="font-size:56px">16</span><span class="lbl">NEURONAS</span></div>
<div class="a t" style="left:844px;top:770px;width:640px">Para 16 bits. Cada bit nuevo suma una sola neurona</div>
''')

# 6. Unidades: cada punto es una neurona, 10 bits
s = ""; cols = 64; d = 13
for i in range(1024):
    s += f'<circle cx="{(i%cols)*d+6}" cy="{(i//cols)*d+6}" r="4.6" fill="{INK}"/>'
s2 = "".join(f'<circle cx="{i*d+6}" cy="6" r="4.6" fill="{RED}"/>' for i in range(10))
P[6] = page(f'''
<div class="a rule" style="left:96px;top:236px;width:1408px"></div>
<div class="a lbl" style="left:96px;top:254px">PARIDAD DE 10 BITS. CADA PUNTO ES UNA NEURONA</div>
<div class="a lbl" style="left:96px;top:310px">UNA SOLA CAPA</div>
<div class="a big" style="left:96px;top:338px;font-size:64px">1.024</div>
{svg(cols*d, 16*d, s, 420, 312)}
<div class="a lbl" style="left:96px;top:560px;color:{RED}">RED PROFUNDA</div>
<div class="a big" style="left:96px;top:588px;font-size:64px;color:{RED}">10</div>
{svg(10*d, 14, s2, 420, 612)}
<div class="a t" style="left:96px;top:720px;width:900px">El teorema garantiza que la red existe, pero puede ser tan ancha que no sirva en la práctica</div>
''')

# 7. Tabla tipográfica
rows7 = [(4, 16, 4), (8, 256, 8), (16, 65536, 16), (32, 4294967296, 32)]
tb = f'<div class="a" style="left:96px;top:236px;width:1408px">'
tb += f'<div style="display:grid;grid-template-columns:260px 1fr 360px;border-top:6px solid {INK};padding:16px 0 12px" class="lbl"><span>BITS</span><span>UNA SOLA CAPA</span><span style="color:{RED}">RED PROFUNDA</span></div>'
for n, a, b in rows7:
    last = n == 32
    tb += (f'<div style="display:grid;grid-template-columns:260px 1fr 360px;align-items:baseline;border-top:1px solid rgba(26,26,26,.2);padding:14px 0">'
           f'<span class="big" style="font-size:44px;opacity:.35">{n}</span>'
           f'<span class="big" style="font-size:{72 if last else 44}px">{fmt(a)}</span>'
           f'<span class="big" style="font-size:44px;color:{RED}">{b}</span></div>')
tb += '</div>'
P[7] = page(tb + f'<div class="a t" style="left:96px;top:770px">Neuronas para calcular la paridad. Con 32 bits, una capa necesita más de cuatro mil millones</div>')

# 8. Diseño actual, limpio: gráfica a la izquierda, texto simple a la derecha
s, X, Y = chart(1000, 500, endlabels=False, pr=30)
P[8] = page(f'''
<div class="a rule" style="left:96px;top:236px;width:1000px"></div>
<div class="a lbl" style="left:96px;top:254px">NEURONAS PARA CALCULAR LA PARIDAD</div>
{svg(1000, 500, s, 96, 300)}
<div class="a" style="left:1160px;top:250px;width:344px;display:flex;flex-direction:column;gap:30px">
 <div><div class="lbl">UNA SOLA CAPA</div><div class="big" style="font-size:56px;margin-top:6px">65.536</div><div class="t" style="font-size:18px">con 16 bits. Se duplica con cada bit</div></div>
 <div><div class="lbl" style="color:{RED}">RED PROFUNDA</div><div class="big" style="font-size:56px;margin-top:6px;color:{RED}">16</div><div class="t" style="font-size:18px">con 16 bits. Crece de a uno</div></div>
 <div class="t" style="border-top:3px solid {INK};padding-top:18px">El teorema garantiza que la red existe, pero puede ser tan ancha que no sirva en la práctica</div>
</div>''')

# 9. Fondo tinta, gráfica a todo el ancho
s, X, Y = chart(1408, 500, ink=PAPER, grid_op=.12)
P[9] = page(f'<div class="a" style="left:96px;top:236px;width:1408px;border-top:6px solid {PAPER}"></div>'
            f'<div class="a lbl" style="left:96px;top:254px">NEURONAS QUE HACEN FALTA PARA CALCULAR LA PARIDAD</div>'
            + svg(1408, 500, s, 96, 300), bg=INK, ink=PAPER)

# 10. Gráfica grande con un mensaje en la banda inferior
s, X, Y = chart(1408, 430, pb=56)
P[10] = page(f'''
<div class="a lbl" style="left:96px;top:236px">NEURONAS PARA CALCULAR LA PARIDAD</div>
{svg(1408, 430, s, 96, 270)}
<div class="a" style="left:0;top:720px;width:1600px;height:180px;background:{RED}"></div>
<div class="a big" style="left:96px;top:748px;font-size:40px;color:{PAPER};width:1300px;line-height:1.2">LA RED EXISTE, PERO PUEDE SER TAN ANCHA<br>QUE NO SIRVA EN LA PRÁCTICA</div>
'''.replace('<div class="ref">', '')).replace('<div class="ref">', f'<div class="ref" style="color:{PAPER};opacity:.85">').replace('<div class="num">', f'<div class="num" style="color:{PAPER}">')

for k, h in P.items():
    open(f"{OUT}/p60_{k:02d}.html", "w").write(h)
print(len(P))
