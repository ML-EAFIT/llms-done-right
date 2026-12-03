"""Clase 4. LoRA (Hu et al. 2022). Adaptar una matriz grande con dos matrices de rango bajo.

En vez de actualizar W (d x k) se congela y se aprende un delta  B @ A  con B (d x r) y
A (r x k), r mucho menor que d y k. B se inicializa a cero para que el modelo arranque
igual que el original. Aquí se cuentan parámetros y se comprueba el rango del delta.

Ejecutar con  uv run --with numpy python codigo/04_lora.py
"""
import numpy as np

rng = np.random.default_rng(0)

d, k = 4096, 4096          # una proyección de atención de un modelo de 7B
W = rng.normal(size=(d, k)) * 0.02

for r in (1, 8, 64):
    A = rng.normal(size=(r, k)) / np.sqrt(k)
    B = np.zeros((d, r))                       # arranque en cero
    delta = B @ A
    assert np.allclose(W + delta, W)           # al inicio la red no cambia
    n_full, n_lora = W.size, A.size + B.size
    print(f"rango {r:3d}  parámetros LoRA {n_lora:>9,}  frente a {n_full:,}  "
          f"({100 * n_lora / n_full:.2f} %)")

# Tras entrenar, B deja de ser cero y el delta tiene rango r
r = 8
A = rng.normal(size=(r, k))
B = rng.normal(size=(d, r))
print("\nrango numérico del delta B @ A", np.linalg.matrix_rank(B @ A))

# Pasada hacia adelante sin materializar el delta. Dos productos pequeños.
x = rng.normal(size=(k,))
y1 = W @ x + (B @ A) @ x
y2 = W @ x + B @ (A @ x)
assert np.allclose(y1, y2)
print("misma salida calculando B @ (A @ x). Se puede fusionar W + B @ A al desplegar.")
