import math, random
OUT = '/home/claude/clase2/'

def fondo(line, acc):
    """Diagramas de fondo: convolución, recurrente, atención y bloques transformer."""
    random.seed(9); s = ''
    # 1. Convolución: imagen en píxeles y mapa de características (izquierda)
    c = 46
    for i in range(6):
        for j in range(9):
            v = max(0, 1 - (math.hypot(j - 4, (i - 2.5) * 1.3) - 2.4) ** 2 / 3) + random.random() * .1
            s += f'<rect x="{1150+j*c}" y="{-10+i*c}" width="{c-6}" height="{c-6}" fill="{line}" fill-opacity="{.06+.4*min(1,v):.2f}"/>'
    s += f'<rect x="{1150+5*c-5}" y="{-10+1*c-5}" width="{3*c+4}" height="{3*c+4}" fill="none" stroke="{acc}" stroke-width="6"/>'
    # 2. Recurrente: cadena con lazos (centro arriba)
    xs = [560 + i * 105 for i in range(5)]; y = 150
    for i, x in enumerate(xs):
        s += f'<rect x="{x-32}" y="{y-32}" width="64" height="64" rx="10" fill="none" stroke="{line}" stroke-opacity=".55" stroke-width="4"/>'
        s += f'<path d="M{x+20} {y-32} C{x+20} {y-90} {x-20} {y-90} {x-20} {y-32}" fill="none" stroke="{line}" stroke-opacity=".4" stroke-width="3"/>'
        s += f'<line x1="{x}" y1="{y+32}" x2="{x}" y2="{y+90}" stroke="{line}" stroke-opacity=".35" stroke-width="3"/>'
        if i < len(xs) - 1:
            s += f'<line x1="{x+32}" y1="{y}" x2="{xs[i+1]-32}" y2="{y}" stroke="{acc}" stroke-width="5"/>'
    # 3. Atención: arcos entre tokens (abajo)
    tx = [460 + i * 95 for i in range(12)]; ty = 770
    for i in range(12):
        for j in range(i + 1, 12):
            if random.random() < .45 or i == 5:
                h = (tx[j] - tx[i]) * .5
                s += f'<path d="M{tx[i]} {ty} C{tx[i]} {ty-h} {tx[j]} {ty-h} {tx[j]} {ty}" fill="none" stroke="{acc if i==5 else line}" stroke-opacity="{.85 if i==5 else .22}" stroke-width="{4 if i==5 else 2}"/>'
    for x in tx:
        s += f'<rect x="{x-14}" y="{ty-14}" width="28" height="28" fill="{line}" fill-opacity=".6"/>'
    return f'<svg style="position:absolute;left:0;top:0" width="1600" height="900">{s}</svg>'

def portada(p):
    bg, line, band, t1, t2, acc, foot, footc = p
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1600px;height:900px;overflow:hidden;font-family:'DejaVu Sans',sans-serif}}
.slide{{position:relative;width:1600px;height:900px;overflow:hidden;background:{bg}}}
.a{{position:absolute}}.A{{font-family:Anton;font-weight:400}}
</style></head><body><div class="slide">
{fondo(line, acc)}
<div class="a" style="left:-100px;top:300px;width:1800px;height:300px;background:{band};transform:rotate(-7deg);display:flex;align-items:center;padding-left:230px">
<div class="A" style="font-size:124px;line-height:1.02;color:{t1}">ARQUITECTURAS<br><span style="color:{t2}">CON SESGO</span></div></div>
<div class="a" style="left:96px;top:60px;font-size:20px;letter-spacing:10px;color:{line};font-weight:bold">LLMS DONE RIGHT</div>
<div class="a" style="left:0;right:0;bottom:0;height:100px;background:{foot};display:flex;align-items:center;padding:0 96px;font-size:22px;color:{footc}">Jerónimo Hoyos Botero</div>
</div></body></html>"""

PALETAS = {
    '1_azul_y_amarillo':  ('#14205A', '#F3EDE2', '#F5D20A', '#14205A', '#14205A', '#F5D20A', '#0B1235', '#F3EDE2'),
    '2_negro_y_verde':    ('#111111', '#E8F5D0', '#B8F02E', '#111111', '#111111', '#B8F02E', '#B8F02E', '#111111'),
    '3_cobalto_y_naranja':('#2440D6', '#F3EDE2', '#FF6A2B', '#F3EDE2', '#111111', '#FF6A2B', '#111111', '#F3EDE2'),
    '4_verde_y_coral':    ('#0E3B3A', '#F3EDE2', '#FF6F59', '#F3EDE2', '#0E3B3A', '#FF6F59', '#081F1F', '#F3EDE2'),
    '5_rojo_y_negro':     ('#E63027', '#1A1A1A', '#1A1A1A', '#F3EDE2', '#E63027', '#F3EDE2', '#1A1A1A', '#F3EDE2'),
}
for k, p in PALETAS.items():
    open(OUT + f'atrevida_{k}.html', 'w').write(portada(p))
