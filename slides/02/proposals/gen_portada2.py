import math, random, re, os
D = '/home/claude/portada/'
OUT = '/home/claude/clase2/'
INK, RED, PAPER = '#1A1A1A', '#E63027', '#F3EDE2'
base = open(D + 'portada.html').read()

def prep(s):
    for key in ['w \\leftarrow w + \\eta\\,(t - y)\\,x', '\\mathcal{L} = -\\sum_i y_i', '(f * g)[i,j]', '\\mathrm{PE}_{(pos',
                '\\mathrm{LayerNorm}', '\\langle w, x\\rangle', 'J_{ij}', 'p(x_t', '\\mathbf{x} = (x_1', '\\frac{\\partial h_T}',
                '\\tanh(z) =', '\\mathbb{E}_{x', '\\text{ReLU}', '\\frac{\\partial \\mathcal{L}}{\\partial W}', 'W = \\begin', 'x + \\mathcal{F}(x)',
                '\\alpha_{tj}', '\\int', '\\nabla_{\\theta}\\mathcal{L}"']:
        if key in s:
            i = s.index(key); a = s.rfind('<div', 0, i); b = s.index('</div>', i) + 6; s = s[:a] + s[b:]
    # quitar neurona y gráficos decorativos de la clase 1
    s = s.replace('<img class="cajal" src="cajal_ink.png">', 'ARTE')
    for sid in ['net', 'gd', 'att']:
        s = re.sub(r'<svg id="%s"[^>]*></svg>' % sid, '', s)
    s = re.sub(r'<svg style="position:absolute;left:1330px;top:560px".*?</svg>', '', s, flags=re.S)
    s = re.sub(r'<div class="t" style="left:1452px;top:546px[^>]*></div>', '', s)
    s = s.replace('document.getElementById("sg").setAttribute("d",d);', '')
    s = s.replace('document.getElementById("net").innerHTML=s;', '').replace('document.getElementById("gd").innerHTML=g;', '').replace('document.getElementById("att").innerHTML=a;', '')
    s = s.replace('<div class="kicker">LLMS DONE RIGHT</div>', '<div class="kicker">LLMS DONE RIGHT · CLASE 2</div>')
    s = s.replace('<h1>LA HISTORIA<br>DE MODELAR<br><span>LAS NEURONAS</span></h1>', '<h1>REDES QUE<br>VEN, LEEN<br><span>Y PRESTAN ATENCIÓN</span></h1>')
    s = s.replace('font-size:118px;line-height:.98', 'font-size:112px;line-height:.98')
    s = s.replace('.rule{position:absolute;left:96px;top:536px', '.rule{position:absolute;left:96px;top:540px')
    temas = ('<div style="position:absolute;left:96px;top:600px;display:flex;gap:34px;font-family:Anton;font-size:26px;letter-spacing:1px;color:#1A1A1A">'
             + ''.join(f'<span><span style="opacity:.55;margin-right:8px">0{i+1}</span>{t}</span>' for i, t in enumerate(['CONVOLUCIONALES', 'RECURRENTES', 'LSTM', 'TRANSFORMERS'])) + '</div>')
    s = s.replace('<div class="rule"></div>', '<div class="rule"></div>\n' + temas)
    s = s.replace('<span style="color:#E63027;font-size:18px;letter-spacing:1px">Dibujo original de Santiago Ramón y Cajal</span>',
                  '<span style="color:#E63027;font-size:18px;letter-spacing:4px;font-family:Anton">CLASE 2</span>')
    return s

# ---- 1. Atención: palabras unidas por arcos ----
def arte_atencion():
    words = ['la', 'red', 'aprende', 'a', 'prestar', 'atención', 'a', 'cada', 'palabra']
    W, H = 560, 760; x0 = 380; ys = [100 + i * 72 for i in range(len(words))]
    s = ''; q = 5
    wts = [0.9, 0.5, 0.75, 0.2, 0.95, 0, 0.25, 0.55, 0.85]
    for j in range(len(words)):
        if j == q: continue
        w = wts[j]; y1, y2 = ys[q], ys[j]; h = abs(y2 - y1) * 0.75
        s += f'<path d="M{x0} {y1} C{x0-h:.0f} {y1} {x0-h:.0f} {y2} {x0} {y2}" fill="none" stroke="{INK}" stroke-opacity="{.25+.6*w:.2f}" stroke-width="{1.5+7*w:.1f}"/>'
    for i, (y, t) in enumerate(zip(ys, words)):
        s += f'<circle cx="{x0}" cy="{y}" r="{12 if i==q else 8}" fill="{PAPER if i==q else INK}" stroke="{INK}" stroke-width="3"/>'
        s += f'<text x="{x0+26}" y="{y+10}" font-family="Anton" font-size="{32 if i==q else 26}" fill="{"#fff" if i==q else INK}" fill-opacity="{1 if i==q else .75}">{t}</text>'
    return f'<svg style="position:absolute;left:1000px;top:0" width="{W}" height="{H}">{s}</svg>'

# ---- 2. Convolución: imagen en píxeles con un filtro de 3x3 ----
def arte_conv():
    n, c = 12, 42; s = ''
    random.seed(7)
    for i in range(n):
        for j in range(n):
            cx, cy = j - 5.5, i - 5.5
            v = max(0, 1 - (math.hypot(cx * 1.0, cy * 1.2) - 3.2) ** 2 / 4)  # un anillo
            v = min(1, v + random.random() * .12)
            s += f'<rect x="{j*c}" y="{i*c}" width="{c-4}" height="{c-4}" fill="{INK}" fill-opacity="{.08+.7*v:.2f}"/>'
    ki, kj = 2, 7
    s += f'<rect x="{kj*c-6}" y="{ki*c-6}" width="{3*c+8}" height="{3*c+8}" fill="none" stroke="#fff" stroke-width="6"/>'
    for a in range(3):
        for b in range(3):
            s += f'<text x="{(kj+b)*c+c/2-2}" y="{(ki+a)*c+c/2+6}" text-anchor="middle" font-family="DejaVu Sans" font-size="15" fill="#fff">{[1,0,-1][b]}</text>'
    return f'<svg style="position:absolute;left:1010px;top:150px;transform:rotate(-6deg)" width="{n*c}" height="{n*c}">{s}</svg>'

# ---- 3. Matriz de atención ----
def arte_matriz():
    n, c = 12, 42; s = ''
    random.seed(11)
    for i in range(n):
        for j in range(n):
            if j > i: continue
            v = math.exp(-abs(i - j) / 2.5) * .7 + random.random() * .3
            if j == 0: v = max(v, .55)
            s += f'<rect x="{j*c}" y="{i*c}" width="{c-5}" height="{c-5}" fill="{INK}" fill-opacity="{.06+.8*v:.2f}"/>'
    return f'<svg style="position:absolute;left:1000px;top:150px" width="{n*c}" height="{n*c}">{s}</svg>'

for k, f in [('1', arte_atencion), ('2', arte_conv), ('3', arte_matriz)]:
    open(OUT + f'portada_clase2_{k}.html', 'w').write(prep(base).replace('ARTE', f()))
