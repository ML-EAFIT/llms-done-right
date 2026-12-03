"""Clase 6. Cuánto vale un punto de benchmark.

Una exactitud sobre n preguntas es una proporción con error. Aquí se calcula el intervalo
de confianza por bootstrap y la fórmula normal para los tamaños de tres benchmarks reales.
MMLU, Hendrycks et al. 2021 (14 042 preguntas de prueba). GSM8K, Cobbe et al. 2021
(1 319 problemas de prueba). HumanEval, Chen et al. 2021 (164 problemas).
Los intervalos se calculan con la misma lógica que recomienda CS312 Alchemy para comparar
métodos, error estándar y prueba pareada.

Ejecutar con  uv run --with numpy python codigo/06_bootstrap_benchmark.py
"""
import numpy as np

rng = np.random.default_rng(0)


def intervalo_bootstrap(aciertos, B=5000):
    n = len(aciertos)
    medias = np.array([aciertos[rng.integers(0, n, n)].mean() for _ in range(B)])
    return np.percentile(medias, [2.5, 97.5])


benchmarks = {"MMLU": 14042, "GSM8K": 1319, "HumanEval": 164}
p_real = 0.70

print(f"modelo con exactitud real {p_real:.0%}. Intervalo del 95 % según el tamaño del benchmark\n")
for nombre, n in benchmarks.items():
    aciertos = (rng.random(n) < p_real).astype(float)
    lo, hi = intervalo_bootstrap(aciertos)
    ee = np.sqrt(p_real * (1 - p_real) / n)
    print(f"{nombre:10s} n={n:6d}  observado {aciertos.mean():.3f}  "
          f"bootstrap [{lo:.3f}, {hi:.3f}]  ancho {hi - lo:.3f}  normal ±{1.96 * ee:.3f}")

# Comparación pareada. Dos modelos sobre las mismas preguntas
n = 164
dificultad = rng.random(n)
a = (rng.random(n) < 0.72 - 0.3 * dificultad).astype(float)
b = (rng.random(n) < 0.70 - 0.3 * dificultad).astype(float)
d = a - b
ee = d.std(ddof=1) / np.sqrt(n)
print(f"\nHumanEval, modelo A {a.mean():.3f} frente a modelo B {b.mean():.3f}")
print(f"diferencia pareada {d.mean():+.3f}  IC 95 % [{d.mean() - 1.96 * ee:+.3f}, {d.mean() + 1.96 * ee:+.3f}]")
print("con 164 problemas, dos puntos de diferencia casi nunca son distinguibles del ruido.")
