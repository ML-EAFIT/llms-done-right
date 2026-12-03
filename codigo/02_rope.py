"""Clase 2. Posición. Sinusoidal, RoPE y la prueba de que RoPE es relativa.

Vaswani et al. (2017) suman senos y cosenos al embedding. Su et al. (2021) rotan cada
par de dimensiones de q y k un ángulo proporcional a la posición. El producto escalar
entre una consulta rotada en m y una clave rotada en n depende solo de n - m.

Ejecutar con  uv run --with numpy python codigo/02_rope.py
"""
import numpy as np

rng = np.random.default_rng(1)


def sinusoidal(n_pos, d):
    pos = np.arange(n_pos)[:, None]
    i = np.arange(0, d, 2)[None, :]
    ang = pos / 10000 ** (i / d)
    pe = np.zeros((n_pos, d))
    pe[:, 0::2], pe[:, 1::2] = np.sin(ang), np.cos(ang)
    return pe


def rope(x, pos, base=10000.0):
    """x de forma (T, d), pos de forma (T,). Rota cada par (2i, 2i+1)."""
    d = x.shape[-1]
    theta = base ** (-np.arange(0, d, 2) / d)
    ang = pos[:, None] * theta[None, :]
    c, s = np.cos(ang), np.sin(ang)
    x1, x2 = x[:, 0::2], x[:, 1::2]
    out = np.empty_like(x)
    out[:, 0::2] = x1 * c - x2 * s
    out[:, 1::2] = x1 * s + x2 * c
    return out


print("sinusoidal(4, 8) tiene forma", sinusoidal(4, 8).shape)

q, k = rng.normal(size=(1, 8)), rng.normal(size=(1, 8))
a = rope(q, np.array([5])) @ rope(k, np.array([9])).T
b = rope(q, np.array([105])) @ rope(k, np.array([109])).T
print(f"q en 5, k en 9     puntuación {a[0, 0]:+.4f}")
print(f"q en 105, k en 109 puntuación {b[0, 0]:+.4f}   misma distancia, misma puntuación")

# Las frecuencias altas rotan rápido y las bajas casi no rotan. Por eso RoPE distingue
# bien posiciones cercanas y degrada con suavidad en las lejanas.
theta = 10000.0 ** (-np.arange(0, 128, 2) / 128)
print(f"\ncon d = 128 la frecuencia más alta es {theta[0]:.3f} rad por token y la más baja {theta[-1]:.2e}")
print("Llama 3 sube la base de 10 000 a 500 000 para contextos largos (Grattafiori et al. 2024)")
