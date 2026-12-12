#!/usr/bin/env python3
"""GIF del entrenamiento con superficie 3D, espacio oculto h, curva de pérdida y métricas."""
import pickle
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.colors import LinearSegmentedColormap, LightSource
from PIL import Image

fm.fontManager.addfont('/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf')
ANTON = fm.FontProperties(fname='/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf')
INK, RED, PAPER = '#1A1A1A', '#E63027', '#F3EDE2'
CM = LinearSegmentedColormap.from_list('tinta', ['#EDE5D7', '#F0B8A8', RED])
plt.rcParams['font.family'] = 'DejaVu Sans'

D = pickle.load(open('espiral_snaps.pkl', 'rb'))
X, Y, R, losses = D['X'], D['Y'], D['R'], np.array(D['losses'])
STEPS = len(losses)
sg = lambda z: 1 / (1 + np.exp(-z))

def fwd_h(p, X):
    a1 = np.tanh(X @ p['W1'] + p['b1']); a2 = np.tanh(a1 @ p['W2'] + p['b2'])
    return np.tanh(a2 @ p['W3'] + p['b3'])

def fwd(p, X):
    a1 = np.tanh(X @ p['W1'] + p['b1']); a2 = np.tanh(a1 @ p['W2'] + p['b2'])
    h = np.tanh(a2 @ p['W3'] + p['b3']); return h, h @ p['w'] + p['b']

G = 90
g = np.linspace(-R, R, G); XX, YY = np.meshgrid(g, g)
GL = np.linspace(-R, R, 15); S = np.linspace(-R, R, 80)
coma = lambda v, d=1: f'{v:.{d}f}'.replace('.', ',')

def frame(i, it, path):
    p = D['snaps'][it]
    fig = plt.figure(figsize=(16, 9), dpi=80, facecolor=PAPER)
    # encabezado
    fig.text(0.06, 0.915, '01 LA NEURONA ARTIFICIAL', color=RED, fontsize=13, fontweight='bold')
    fig.text(0.06, 0.835, 'ENTRENAR ES ', fontproperties=ANTON, fontsize=46, color=INK)
    fig.text(0.265, 0.835, 'DOBLAR EL ESPACIO', fontproperties=ANTON, fontsize=46, color=RED)
    _, zg = fwd(p, np.c_[XX.ravel(), YY.ravel()]); Z = sg(zg.reshape(G, G)); zp = sg(fwd(p, X)[1])
    az = 122 + i * 0.6
    def base(rect, title, red=False, flat=False):
        ax = fig.add_axes(rect, projection='3d'); ax.set_facecolor(PAPER); ax.computed_zorder = False
        ax.set_xlim(-R, R); ax.set_ylim(-R, R); ax.set_zlim(0, 1); ax.set_box_aspect((1, 1, .12 if flat else .5))
        ax.view_init(elev=38 if flat else 30, azim=az); ax.set_axis_off()
        fig.text(0.06 if rect[0] < 0.3 else 0.53, 0.76, title, fontproperties=ANTON, fontsize=17, color=RED if red else INK)
        return ax
    def gl(ax, Zs):
        for k in range(0, G, 9):
            ax.plot(XX[k], YY[k], Zs[k] + .003, color=INK, lw=.45, alpha=.4); ax.plot(XX[:, k], YY[:, k], Zs[:, k] + .003, color=INK, lw=.45, alpha=.4)
    # izquierda: el plano original con la frontera curva
    ax = base([-0.02, 0.2, 0.54, 0.6], 'EL PLANO ORIGINAL', flat=True)
    Z0 = np.zeros_like(Z)
    ax.plot_surface(XX, YY, Z0, color='#ECE4D6', linewidth=0, shade=False)
    gl(ax, Z0)
    cs = plt.figure().add_subplot().contour(XX, YY, Z, levels=[0.5]); plt.close()
    for seg in cs.allsegs[0]: ax.plot(seg[:, 0], seg[:, 1], 0 * seg[:, 0] + .01, color=RED, lw=2.6)
    ax.scatter(X[Y == 0, 0], X[Y == 0, 1], 0 * X[Y == 0, 0] + .02, s=16, c=PAPER, edgecolors=INK, linewidths=1, depthshade=False)
    ax.scatter(X[Y == 1, 0], X[Y == 1, 1], 0 * X[Y == 1, 0] + .02, s=18, c=RED, edgecolors=INK, linewidths=.6, depthshade=False)
    fig.text(0.06, 0.725, 'La frontera es una curva', fontsize=12, color=INK, alpha=.75)
    # derecha: dónde quedan realmente los puntos dentro de la red (capa h), con la hoja del plano deformada
    ah = fig.add_axes([0.6, 0.27, 0.3, 0.44]); ah.set_facecolor(PAPER)
    from matplotlib.collections import PolyCollection
    Nq = 34; gq = np.linspace(-R, R, Nq + 1); QX, QY = np.meshgrid(gq, gq)
    HQ = fwd_h(p, np.c_[QX.ravel(), QY.ravel()]).reshape(Nq + 1, Nq + 1, 2)
    polys = [[HQ[r, c], HQ[r, c + 1], HQ[r + 1, c + 1], HQ[r + 1, c]] for r in range(Nq) for c in range(Nq)]
    ah.add_collection(PolyCollection(polys, facecolors=(0.55, 0.5, 0.45, 0.07), edgecolors='none'))
    for k in range(0, Nq + 1, 3):
        ah.plot(HQ[k, :, 0], HQ[k, :, 1], color=INK, lw=.7, alpha=.35); ah.plot(HQ[:, k, 0], HQ[:, k, 1], color=INK, lw=.7, alpha=.35)
    hp = fwd_h(p, X); w, b = p['w'], p['b'][0]; xs = np.array([-1.2, 1.2])
    if abs(w[1]) > 1e-6:
        ys = -(w[0] * xs + b) / w[1]
        ah.fill_between(xs, ys, 1.2 if w[1] > 0 else -1.2, color=RED, alpha=.1, lw=0); ah.plot(xs, ys, color=RED, lw=3)
    ah.scatter(hp[Y == 0, 0], hp[Y == 0, 1], s=16, c=PAPER, edgecolors=INK, linewidths=1, zorder=3)
    ah.scatter(hp[Y == 1, 0], hp[Y == 1, 1], s=18, c=RED, edgecolors=INK, linewidths=.5, zorder=4)
    ah.set_xlim(-1.08, 1.08); ah.set_ylim(-1.08, 1.08); ah.set_xticks([]); ah.set_yticks([])
    for s_ in ah.spines.values(): s_.set_color(INK); s_.set_linewidth(1.5)
    fig.text(0.53, 0.76, 'DENTRO DE LA RED', fontproperties=ANTON, fontsize=17, color=RED)
    fig.text(0.53, 0.725, 'Los mismos puntos y la misma cuadrícula, movidos por la red. Aquí el corte es recto.', fontsize=12, color=INK, alpha=.75)
    # métricas
    _, z = fwd(p, X); pr = sg(z)
    acc = ((z > 0) == Y).mean() * 100
    loss = -np.mean(Y * np.log(pr + 1e-12) + (1 - Y) * np.log(1 - pr + 1e-12))
    def chip(x, lab, val, red=False):
        fig.text(x, 0.215, lab, fontproperties=ANTON, fontsize=14, color=INK, alpha=.7)
        fig.text(x, 0.16, val, fontproperties=ANTON, fontsize=34, color=RED if red else INK)
    chip(0.62, 'PASO', f'{it}')
    chip(0.73, 'PRECISIÓN', f'{acc:.0f} %', red=acc >= 99.99)
    chip(0.86, 'PÉRDIDA', coma(loss, 3))
    # curva de pérdida
    al = fig.add_axes([0.08, 0.08, 0.44, 0.14]); al.set_facecolor(PAPER)
    st = np.arange(1, STEPS + 1)
    al.loglog(st, losses, color=INK, alpha=.25, lw=2)
    m = st <= max(it, 1); al.loglog(st[m], losses[m], color=RED, lw=3)
    al.plot([max(it, 1)], [losses[max(it, 1) - 1]], 'o', ms=10, mfc=PAPER, mec=RED, mew=3)
    al.set_xlim(1, STEPS); al.tick_params(colors=INK, labelsize=10)
    for k, s_ in al.spines.items(): s_.set_visible(k in ('left', 'bottom')); s_.set_color(INK); s_.set_alpha(.4)
    fig.text(0.08, 0.235, 'PÉRDIDA DURANTE EL ENTRENAMIENTO', fontproperties=ANTON, fontsize=14, color=INK)
    fig.savefig(path, facecolor=PAPER); plt.close(fig)

frames = []
for i, it in enumerate(D['anim']):
    frame(i, it, '/tmp/fr.png'); frames.append(Image.open('/tmp/fr.png').convert('RGB'))
    if i % 10 == 0: print('cuadro', i, it)
durs = [140] * len(frames); durs[-1] = 2500
pal = frames[-1].quantize(colors=200)
q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in frames]
q[0].save('Entrenar es doblar el espacio 3D.gif', save_all=True, append_images=q[1:], duration=durs, loop=0, optimize=True)
frames[-1].save('/tmp/ultimo.png')
print('gif ok')
