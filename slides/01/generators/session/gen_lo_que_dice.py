import math, numpy as np, os
INK, RED, PAPER, BAND = "#1A1A1A", "#E63027", "#F3EDE2", "#E8DFCF"
OUT = os.path.dirname(os.path.abspath(__file__))
REF = 'Hornik, K., Stinchcombe, M. y White, H. (1989). Multilayer feedforward networks are universal approximators. <i>Neural Networks</i>, 2(5), 359–366.'

SI = [("EXISTE UNA RED", "Para cualquier función continua y cualquier precisión"),
      ("UNA CAPA BASTA", "En principio, no hace falta más de una capa oculta"),
      ("NO HAY LÍMITE", "Puede representar cualquier función continua")]
NO = [("CUÁNTAS NEURONAS", "N puede ser enorme"),
      ("CÓMO ENCONTRAR LOS PESOS", "Solo dice que existen"),
      ("SI GENERALIZA", "Ajustar los datos no basta")]

def page(body, num, word, bg=PAPER, ink=INK, dark_title=False):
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
.tag{{font-family:Anton;font-size:30px;background:{RED};color:{PAPER};padding:3px 16px;white-space:nowrap;display:inline-block}}
.n{{font-family:Anton;font-size:22px;opacity:.35;letter-spacing:2px}}
.t{{font-size:21px;opacity:.75;line-height:1.4}}
</style></head><body><div class="slide">
<div class="kicker">05 APROXIMACIÓN UNIVERSAL</div>
<h1>LO QUE EL TEOREMA <span>{word}</span></h1>
{body}
<div class="ref"><b>Lectura</b>{REF}</div>
<div class="num">{num}</div>
</div></body></html>"""

# ---------- gráficas (SVG en coordenadas propias) ----------
f = lambda x: 0.5 + 0.3*math.sin(2*math.pi*x) + 0.15*math.sin(5*x)

def curve(W, H, steps=10, ink=INK, red=RED, sw=3.5, pad=14, label=None):
    X = lambda x: pad + x*(W-2*pad); Y = lambda y: H-pad - (y-0.1)/(0.9)*(H-2*pad)
    a = " ".join(("L" if i else "M")+f"{X(i/300):.1f} {Y(f(i/300)):.1f}" for i in range(301))
    b = ""
    for k in range(steps):
        x0, x1 = k/steps, (k+1)/steps; g = f((x0+x1)/2)
        b += ("L" if k else "M")+f"{X(x0):.1f} {Y(g):.1f}L{X(x1):.1f} {Y(g):.1f}"
    s = f'<path d="{a}" fill="none" stroke="{ink}" stroke-width="3" stroke-dasharray="8 6" stroke-opacity=".8"/>'
    s += f'<path d="{b}" fill="none" stroke="{red}" stroke-width="{sw}"/>'
    return s

def net(W, H, nh=4, ink=INK, red=RED, paper=PAPER, hidden_fill=RED, edge2=RED, labels=True, q=False, oval=True):
    cx = [W*0.1, W*0.5, W*0.9]; mid = H*0.45
    span = min(H*0.62, nh*42); ys = [mid - span/2 + span*i/(nh-1) for i in range(nh)]
    s = ""
    for y in ys:
        s += f'<line x1="{cx[0]}" y1="{mid}" x2="{cx[1]}" y2="{y}" stroke="{ink}" stroke-opacity=".35" stroke-width="1.6"/>'
        s += f'<line x1="{cx[1]}" y1="{y}" x2="{cx[2]}" y2="{mid}" stroke="{edge2}" stroke-opacity=".7" stroke-width="1.6"/>'
    if oval:
        s += f'<rect x="{cx[1]-24}" y="{ys[0]-26}" width="48" height="{span+52}" rx="24" fill="none" stroke="{red}" stroke-width="2" stroke-dasharray="6 5"/>'
    for y in ys:
        s += f'<circle cx="{cx[1]}" cy="{y}" r="13" fill="{hidden_fill}"/>'
    for x, t in [(cx[0], "x"), (cx[2], "f")]:
        s += f'<circle cx="{x}" cy="{mid}" r="20" fill="{paper}" stroke="{ink}" stroke-width="2.5"/>'
        s += f'<text x="{x}" y="{mid+8}" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="22" fill="{ink}">{t}</text>'
    if labels:
        s += f'<text x="{cx[0]}" y="{mid+52}" text-anchor="middle" font-family="Anton" font-size="15" letter-spacing="2" fill="{ink}" fill-opacity=".7">ENTRADA</text>'
        s += f'<text x="{cx[2]}" y="{mid+52}" text-anchor="middle" font-family="Anton" font-size="15" letter-spacing="2" fill="{ink}" fill-opacity=".7">SALIDA</text>'
        s += f'<text x="{cx[1]}" y="{ys[-1]+60}" text-anchor="middle" font-family="Anton" font-size="16" letter-spacing="2" fill="{red}">UNA CAPA OCULTA</text>'
    return s

def wide(W, H, n=19, ink=INK, red=RED, paper=PAPER, horizontal=True, x0=0.1, lab_below=False):
    """capa oculta muy ancha, N = ?"""
    s = ""
    if horizontal:
        top, bot, yh = H*0.1, H*0.9, H*0.5
        xs = [W*x0 + (W*(0.95-x0))*i/(n) for i in range(n+1)]
        cxm = W*0.5
        for i, x in enumerate(xs):
            if i == n-1: continue
            s += f'<line x1="{cxm}" y1="{top}" x2="{x}" y2="{yh}" stroke="{ink}" stroke-opacity=".22"/>'
            s += f'<line x1="{x}" y1="{yh}" x2="{cxm}" y2="{bot}" stroke="{ink}" stroke-opacity=".22"/>'
        for i, x in enumerate(xs):
            if i == n-1:
                s += f'<text x="{x}" y="{yh+6}" text-anchor="middle" font-family="Anton" font-size="26" fill="{ink}">···</text>'
            else:
                s += f'<circle cx="{x}" cy="{yh}" r="10" fill="{paper}" stroke="{ink}" stroke-opacity=".6" stroke-width="2"/>'
        for y in (top, bot):
            s += f'<circle cx="{cxm}" cy="{y}" r="16" fill="{paper}" stroke="{ink}" stroke-width="2.5"/>'
        if lab_below: s += f'<text x="{W*0.06}" y="{yh+10}" font-family="Anton" font-size="26" fill="{red}">N=?</text>'
        else: s += f'<text x="{W*0.02}" y="{yh+12}" font-family="Anton" font-size="34" fill="{red}">N = ?</text>'
    return s

def qnet(W, H, ink=INK, red=RED, paper=PAPER, nh=4):
    """red con pesos desconocidos"""
    cx = [W*0.1, W*0.5, W*0.9]; mid = H*0.45; span = H*0.62
    ys = [mid - span/2 + span*i/(nh-1) for i in range(nh)]
    s = ""
    for y in ys:
        s += f'<line x1="{cx[0]}" y1="{mid}" x2="{cx[1]}" y2="{y}" stroke="{ink}" stroke-opacity=".3" stroke-width="1.6"/>'
        s += f'<line x1="{cx[1]}" y1="{y}" x2="{cx[2]}" y2="{mid}" stroke="{ink}" stroke-opacity=".3" stroke-width="1.6"/>'
    for i, y in enumerate(ys):
        for (xa, ya, xb, yb) in [(cx[0], mid, cx[1], y), (cx[1], y, cx[2], mid)]:
            t = 0.55; qx, qy = xa+(xb-xa)*t, ya+(yb-ya)*t
            s += f'<text x="{qx:.0f}" y="{qy+8:.0f}" text-anchor="middle" font-family="Anton" font-size="22" fill="{red}" stroke="{paper}" stroke-width="5" paint-order="stroke">?</text>'
    for y in ys:
        s += f'<circle cx="{cx[1]}" cy="{y}" r="13" fill="{paper}" stroke="{ink}" stroke-width="2.2"/>'
    for x in (cx[0], cx[2]):
        s += f'<circle cx="{x}" cy="{mid}" r="20" fill="{paper}" stroke="{ink}" stroke-width="2.5"/>'
    return s

def overfit(W, H, ink=INK, red=RED, paper=PAPER, pad=16):
    rng = np.random.default_rng(3)
    xs = np.linspace(0.04, 0.96, 9); ys = np.array([f(x) for x in xs]) + rng.normal(0, 0.06, 9)
    P = np.polynomial.polynomial.Polynomial.fit(xs, ys, 8)
    X = lambda x: pad + x*(W-2*pad); Y = lambda y: H-pad - (y-0.0)/(1.1)*(H-2*pad)
    clipid = f"c{W}{H}"
    a = " ".join(("L" if i else "M")+f"{X(i/300):.1f} {Y(f(i/300)):.1f}" for i in range(301))
    xx = np.linspace(0, 1, 400); b = " ".join(("L" if i else "M")+f"{X(x):.1f} {Y(P(x)):.1f}" for i, x in enumerate(xx))
    s = f'<clipPath id="{clipid}"><rect x="0" y="0" width="{W}" height="{H}"/></clipPath>'
    s += f'<path d="{a}" fill="none" stroke="{ink}" stroke-width="3" stroke-dasharray="8 6" stroke-opacity=".8"/>'
    s += f'<path d="{b}" fill="none" stroke="{red}" stroke-width="3.5" clip-path="url(#{clipid})"/>'
    for x, y in zip(xs, ys):
        s += f'<circle cx="{X(x):.1f}" cy="{Y(y):.1f}" r="7" fill="{paper}" stroke="{ink}" stroke-width="2.5"/>'
    return s

def svg(W, H, inner, x, y, w=None):
    w = w or W
    return f'<svg class="a" style="left:{x}px;top:{y}px" width="{w}" height="{w*H/W:.0f}" viewBox="0 0 {W} {H}">{inner}</svg>'

def cap(text, color=INK, op=.7):
    return f'font-family="Anton" font-size="15" letter-spacing="2" fill="{color}" fill-opacity="{op}"'

# =============== PROPUESTA A: columnas con gráfica propia (como 57 y 61) ===============
def prop_A(items, graphs, num, word):
    b = ""; cw = 432; gap = 56
    for i, ((lab, txt), g) in enumerate(zip(items, graphs)):
        x = 96 + i*(cw+gap); last = i == 2
        b += f'<div class="a" style="left:{x}px;top:236px;width:{cw}px;border-top:6px solid {INK}"></div>'
        b += f'<div class="a n" style="left:{x}px;top:256px">0{i+1}</div>'
        b += f'<div class="a" style="left:{x}px;top:290px"><span class="tag">{lab}</span></div>'

        b += svg(400, 270, g, x+16, 377)
        b += f'<div class="a t" style="left:{x}px;top:690px;width:{cw}px">{txt}</div>'
    return page(b, num, word)

# =============== PROPUESTA B: columnas arriba, banda inferior a todo el ancho ===============
def prop_B(items, graphic, num, word):
    b = f'<div class="a" style="left:0;top:470px;width:1600px;height:430px;background:{BAND}"></div>'
    cw = 432; gap = 56
    for i, (lab, txt) in enumerate(items):
        x = 96 + i*(cw+gap)
        b += f'<div class="a" style="left:{x}px;top:236px;width:{cw}px;border-top:6px solid {INK}"></div>'
        b += f'<div class="a n" style="left:{x}px;top:256px">0{i+1}</div>'
        b += f'<div class="a" style="left:{x}px;top:290px"><span class="tag">{lab}</span></div>'
        b += f'<div class="a t" style="left:{x}px;top:352px;width:{cw}px">{txt}</div>'
    b += graphic
    return page(b, num, word)

# =============== PROPUESTA C: mitad derecha en tinta, gráfica grande ===============
def prop_C(items, graphic, num, word):
    b = f'<div class="a" style="left:880px;top:0;width:720px;height:900px;background:{INK}"></div>'
    b += f'<div class="a" style="left:96px;top:250px;display:flex;flex-direction:column;gap:46px">'
    for i, (lab, txt) in enumerate(items):
        b += f'<div style="display:flex;gap:24px;align-items:flex-start"><span class="n" style="width:36px;line-height:52px">0{i+1}</span><div><span class="tag">{lab}</span><div class="t" style="margin-top:12px;width:640px">{txt}</div></div></div>'
    b += '</div>' + graphic
    return page(b, num, word).replace('<div class="num">', f'<div class="num" style="color:{PAPER}">').replace('<div class="ref">','<div class="ref" style="width:740px;line-height:1.5">')

# =============== PROPUESTA D: gráfica protagonista, los tres puntos abajo ===============
def prop_D(items, graphic, num, word):
    b = graphic
    cw = 432; gap = 56
    for i, (lab, txt) in enumerate(items):
        x = 96 + i*(cw+gap)
        b += f'<div class="a" style="left:{x}px;top:640px;width:{cw}px;border-top:6px solid {INK}"></div>'
        b += f'<div class="a" style="left:{x}px;top:660px;font-family:Anton;font-size:30px"><span style="color:{RED};margin-right:14px">0{i+1}</span>{lab}</div>'
        b += f'<div class="a t" style="left:{x}px;top:712px;width:{cw}px">{txt}</div>'
    return page(b, num, word)

def build():
    P = {}
    # A
    P["A"] = (prop_A(SI, [curve(400, 270, 8), net(400, 270, 4), curve(400, 270, 40, sw=3)], 58, "SÍ DICE"),
              prop_A(NO, [wide(400, 270, 10, x0=0.22, lab_below=True), qnet(400, 270), overfit(400, 270)], 59, "NO DICE"))
    # B
    gB_si = svg(560, 360, net(560, 360, 4), 150, 505, 520) + \
            f'<div class="a" style="left:735px;top:640px;font-family:Anton;font-size:60px;color:{RED}">→</div>' + \
            svg(620, 300, curve(620, 300, 10), 860, 530, 600)
    gB_no = svg(1400, 330, wide(1400, 330, 23), 100, 500, 1400)
    P["B"] = (prop_B(SI, gB_si, 58, "SÍ DICE"), prop_B(NO, gB_no, 59, "NO DICE"))
    # C
    gC_si = svg(560, 300, curve(560, 300, 10, ink=PAPER), 960, 190, 560) + \
            f'<div class="a" style="left:960px;top:525px;width:560px;text-align:center;font-family:Anton;font-size:16px;letter-spacing:3px;color:{PAPER};opacity:.7">LA RED SE ACERCA A f</div>' + \
            svg(560, 330, net(560, 330, 4, ink=PAPER, paper=INK, labels=True), 960, 570, 560)
    gC_no_inner = ""
    n = 9; cx = [80, 280, 480]; ys = [40 + i*62 for i in range(n)]; mid = ys[4]
    for i, y in enumerate(ys):
        if i == 6: continue
        gC_no_inner += f'<line x1="{cx[0]}" y1="{mid}" x2="{cx[1]}" y2="{y}" stroke="{PAPER}" stroke-opacity=".25"/><line x1="{cx[1]}" y1="{y}" x2="{cx[2]}" y2="{mid}" stroke="{PAPER}" stroke-opacity=".25"/>'
    for i, y in enumerate(ys):
        gC_no_inner += (f'<text x="{cx[1]}" y="{y+12}" text-anchor="middle" font-family="Anton" font-size="36" fill="{PAPER}">⋮</text>' if i == 6
                        else f'<circle cx="{cx[1]}" cy="{y}" r="15" fill="{INK}" stroke="{PAPER}" stroke-opacity=".7" stroke-width="2"/>')
    for x in (cx[0], cx[2]):
        gC_no_inner += f'<circle cx="{x}" cy="{mid}" r="22" fill="{INK}" stroke="{PAPER}" stroke-width="2.5"/>'
    for x, y in [(170, 150), (390, 170), (170, 420), (390, 440)]:
        gC_no_inner += f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Anton" font-size="44" fill="{RED}">?</text>'
    gC_no_inner += f'<text x="{cx[1]}" y="{ys[-1]+80}" text-anchor="middle" font-family="Anton" font-size="34" letter-spacing="3" fill="{RED}">N = ?</text>'
    gC_no = svg(560, 640, gC_no_inner, 960, 150, 560)
    P["C"] = (prop_C(SI, gC_si, 58, "SÍ DICE"), prop_C(NO, gC_no, 59, "NO DICE"))
    # D
    gD_si = svg(1000, 330, curve(1000, 330, 14), 96, 250, 900) + \
            svg(480, 330, net(480, 330, 4, labels=False), 1030, 255, 470) + \
            f'<div class="a" style="left:96px;top:560px;font-family:Anton;font-size:16px;letter-spacing:3px;opacity:.6">LA RED <span style="color:{RED}">—</span> SE ACERCA A f <span style="opacity:.6">- - -</span></div>'
    gD_si = gD_si.replace('LA RED <span style="color:#E63027">—</span> SE ACERCA A f <span style="opacity:.6">- - -</span>',
                          f'<span style="color:{RED}">ESCALONES</span> DE LA RED SE ACERCAN A LA FUNCIÓN')
    gD_no = svg(1400, 380, wide(1400, 380, 25), 100, 235, 1408)
    P["D"] = (prop_D(SI, gD_si, 58, "SÍ DICE"), prop_D(NO, gD_no, 59, "NO DICE"))
    for k, (a, b) in P.items():
        open(f"{OUT}/prop{k}_si.html", "w").write(a)
        open(f"{OUT}/prop{k}_no.html", "w").write(b)
    return list(P)

if __name__ == "__main__":
    print(build())
