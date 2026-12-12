import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen60 import INK, RED, PAPER
OUT = os.path.dirname(os.path.abspath(__file__))
REF = 'Naskręcki, B. (s. f.). <i>Classical Foundations of Artificial Neural Networks</i>, cap. 20. bnaskrecki.faculty.wmi.amu.edu.pl/nnets'

# (año, tema, autores, foto o None, iniciales, clave)
M = [(1943, "NEURONA FORMAL", "McCulloch y Pitts", "foto_tinta.png", "M · P", True),
     (1958, "PERCEPTRÓN", "Rosenblatt", "foto_rosenblatt.png", "R", True),
     (1969, "EL LÍMITE DEL XOR", "Minsky y Papert", "foto_minsky_papert.png", "M · P", False),
     (1986, "BACKPROPAGATION", "Rumelhart, Hinton y Williams", "foto_rhw.png", "R · H · W", True),
     (1989, "APROXIMACIÓN UNIVERSAL", "Cybenko y Hornik", "foto_cybenko.png", "C · H", False),
     (1991, "GRADIENTE QUE SE DESVANECE", "Hochreiter", None, "H", False),
     (2010, "INICIALIZACIÓN XAVIER", "Glorot y Bengio", None, "G · B", False),
     (2011, "RELU", "Glorot, Bordes y Bengio", None, "G · B · B", False),
     (2015, "RESNET Y BATCH NORM", "He y otros, Ioffe y Szegedy", None, "H · I · S", False)]

def page(body, title, ref=REF, kicker="06 SÍNTESIS", bg=PAPER, ink=INK):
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
.ph{{border:3px solid {INK};padding:5px;background:{PAPER};overflow:hidden}}
.ph img{{width:100%;height:100%;object-fit:cover;object-position:50% 25%;display:block;filter:grayscale(1) sepia(.15)}}
.ph .ini{{width:100%;height:100%;background:{INK};color:{PAPER};display:flex;align-items:center;justify-content:center;font-family:Anton;letter-spacing:2px;text-align:center}}
.yr{{font-family:Anton;line-height:1}}
.tm{{font-family:Anton;letter-spacing:1px;line-height:1.1}}
.au{{font-size:13px;opacity:.7;margin-top:3px;line-height:1.3}}
</style></head><body><div class="slide">
<div class="kicker">{kicker}</div>
<h1>{title}</h1>
{body}
<div class="ref"><b>Lectura</b>{ref}</div>
<div class="num">99</div>
</div></body></html>"""

def photo(m, w, h, x, y, round_=False, ini_size=22):
    _, _, _, f, ini, key = m
    rad = "border-radius:50%;" if round_ else ""
    col = RED
    inner = f'<img src="{f}" style="{rad}">' if f else f'<div class="ini" style="font-size:{ini_size}px;{rad}">{ini}</div>'
    return f'<div class="a ph" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;border-color:{col};{rad}">{inner}</div>'

T = 'LA HISTORIA <span>EN UNA LÍNEA</span>'
P = {}

# ---- 1. Línea con fotos alternadas arriba y abajo ----
M5 = M[:5]
L, R, ly = 200, 1400, 522
X = lambda i: L + i*(R-L)/(len(M5)-1)
x2, x3 = X(2), X(3)
b = f'<div class="a" style="left:96px;top:{ly-2}px;width:{x2-96:.0f}px;height:4px;background:{INK}"></div>'
b += f'<div class="a" style="left:{x3:.0f}px;top:{ly-2}px;width:{1504-x3:.0f}px;height:4px;background:{INK}"></div>'
b += f'<div class="a" style="left:{x2:.0f}px;top:{ly-2}px;width:{x3-x2:.0f}px;height:0;border-top:4px dotted {INK};opacity:.45"></div>'
b += f'<div class="a" style="left:{x2+14:.0f}px;top:{ly-40}px;width:{x3-x2-28:.0f}px;text-align:center;font-family:Anton;font-size:17px;letter-spacing:4px;color:{INK};opacity:.7">INVIERNO</div>'
for i, m in enumerate(M5):
    x = X(i); up = i % 2 == 0; c = RED; ph = 168; pw = {1969: 250, 1986: 390}.get(m[0], 138)
    b += f'<div class="a" style="left:{x-11:.0f}px;top:{ly-11}px;width:22px;height:22px;border-radius:50%;background:{c};border:3px solid {c}"></div>'
    if up:
        b += f'<div class="a" style="left:{x-1:.0f}px;top:{ly-40}px;width:2px;height:29px;background:{c}"></div>'
        b += f'<div class="a yr" style="left:{x-80:.0f}px;top:{ly-82}px;width:160px;text-align:center;font-size:42px;color:{c}">{m[0]}</div>'
        b += photo(m, pw, ph, int(x-pw/2), ly-82-ph-8)
        b += f'<div class="a" style="left:{x-120:.0f}px;top:{ly-82-ph-76}px;width:240px;height:66px;display:flex;flex-direction:column;justify-content:flex-end;text-align:center"><div class="tm" style="font-size:20px">{m[1]}</div><div class="au" style="font-size:15px">{m[2]}</div></div>'
    else:
        b += f'<div class="a" style="left:{x-1:.0f}px;top:{ly+11}px;width:2px;height:29px;background:{c}"></div>'
        b += f'<div class="a yr" style="left:{x-80:.0f}px;top:{ly+44}px;width:160px;text-align:center;font-size:42px;color:{c}">{m[0]}</div>'
        b += photo(m, pw, ph, int(x-pw/2), ly+90)
        b += f'<div class="a" style="left:{x-120:.0f}px;top:{ly+90+ph+10}px;width:240px;text-align:center"><div class="tm" style="font-size:20px">{m[1]}</div><div class="au" style="font-size:15px">{m[2]}</div></div>'
P[1] = page(b, T)

# ---- 2. Retratos redondos sobre la línea ----
L, R, ly = 160, 1440, 470
b = f'<div class="a" style="left:96px;top:{ly-2}px;width:1408px;height:4px;background:{INK}"></div>'
for i, m in enumerate(M):
    x = L + i*(R-L)/(len(M)-1); c = RED if m[5] else INK; d = 118
    b += f'<div class="a yr" style="left:{x-80:.0f}px;top:{ly-d/2-56:.0f}px;width:160px;text-align:center;font-size:34px;color:{c}">{m[0]}</div>'
    b += photo(m, d, d, int(x-d/2), int(ly-d/2), round_=True, ini_size=20)
    b += f'<div class="a" style="left:{x-78:.0f}px;top:{ly+d/2+18:.0f}px;width:156px;text-align:center"><div class="tm" style="font-size:16px;color:{c}">{m[1]}</div><div class="au">{m[2]}</div></div>'
b += f'<div class="a" style="left:96px;top:740px;display:flex;align-items:center;gap:12px;font-size:17px"><span style="width:18px;height:18px;border-radius:50%;border:3px solid {RED};display:inline-block"></span>Los tres avances clave</div>'
P[2] = page(b, T)

# ---- 3. Tres épocas ----
eras = [("LOS INICIOS", "1943 – 1969", M[0:3]), ("EL REGRESO", "1986 – 1991", M[3:6]), ("LO MODERNO", "2010 – 2015", M[6:9])]
b = ""
for j, (nm, rg, ms) in enumerate(eras):
    x0 = 96 + j*488; c = RED if j == 1 else INK
    b += f'<div class="a" style="left:{x0}px;top:236px;width:432px;border-top:6px solid {c};padding-top:12px;display:flex;justify-content:space-between"><span class="lbl" style="color:{c}">{nm}</span><span class="lbl" style="opacity:.5">{rg}</span></div>'
    for k, m in enumerate(ms):
        y = 300 + k*170; cc = RED if m[5] else INK
        b += photo(m, 112, 136, x0, y, ini_size=20)
        b += f'<div class="a" style="left:{x0+136}px;top:{y+8}px;width:296px"><div class="yr" style="font-size:40px;color:{cc}">{m[0]}</div><div class="tm" style="font-size:20px;margin-top:8px">{m[1]}</div><div class="au" style="font-size:15px">{m[2]}</div></div>'
P[3] = page(b, T)

for k, h in P.items():
    open(f'{OUT}/linea_{k}.html', 'w').write(h)

# ---- Muchas gracias + lo que viene ----
temas = [("1989 Y 2012", "REDES CONVOLUCIONALES", "LeNet y AlexNet. Ven imágenes"),
         ("1986 Y 1990", "REDES RECURRENTES", "Jordan y Elman. Leen secuencias"),
         ("1997", "LSTM", "Hochreiter y Schmidhuber. Memoria de largo plazo"),
         ("2014 Y 2017", "ATENCIÓN Y TRANSFORMERS", "La base de GPT y de los LLMs")]
b = f'<div class="a lbl" style="left:96px;top:300px;color:{RED}">EN LAS PRÓXIMAS CLASES</div>'
for i, (y, t, d) in enumerate(temas):
    x = 96 + i*362; last = i == 3; c = RED if last else INK
    b += f'<div class="a" style="left:{x}px;top:350px;width:320px;border-top:6px solid {c};padding-top:16px">'
    b += f'<div class="lbl" style="font-size:18px;color:{RED if not last else INK};opacity:{1 if not last else .6}">{y}</div>'
    b += f'<div style="font-family:Anton;font-size:36px;line-height:1.05;margin-top:10px;color:{c}">{t}</div>'
    b += f'<div style="font-size:18px;opacity:.75;margin-top:12px;line-height:1.4">{d}</div></div>'
b += f'<div class="a" style="left:96px;top:690px;width:1408px;border-top:3px solid {INK};padding-top:20px;font-family:Anton;font-size:32px;line-height:1.25">Todas usan la misma maquinaria: <span style="color:{RED}">gradiente y backpropagation</span></div>'
open(f'{OUT}/gracias.html', 'w').write(page(b, 'MUCHAS <span>GRACIAS</span>'))
