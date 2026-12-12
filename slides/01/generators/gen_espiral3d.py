#!/usr/bin/env python3
"""Vista 3D de la salida de la red entrenada sobre las dos espirales. Uso: python3 gen_espiral3d.py NUM"""
import sys, json
src = open('gen_doblar.py').read()
exec(src[:src.index('# ---------- A.')].replace("NUMS = [int(x) for x in sys.argv[1:4]] if len(sys.argv) > 3 else [33, 34, 35]", "NUMS=[0,0,0]"))
NUM = int(sys.argv[1])
D = json.load(open('espiral.json'))
data = dict(X=D['X'], Y=D['Y'], S=D['surf'])

body = '''
<div style="position:absolute;left:96px;top:236px;width:1408px" class="blk red"><div class="lbl">LA SALIDA DE LA RED LEVANTA UNA ESPIRAL</div><div style="width:1408px;height:560px;display:flex;align-items:center;justify-content:center"><img src="superficie_final_grande.png" style="max-width:1300px;max-height:550px"></div></div>
<div style="position:absolute;right:96px;top:272px;display:flex;gap:30px;font-size:17px;align-items:center">
 <span style="display:flex;align-items:center;gap:10px"><svg width="22" height="22"><circle cx="11" cy="11" r="8" fill="#E63027" stroke="#1A1A1A" stroke-width="1.5"/></svg>Clase 1</span>
 <span style="display:flex;align-items:center;gap:10px"><svg width="22" height="22"><circle cx="11" cy="11" r="7" fill="#F3EDE2" stroke="#1A1A1A" stroke-width="2.5"/></svg>Clase 0</span>
</div>'''
js = ''
page(NUM, 'LA SEPARACIÓN <span>EN 3D</span>', body, js)
print('ok')
