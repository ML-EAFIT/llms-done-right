"""Clase 4. REINFORCE (Williams 1992) en un bandido de varios brazos, con y sin baseline.

Una política softmax sobre K acciones. El gradiente de la recompensa esperada se estima
con  (r - b) * grad log pi(a). Restar un baseline b no cambia la esperanza del gradiente
pero sí su varianza. Aquí se mide esa varianza con números (Sutton y Barto, cap. 13).

Ejecutar con  uv run --with numpy python codigo/04_reinforce_bandido.py
"""
import numpy as np

rng = np.random.default_rng(0)
K = 5
medias = np.array([1.0, 1.2, 1.5, 0.8, 1.1])  # recompensa media de cada brazo


def softmax(z):
    e = np.exp(z - z.max())
    return e / e.sum()


def grad_log_pi(theta, a):
    """d log pi(a) / d theta para una política softmax."""
    p = softmax(theta)
    g = -p
    g[a] += 1.0
    return g


def entrenar(usar_baseline, pasos=2000, eta=0.1):
    theta = np.zeros(K)
    b = 0.0
    normas = []
    for t in range(pasos):
        p = softmax(theta)
        a = rng.choice(K, p=p)
        r = medias[a] + rng.normal(scale=1.0)   # recompensa ruidosa
        ventaja = r - b if usar_baseline else r
        g = ventaja * grad_log_pi(theta, a)
        normas.append(np.sum(g ** 2))
        theta += eta * g
        if usar_baseline:
            b += 0.05 * (r - b)                  # media móvil de la recompensa
    return theta, float(np.mean(normas))


for usar in (False, True):
    theta, var = entrenar(usar)
    p = softmax(theta)
    print(f"baseline {str(usar):5s}  mejor brazo elegido {p.argmax()} con prob {p.max():.2f}  "
          f"norma media del gradiente {var:.2f}")
print("el brazo óptimo es el 2. El baseline no cambia la respuesta pero reduce la varianza.")
