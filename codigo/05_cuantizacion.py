"""Clase 5. Cuantización simétrica a int8 y a int4, con y sin bloques.

Jacob et al. 2017 (cuantización entera), Dettmers et al. 2022 (LLM.int8 y los valores
atípicos), Frantar et al. 2023 (GPTQ) y Dettmers et al. 2023 (QLoRA, bloques de 64).
Se mide el error con pesos gaussianos y con pesos que tienen un valor atípico, para ver
por qué un solo atípico arruina la escala de toda una fila y por qué se usan bloques.

Ejecutar con  uv run --with numpy python codigo/05_cuantizacion.py
"""
import numpy as np

rng = np.random.default_rng(0)


def cuantizar(x, bits):
    """absmax simétrico. El mayor valor absoluto cae en el mayor entero representable."""
    qmax = 2 ** (bits - 1) - 1
    s = np.abs(x).max() / qmax
    q = np.round(x / s)
    return q, s


def descuantizar(q, s):
    return q * s


def error_relativo(x, bits, bloque=None):
    if bloque is None:
        q, s = cuantizar(x, bits)
        xr = descuantizar(q, s)
    else:
        xr = np.empty_like(x)
        for i in range(0, x.size, bloque):
            q, s = cuantizar(x[i:i + bloque], bits)
            xr[i:i + bloque] = descuantizar(q, s)
    return np.linalg.norm(x - xr) / np.linalg.norm(x)


w = rng.normal(scale=0.02, size=4096)        # una fila de pesos típica
w_atipico = w.copy()
w_atipico[100] = 0.5                         # un valor 25 veces mayor que la desviación

print(f"{'caso':24} {'int8':>8} {'int4':>8} {'int4 bloques 64':>16}")
for nombre, x in (("gaussiana", w), ("con un atípico", w_atipico)):
    print(f"{nombre:24} {error_relativo(x, 8):8.4f} {error_relativo(x, 4):8.4f} {error_relativo(x, 4, 64):16.4f}")

print("\nbytes de 7e9 parámetros")
for bits in (16, 8, 4):
    print(f"  {bits:2d} bits  {7e9 * bits / 8 / 1e9:5.1f} GB")
print("sobrecoste de una escala fp16 por bloque de 64  ", 16 / 64, "bits por peso")
print("Un atípico estira la escala y aplasta al resto. Los bloques limitan el daño a 64 pesos.")
