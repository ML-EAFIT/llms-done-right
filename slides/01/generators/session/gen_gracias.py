import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gen60 import INK, RED, PAPER
OUT = os.path.dirname(os.path.abspath(__file__))
REF = 'Naskręcki, B. (s. f.). <i>Classical Foundations of Artificial Neural Networks</i>, cap. 20. bnaskrecki.faculty.wmi.amu.edu.pl/nnets'
T = [("CONVOLUCIONALES", "Redes que ven imágenes"), ("RECURRENTES", "Redes que leen secuencias"),
     ("LSTM", "Memoria de largo plazo"), ("TRANSFORMERS", "La base de los LLMs")]

def base(body, bg, ink, kick=RED, refop=.6):
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1600px;height:900px;overflow:hidden;font-family:'DejaVu Sans',sans-serif}}
.slide{{position:relative;width:1600px;height:900px;overflow:hidden;background:{bg};color:{ink}}}
.kicker{{position:absolute;left:96px;top:70px;font-size:17px;letter-spacing:8px;font-weight:bold;color:{kick}}}
.ref{{position:absolute;left:96px;bottom:24px;font-size:13px;opacity:{refop}}}.ref b{{font-weight:bold;letter-spacing:1px;margin-right:10px}}
.num{{position:absolute;right:96px;bottom:22px;font-family:Anton;font-size:28px}}
.a{{position:absolute}}.A{{font-family:Anton;font-weight:400}}
</style></head><body><div class="slide">
<div class="kicker">06 SÍNTESIS</div>
{body}
<div class="ref"><b>Lectura</b>{REF}</div>
<div class="num">99</div>
</div></body></html>"""

P = {}
# A. Todo rojo, GRACIAS gigante
row = "".join(f'<div style="flex:1;border-top:4px solid {PAPER};padding-top:14px"><div class="A" style="font-size:30px">{t}</div><div style="font-size:16px;opacity:.85;margin-top:6px">{d}</div></div>' for t, d in T)
P["A"] = base(f'''
<div class="a A" style="left:90px;top:108px;font-size:40px;letter-spacing:6px">MUCHAS</div>
<div class="a A" style="left:84px;top:150px;font-size:330px;line-height:1;letter-spacing:-2px">GRACIAS</div>
<div class="a A" style="left:96px;top:580px;font-size:20px;letter-spacing:4px;opacity:.85">EN LAS PRÓXIMAS CLASES</div>
<div class="a" style="left:96px;top:624px;width:1408px;display:flex;gap:40px">{row}</div>
''', RED, PAPER, kick=PAPER, refop=.8)

# B. Fondo tinta, gracias a la izquierda, temas numerados a la derecha
lst = "".join(f'<div style="display:flex;gap:22px;align-items:baseline;border-top:1px solid rgba(243,237,226,.25);padding:18px 0"><span class="A" style="font-size:34px;color:{RED};width:50px">0{i+1}</span><div><div class="A" style="font-size:36px">{t}</div><div style="font-size:16px;opacity:.7;margin-top:4px">{d}</div></div></div>' for i, (t, d) in enumerate(T))
P["B"] = base(f'''
<div class="a A" style="left:92px;top:200px;font-size:60px;letter-spacing:4px;opacity:.85">MUCHAS</div>
<div class="a A" style="left:86px;top:272px;font-size:230px;line-height:1;color:{RED}">GRACIAS</div>
<div class="a" style="left:96px;top:580px;width:640px;font-size:24px;line-height:1.5;opacity:.85">Todas estas ideas usan la misma maquinaria: <b style="color:{RED}">gradiente y backpropagation</b></div>
<div class="a A" style="left:1000px;top:200px;font-size:18px;letter-spacing:4px;opacity:.6">LO QUE VIENE</div>
<div class="a" style="left:1000px;top:236px;width:504px">{lst}</div>
''', INK, PAPER)

# C. Crema con bloque rojo a la izquierda
lst2 = "".join(f'<div style="border-top:4px solid {INK if i<3 else RED};padding:14px 0 22px"><div class="A" style="font-size:40px;color:{INK if i<3 else RED}">{t}</div><div style="font-size:18px;opacity:.7;margin-top:4px">{d}</div></div>' for i, (t, d) in enumerate(T))
P["C"] = base(f'''
<div class="a" style="left:0;top:0;width:820px;height:900px;background:{RED}"></div>
<div class="a A" style="left:92px;top:300px;font-size:56px;letter-spacing:6px;color:{PAPER}">MUCHAS</div>
<div class="a A" style="left:84px;top:372px;font-size:220px;line-height:1;color:{PAPER}">GRACIAS</div>
<div class="a A" style="left:920px;top:150px;font-size:18px;letter-spacing:4px;color:{RED}">EN LAS PRÓXIMAS CLASES</div>
<div class="a" style="left:920px;top:190px;width:584px">{lst2}</div>
''', PAPER, INK, kick=PAPER).replace('<div class="ref">', f'<div class="ref" style="color:{PAPER};width:690px;line-height:1.5">')

for k, h in P.items():
    open(f'{OUT}/gracias_{k}.html', 'w').write(h)
