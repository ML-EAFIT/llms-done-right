"""Clase 3. Los optimizadores, paso a paso.

SGD con momento (Polyak 1964), Adam (Kingma y Ba 2015) y AdamW (Loshchilov y Hutter 2019)
sobre una función cuadrática mal condicionada. Se ve por qué Adam es invariante a la escala
del gradiente y por qué el decaimiento de pesos desacoplado de AdamW no es lo mismo que una
penalización L2 dentro de la pérdida.

Ejecutar con  uv run --with numpy python codigo/03_adamw.py
"""
import numpy as np

# Cuadrática con curvaturas muy distintas por coordenada. Condición 1000. Mínimo en w* = (1, 1)
H = np.array([1000.0, 1.0])
W_OPT = np.array([1.0, 1.0])


def perdida(w):
    return 0.5 * (H * (w - W_OPT) ** 2).sum()


def grad(w):
    return H * (w - W_OPT)


def sgd_momento(w, pasos, lr=1e-3, beta=0.9):
    v = np.zeros_like(w)
    for _ in range(pasos):
        v = beta * v + grad(w)
        w = w - lr * v
    return w


def adam(w, pasos, lr=0.1, b1=0.9, b2=0.999, eps=1e-8, wd=0.0, desacoplado=True):
    """Con wd > 0 y desacoplado=True es AdamW. Con desacoplado=False es Adam con L2."""
    m = np.zeros_like(w)
    v = np.zeros_like(w)
    for t in range(1, pasos + 1):
        g = grad(w)
        if wd and not desacoplado:
            g = g + wd * w                 # L2 dentro del gradiente, pasa por el preacondicionador
        m = b1 * m + (1 - b1) * g          # primer momento
        v = b2 * v + (1 - b2) * g * g      # segundo momento
        m_hat = m / (1 - b1 ** t)          # corrección de sesgo
        v_hat = v / (1 - b2 ** t)
        w = w - lr * m_hat / (np.sqrt(v_hat) + eps)
        if wd and desacoplado:
            w = w - lr * wd * w            # decaimiento aplicado aparte, igual en todas las coordenadas
    return w


w0 = np.zeros(2)
pasos = 200
print(f"pérdida inicial {perdida(w0):.3f}")
print(f"SGD con momento, 200 pasos    pérdida {perdida(sgd_momento(w0, pasos)):.6f}")
print(f"Adam, 200 pasos               pérdida {perdida(adam(w0, pasos)):.6f}")

# Invarianza a la escala. Multiplicar la pérdida por 100 no cambia los pasos de Adam
H_original = H.copy()
H = H * 100
print(f"Adam con la pérdida x100      pérdida {perdida(adam(w0, pasos)) / 100:.6f}  (misma trayectoria)")
H = H_original

# Decaimiento de pesos. L2 acoplado frente a desacoplado, tras 3000 pasos con lr 0.01
wl2 = adam(w0, 3000, lr=0.01, wd=0.1, desacoplado=False)
wdw = adam(w0, 3000, lr=0.01, wd=0.1, desacoplado=True)
print("\nCon weight decay 0.1. El mínimo sin regularizar está en (1, 1)")
print(f"  Adam con L2 en la pérdida   w = ({wl2[0]:.4f}, {wl2[1]:.4f})  encoge solo la coordenada plana")
print(f"  AdamW desacoplado           w = ({wdw[0]:.4f}, {wdw[1]:.4f})  encoge las dos por igual")
print("  En L2 el término pasa por el preacondicionador 1/sqrt(v) y su fuerza depende de la curvatura.")

# Hiperparámetros reales. GPT-3 y Llama usan beta2 = 0.95, no 0.999
print("\nGPT-3 y Llama usan beta1 0.9, beta2 0.95, epsilon 1e-8, weight decay 0.1 y recorte de gradiente a norma 1")
