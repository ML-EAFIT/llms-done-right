import math, random, re, importlib.util
D = '/home/claude/portada/'
OUT = '/home/claude/clase2/'
INK, RED, PAPER = '#1A1A1A', '#E63027', '#F3EDE2'
spec = importlib.util.spec_from_file_location('g', OUT + 'gen_portada2.py'); g = importlib.util.module_from_spec(spec); spec.loader.exec_module(g)

TEMAS = [("REDES CONVOLUCIONALES", "De los píxeles a las características"),
         ("OPTIMIZACIÓN MODERNA", "Entropía cruzada, Momentum, RMSProp y Adam"),
         ("REDES RECURRENTES Y LSTM", "Secuencias, memoria y compuertas"),
         ("ATENCIÓN Y TRANSFORMERS", "Mirar atrás, autoatención y el Transformer"),
         ("PREENTRENAMIENTO", "BERT, GPT y tokenizadores")]
CORTOS = ["CONVOLUCIONALES", "OPTIMIZACIÓN", "RECURRENTES Y LSTM", "TRANSFORMERS", "PREENTRENAMIENTO"]

TITULOS = ['DE PÍXELES<br><span>A PALABRAS</span>',
           'LA ARQUITECTURA<br><span>IMPORTA</span>',
           'APRENDER A VER<br><span>Y A LEER</span>',
           'DEL FILTRO<br><span>AL TRANSFORMER</span>',
           'REDES QUE VEN,<br><span>RECUERDAN Y ATIENDEN</span>',
           'EL CAMINO<br><span>HACIA GPT</span>',
           'DE LAS IMÁGENES<br><span>AL LENGUAJE</span>',
           'CADA DATO,<br><span>SU ARQUITECTURA</span>',
           'MÁS ALLÁ DE<br><span>LA RED DENSA</span>',
           'ASÍ NACIERON<br><span>LOS LLMS</span>']

def portada(titulo):
    s = g.prep(g.base).replace('ARTE', g.arte_conv())
    s = s.replace('<h1>REDES QUE<br>VEN, LEEN<br><span>Y PRESTAN ATENCIÓN</span></h1>', f'<h1>{titulo}</h1>')
    import re as _re
    longest = max(len(_re.sub('<[^>]+>', '', x)) for x in titulo.split('<br>'))
    fs = 120 if longest <= 14 else (104 if longest <= 17 else 90)
    s = s.replace('font-size:112px;line-height:.98', f'font-size:{fs}px;line-height:.98')
    s = s.replace('.rule{position:absolute;left:96px;top:540px', '.rule{position:absolute;left:96px;top:440px')
    # temario de la portada: 5 temas en dos filas
    s = re.sub(r'<div style="position:absolute;left:96px;top:600px;display:flex.*?</div>',
               '<div style="position:absolute;left:96px;top:476px;width:820px;display:grid;grid-template-columns:1fr 1fr;gap:12px 40px;font-family:Anton;font-size:26px;letter-spacing:1px;color:#1A1A1A">'
               + ''.join(f'<span><span style="opacity:.55;margin-right:10px">0{i+1}</span>{t}</span>' for i, t in enumerate(CORTOS)) + '</div>',
               s, count=1, flags=re.S)
    return s

for i, t in enumerate(TITULOS):
    open(OUT + f'portada_titulo_{i+1:02d}.html', 'w').write(portada(t))

# ---- arte de píxeles para las diapos de la izquierda (en crema) ----
def pixel_panel(w=680, h=900, c=50):
    random.seed(3); s = ''
    cols, rows = w // c + 1, h // c + 1
    for i in range(rows):
        for j in range(cols):
            cx, cy = j - cols / 2, i - rows / 2.2
            v = max(0, 1 - (math.hypot(cx, cy * 0.9) - 4.5) ** 2 / 5)
            v = min(1, v + random.random() * .1)
            s += f'<rect x="{j*c}" y="{i*c}" width="{c-5}" height="{c-5}" fill="{INK}" fill-opacity="{.05+.8*v:.2f}"/>'
    ki, kj = 5, 9
    s += f'<rect x="{kj*c-7}" y="{ki*c-7}" width="{3*c+9}" height="{3*c+9}" fill="none" stroke="{RED}" stroke-width="7"/>'
    for a in range(3):
        for b in range(3):
            s += f'<text x="{(kj+b)*c+c/2-3}" y="{(ki+a)*c+c/2+6}" text-anchor="middle" font-family="DejaVu Sans" font-size="16" fill="{RED}" font-weight="bold">{[1,0,-1][b]}</text>'
    return f'<svg style="position:absolute;left:0;top:0" width="{w}" height="{h}">{s}</svg>'

# ---- bienvenida ----
b = open(D + 'src/bienvenida.html').read()
b = b.replace('<img class="cajal" src="cajal_ink.png">', '')
b = b.replace('<h1>BIENVENIDO A<br><span>LLMS DONE RIGHT</span></h1>', '<h1>DE NUEVO EN<br><span>LLMS DONE RIGHT</span></h1>')
b = b.replace('<div class="kicker">SEMINARIO</div>', '<div class="kicker">SEMINARIO · CLASE 2</div>')
# recuadro de la clase anterior en lugar del dibujo
b = b.replace('<div class="sub">', '<div class="prev" style="position:absolute;left:96px;top:600px;width:520px;border-top:4px solid #1A1A1A;padding-top:14px">'
              '<div style="font-family:Anton;font-size:18px;letter-spacing:4px;color:#1A1A1A">EN LA CLASE 1</div>'
              '<div style="font-size:19px;line-height:1.5;color:#fff;margin-top:8px">La neurona artificial, backpropagation, las funciones de activación, el gradiente que se desvanece y la aproximación universal</div></div>\n <div class="sub">', 1)
open(OUT + 'bienvenida_clase2.html', 'w').write(b)

# ---- temario ----
t = open(D + 'src/temario.html').read()
t = t.replace('<img src="cajal2_ink.png">', pixel_panel())
t = t.replace('<div class="kicker">LLMS DONE RIGHT</div>', '<div class="kicker">LLMS DONE RIGHT · CLASE 2</div>')
items = ''.join(f' <div class="it"><span class="n">0{i+1}</span><div><div class="tt">{tt}</div><div class="d">{d}</div></div></div>\n' for i, (tt, d) in enumerate(TEMAS))
t = re.sub(r'( <div class="it">.*</div></div></div>\n)+', items, t, flags=re.S)
open(OUT + 'temario_clase2.html', 'w').write(t)
print('ok')
