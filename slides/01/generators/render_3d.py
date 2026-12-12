#!/usr/bin/env python3
"""Renderiza en 3D (matplotlib) la salida de la red sobre las espirales: imágenes por paso y una animación GIF."""
import pickle, sys
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap, LightSource
from PIL import Image

D = pickle.load(open('espiral_snaps.pkl', 'rb'))
X, Y, R = D['X'], D['Y'], D['R']
INK, RED, PAPER = '#1A1A1A', '#E63027', '#F3EDE2'
CM = LinearSegmentedColormap.from_list('tinta', ['#EDE5D7', '#F0B8A8', RED])

def fwd(p, X):
    a1 = np.tanh(X @ p['W1'] + p['b1']); a2 = np.tanh(a1 @ p['W2'] + p['b2'])
    h = np.tanh(a2 @ p['W3'] + p['b3']); return h @ p['w'] + p['b']

sg = lambda z: 1 / (1 + np.exp(-z))
G = 110
g = np.linspace(-R, R, G); XX, YY = np.meshgrid(g, g)

def render(p, path, size=(12, 7.8), dpi=100, elev=42, azim=122, title=None, crop=True, ms=1.0):
    Z = sg(fwd(p, np.c_[XX.ravel(), YY.ravel()]).reshape(G, G))
    fig = plt.figure(figsize=size, dpi=dpi)
    fig.patch.set_alpha(0)
    ax = fig.add_axes([0, 0, 1, 1], projection='3d')
    ax.set_facecolor((0, 0, 0, 0)); ax.computed_zorder = False
    ls = LightSource(azdeg=300, altdeg=40)
    rgb = ls.shade(Z, cmap=CM, vert_exag=6, blend_mode='soft', vmin=0, vmax=1)
    ax.plot_surface(XX, YY, Z, facecolors=rgb, rstride=1, cstride=1, linewidth=0, antialiased=True, shade=False, zorder=1)
    # rejilla tenue sobre la superficie
    for k in range(0, G, 10):
        ax.plot(XX[k], YY[k], Z[k] + 0.004, color=INK, lw=0.35, alpha=0.35, zorder=2)
        ax.plot(XX[:, k], YY[:, k], Z[:, k] + 0.004, color=INK, lw=0.35, alpha=0.35, zorder=2)
    zp = sg(fwd(p, X))
    m1, m0 = Y == 1, Y == 0
    ax.scatter(X[m0, 0], X[m0, 1], zp[m0] + 0.02, s=22*ms, c=PAPER, edgecolors=INK, linewidths=1.3, depthshade=False, zorder=3)
    ax.scatter(X[m1, 0], X[m1, 1], zp[m1] + 0.02, s=26*ms, c=RED, edgecolors=INK, linewidths=0.8, depthshade=False, zorder=4)
    ax.set_xlim(-R, R); ax.set_ylim(-R, R); ax.set_zlim(0, 1)
    ax.set_box_aspect((1, 1, 0.42))
    ax.view_init(elev=elev, azim=azim)
    ax.set_axis_off()
    fig.savefig(path, transparent=True, dpi=dpi)
    plt.close(fig)
    if crop:
        im = Image.open(path); bb = im.getbbox(); im.crop(bb).save(path)

if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'fotos'
    if mode == 'fotos':
        for it in D['want']:
            render(D['snaps'][it], f'superficie_{it}.png', size=(12, 9), dpi=110)
            print('foto', it)
    else:
        frames = []
        for i, it in enumerate(D['anim']):
            render(D['snaps'][it], '/tmp/anim.png', size=(8, 6), dpi=80, azim=122 + i * 1.2, crop=False)
            im = Image.open('/tmp/anim.png').convert('RGBA')
            bg = Image.new('RGBA', im.size, PAPER); bg.alpha_composite(im)
            frames.append(bg.convert('RGB'))
            print('cuadro', i, it)
        frames += [frames[-1]] * 12
        frames[0].save('Entrenar es doblar el espacio 3D.gif', save_all=True, append_images=frames[1:], duration=90, loop=0)
        print('gif ok')
