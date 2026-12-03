"""Clase 5. Decodificación especulativa con distribuciones de juguete.

Leviathan, Kalman y Matias 2023 y Chen et al. 2023. Un modelo borrador q propone tokens, el
modelo objetivo p los verifica en una sola pasada. La regla de aceptación garantiza que la
salida sigue exactamente p. Se comprueba por muestreo y se calcula cuántos tokens produce
cada llamada al modelo grande.

Ejecutar con  uv run --with numpy python codigo/05_especulativa.py
"""
import numpy as np

rng = np.random.default_rng(0)


def aceptar(x, p, q):
    """Acepta x con probabilidad min(1, p/q). Si rechaza, remuestrea del residuo."""
    if rng.random() < min(1.0, p[x] / q[x]):
        return x, True
    residuo = np.maximum(0.0, p - q)
    return int(rng.choice(len(p), p=residuo / residuo.sum())), False


def tokens_esperados(alpha, gamma):
    """Tokens por llamada al modelo objetivo con gamma borradores y aceptación alpha."""
    return (1 - alpha ** (gamma + 1)) / (1 - alpha)


p = np.array([0.6, 0.3, 0.1])     # modelo objetivo
q = np.array([0.2, 0.3, 0.5])     # borrador, bastante distinto a propósito

salidas, aceptados = [], 0
N = 100_000
for _ in range(N):
    x = rng.choice(3, p=q)
    y, ok = aceptar(x, p, q)
    salidas.append(y)
    aceptados += ok

print("distribución objetivo p      ", p)
print("distribución de las salidas  ", np.round(np.bincount(salidas) / N, 3))
print("tasa de aceptación           ", round(aceptados / N, 3),
      " teórica 1 - TV(p, q) =", round(1 - 0.5 * np.abs(p - q).sum(), 3))

print("\ntokens por llamada al modelo grande")
for alpha in (0.5, 0.8, 0.9):
    print(f"  alpha {alpha}  gamma 4  ->  {tokens_esperados(alpha, 4):.2f}")
print("Si el borrador acierta mucho, una llamada del modelo grande produce varios tokens. Sin cambiar la distribución.")
