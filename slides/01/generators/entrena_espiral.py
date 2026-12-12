#!/usr/bin/env python3
"""Entrena una red pequeña con tanh sobre dos espirales y guarda 5 instantáneas en espiral.json."""
import json, base64, io
import numpy as np
from skimage import measure
from PIL import Image

rng = np.random.default_rng(3)
N = 180
t = np.sqrt(rng.uniform(0.04, 1, N)) * 3.0 * np.pi
r = t / (3.0 * np.pi)
X0 = np.c_[r * np.cos(t), r * np.sin(t)]
X1 = -X0
X = np.r_[X0, X1] + rng.normal(0, 0.025, (2 * N, 2))
X = X / np.abs(X).max() * 0.95
Y = np.r_[np.zeros(N), np.ones(N)]

H1 = H2 = 24
def init():
    p = {}
    p['W1'] = rng.normal(0, 0.7, (2, H1)); p['b1'] = np.zeros(H1)
    p['W2'] = rng.normal(0, 1 / np.sqrt(H1), (H1, H2)); p['b2'] = np.zeros(H2)
    p['W3'] = rng.normal(0, 1 / np.sqrt(H2), (H2, 2)); p['b3'] = np.zeros(2)
    p['w'] = rng.normal(0, 1, 2); p['b'] = np.zeros(1)
    return p

def fwd(p, X):
    a1 = np.tanh(X @ p['W1'] + p['b1'])
    a2 = np.tanh(a1 @ p['W2'] + p['b2'])
    h = np.tanh(a2 @ p['W3'] + p['b3'])
    z = h @ p['w'] + p['b']
    return a1, a2, h, z

def step(p, m, v, it, lr=0.004):
    a1, a2, h, z = fwd(p, X)
    s = 1 / (1 + np.exp(-z))
    loss = -np.mean(Y * np.log(s + 1e-12) + (1 - Y) * np.log(1 - s + 1e-12))
    dz = (s - Y) / len(Y)
    g = {}
    g['w'] = h.T @ dz; g['b'] = np.array([dz.sum()])
    hc = h - h.mean(0); n = len(h); LAM, VT = 0.6, 0.25
    c12 = (hc[:, 0] * hc[:, 1]).mean(); v1 = (hc[:, 0] ** 2).mean(); v2 = (hc[:, 1] ** 2).mean()
    gr = np.zeros_like(h)
    gr[:, 0] = LAM * (2 * c12 * hc[:, 1] / n + 2 * (v1 - VT) * 2 * hc[:, 0] / n)
    gr[:, 1] = LAM * (2 * c12 * hc[:, 0] / n + 2 * (v2 - VT) * 2 * hc[:, 1] / n)
    dh = (np.outer(dz, p['w']) + gr) * (1 - h ** 2)
    g['W3'] = a2.T @ dh; g['b3'] = dh.sum(0)
    da2 = dh @ p['W3'].T * (1 - a2 ** 2)
    g['W2'] = a1.T @ da2; g['b2'] = da2.sum(0)
    da1 = da2 @ p['W2'].T * (1 - a1 ** 2)
    g['W1'] = X.T @ da1; g['b1'] = da1.sum(0)
    for k in p:
        m[k] = 0.9 * m[k] + 0.1 * g[k]; v[k] = 0.999 * v[k] + 0.001 * g[k] ** 2
        mh = m[k] / (1 - 0.9 ** it); vh = v[k] / (1 - 0.999 ** it)
        p[k] = p[k] - lr * mh / (np.sqrt(vh) + 1e-8)
    return loss

p = init(); m = {k: np.zeros_like(x) for k, x in p.items()}; v = {k: np.zeros_like(x) for k, x in p.items()}
STEPS = 3000
losses, snaps = [], {}
ANIM = sorted(set([0] + [int(round(x)) for x in np.geomspace(1, STEPS, 70)]))
def acc(p): return float(((fwd(p, X)[3] > 0) == Y).mean())
want = [0, 50, 100, 175, STEPS]
for it in range(STEPS + 1):
    if it in want or it in ANIM: snaps[it] = {k: x.copy() for k, x in p.items()}
    if it == STEPS: break
    losses.append(float(step(p, m, v, it + 1)))
print('acc final', acc(p), 'loss', losses[-1], [round(acc(snaps[k]), 3) for k in want])

R = 1.15
frames = []
for it in want:
    q = snaps[it]
    a1, a2, h, z = fwd(q, X)
    G = 220
    gx = np.linspace(-R, R, G)
    XX, YY = np.meshgrid(gx, gx)
    zz = fwd(q, np.c_[XX.ravel(), YY.ravel()])[3].reshape(G, G)
    cont = []
    for c in measure.find_contours(zz, 0):
        pts = [[float(-R + 2 * R * cc / (G - 1)), float(-R + 2 * R * rr / (G - 1))] for rr, cc in c[::2]]
        if len(pts) > 3: cont.append([[round(a, 4), round(b, 4)] for a, b in pts])
    # mapa de clases como imagen tenue (fila 0 = y máximo)
    img = np.zeros((G, G, 4), np.uint8)
    pos = (zz > 0)[::-1]
    img[pos] = [230, 48, 39, 30]
    buf = io.BytesIO(); Image.fromarray(img, 'RGBA').save(buf, 'PNG')
    # cuadrícula llevada al espacio h
    lines = []
    for c in np.linspace(-R, R, 17):
        s = np.linspace(-R, R, 90)
        for P in (np.c_[np.full_like(s, c), s], np.c_[s, np.full_like(s, c)]):
            hh = fwd(q, P)[2]
            lines.append([[round(float(a), 4), round(float(b), 4)] for a, b in hh])
    frames.append(dict(step=it, acc=round(acc(q) * 100), loss=float(losses[min(it, STEPS - 1)]),
                       cont=cont, png='data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode(),
                       lines=lines, h=[[round(float(a), 4), round(float(b), 4)] for a, b in h],
                       w=[float(x) for x in q['w']], b=float(q['b'][0])))
idx = sorted(set([int(round(x)) for x in np.geomspace(1, STEPS, 160)]))
json.dump(dict(X=[[round(float(a), 4), round(float(b), 4)] for a, b in X], Y=[int(y) for y in Y], R=R,
               loss=[[i, losses[i - 1]] for i in idx], steps=STEPS, frames=frames), open('espiral.json', 'w'))
print('ok')
# superficie de salida del modelo final para la vista 3D
q = snaps[STEPS]; G3 = 120
g3 = np.linspace(-R, R, G3); XX, YY = np.meshgrid(g3, g3)
zz = fwd(q, np.c_[XX.ravel(), YY.ravel()])[3].reshape(G3, G3)
surf = (1 / (1 + np.exp(-zz))).round(3).tolist()
zp = fwd(q, X)[3]
D = json.load(open('espiral.json')); D['surf'] = dict(n=G3, R=R, z=surf, py=[round(float(v), 3) for v in 1 / (1 + np.exp(-zp))])
json.dump(D, open('espiral.json', 'w')); print('surf ok')

import pickle
pickle.dump(dict(snaps=snaps, want=want, anim=ANIM, X=X, Y=Y, losses=losses, R=R), open('espiral_snaps.pkl', 'wb'))
print('pkl ok')
