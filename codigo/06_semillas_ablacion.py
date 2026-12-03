"""Clase 6. Ablaciones y varianza entre semillas.

La idea viene de CS312 Deep Learning Alchemy (Stanford). Antes de creer que un cambio
mejora el modelo hay que saber cuánto se mueve el resultado solo por la semilla. Aquí se
entrena un MLP profundo en NumPy sobre datos sintéticos, con y sin conexión residual,
con varias semillas, y se compara la diferencia entre variantes con la dispersión entre
semillas. El optimizador es Adam (Kingma y Ba 2015) porque es el que usan los LLM.
Referencias. Picard 2021 (torch.manual_seed(3407) is all you need), Bouthillier et al. 2021
(Accounting for variance in machine learning benchmarks), He et al. 2016 (residuales).

Ejecutar con  uv run --with numpy python codigo/06_semillas_ablacion.py
"""
import numpy as np


def datos(n, rng):
    """Problema no lineal de dos clases. Un anillo dentro de otro, con ruido."""
    r = np.where(rng.random(n) < 0.5, 1.0, 2.2) + rng.normal(0, 0.25, n)
    th = rng.uniform(0, 2 * np.pi, n)
    X = np.stack([r * np.cos(th), r * np.sin(th)], 1)
    y = (r > 1.6).astype(float)
    return X, y


def entrenar(X, y, Xv, yv, semilla, residual=True, capas=16, ancho=16, pasos=600, eta=1e-2):
    rng = np.random.default_rng(semilla)
    P = {"in": rng.normal(0, 1 / np.sqrt(3), (3, ancho)), "out": rng.normal(0, 1 / np.sqrt(ancho), ancho)}
    for i in range(capas):
        P[i] = rng.normal(0, 1 / np.sqrt(ancho), (ancho, ancho))
    m = {k: np.zeros_like(v) for k, v in P.items()}
    v2 = {k: np.zeros_like(v) for k, v in P.items()}
    idx = rng.permutation(len(X))
    X, y = X[idx], y[idx]
    sesgo = lambda A: np.hstack([A, np.ones((len(A), 1))])   # columna de unos como sesgo de entrada
    X, Xv = sesgo(X), sesgo(Xv)

    def adelante(Xb):
        hs, pre = [np.tanh(Xb @ P["in"])], []
        for i in range(capas):
            z = hs[-1] @ P[i]
            pre.append(z)
            h = np.tanh(z)
            hs.append(h + hs[-1] if residual else h)
        return hs, pre

    for paso in range(1, pasos + 1):
        b = slice((paso * 32) % len(X), (paso * 32) % len(X) + 32)
        Xb, yb = X[b], y[b]
        hs, pre = adelante(Xb)
        p = 1 / (1 + np.exp(-(hs[-1] @ P["out"])))
        g = (p - yb) / len(yb)                      # gradiente de la entropía cruzada
        G = {"out": hs[-1].T @ g}
        gh = np.outer(g, P["out"])
        for i in reversed(range(capas)):
            gz = gh * (1 - np.tanh(pre[i]) ** 2)
            G[i] = hs[i].T @ gz
            gh = gz @ P[i].T + (gh if residual else 0)
        G["in"] = Xb.T @ (gh * (1 - hs[0] ** 2))
        for k in P:                                 # Adam
            m[k] = 0.9 * m[k] + 0.1 * G[k]
            v2[k] = 0.999 * v2[k] + 0.001 * G[k] ** 2
            mh, vh = m[k] / (1 - 0.9 ** paso), v2[k] / (1 - 0.999 ** paso)
            P[k] -= eta * mh / (np.sqrt(vh) + 1e-8)

    hs, _ = adelante(Xv)
    return float(np.mean(((hs[-1] @ P["out"]) > 0) == yv))


if __name__ == "__main__":
    rng = np.random.default_rng(0)
    X, y = datos(2000, rng)
    Xv, yv = datos(2000, rng)
    semillas = range(8)

    print("exactitud de validación por semilla, MLP de 16 capas y 16 unidades, 600 pasos de Adam")
    res = {}
    for nombre, residual in (("con residual", True), ("sin residual", False)):
        acc = np.array([entrenar(X, y, Xv, yv, s, residual) for s in semillas])
        res[nombre] = acc
        print(f"{nombre:13s} media {acc.mean():.3f}  desv {acc.std(ddof=1):.3f}  "
              f"rango [{acc.min():.3f}, {acc.max():.3f}]")

    d = res["con residual"] - res["sin residual"]
    ee = d.std(ddof=1) / np.sqrt(len(d))
    print(f"\ndiferencia pareada media {d.mean():+.3f}  error estándar {ee:.3f}  "
          f"IC 95 % [{d.mean() - 1.96 * ee:+.3f}, {d.mean() + 1.96 * ee:+.3f}]")
    print("si el intervalo no cruza cero, la ablación dice algo. Si lo cruza, hacen falta más semillas.")
