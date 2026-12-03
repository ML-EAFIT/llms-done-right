"""Clase 6. Ajustar una ley de potencia y extrapolar desde modelos chicos.

Kaplan et al. 2020 y Hoffmann et al. 2022 (Chinchilla) muestran que la pérdida sigue
leyes de potencia en parámetros y tokens. Aquí se simula la pérdida con la forma
paramétrica de Chinchilla, L(N, D) = E + A / N^a + B / D^b, se ajusta con modelos pequeños
y se comprueba cuánto se equivoca la extrapolación al modelo grande. Los valores de
E, A, B, a y b son los que reporta Hoffmann et al. 2022 en su método 3 (E = 1,69,
A = 406,4, B = 410,7, a = 0,34, b = 0,28). El procedimiento sigue a CS336, lecture 9.

Ejecutar con  uv run --with numpy python codigo/06_ley_de_escala.py
"""
import numpy as np

rng = np.random.default_rng(0)
E, A, B, a, b = 1.69, 406.4, 410.7, 0.34, 0.28


def perdida(N, D):
    return E + A / N ** a + B / D ** b


# Escalera de modelos chicos entrenados con 20 tokens por parámetro (regla de Chinchilla)
N_chicos = np.array([1e7, 2e7, 5e7, 1e8, 2e8, 5e8])
D_chicos = 20 * N_chicos
L_chicos = perdida(N_chicos, D_chicos) * (1 + rng.normal(0, 0.005, len(N_chicos)))

# Ajuste en log log de L - E frente a N, con E fijo para mantenerlo sencillo
x = np.log(N_chicos)
y = np.log(L_chicos - E)
pend, inter = np.polyfit(x, y, 1)
print(f"exponente ajustado {-pend:.3f}  (con D = 20 N los dos términos se mezclan en uno solo)")

for N in (1e9, 7e9, 70e9):
    D = 20 * N
    pred = E + np.exp(inter) * N ** pend
    real = perdida(N, D)
    print(f"N = {N:9.0e}  predicha {pred:.3f}  real {real:.3f}  error {abs(pred - real) / real:.2%}")

# Qué pasa si se extrapola con un modelo mal entrenado (pocos tokens)
print("\nmismo modelo de 7B con distinto número de tokens")
for tpp in (2, 20, 200):
    print(f"  {tpp:3d} tokens por parámetro  pérdida {perdida(7e9, tpp * 7e9):.3f}")
print("Chinchilla 70B con 1,4 T tokens frente a Gopher 280B con 300 G tokens es exactamente esta tabla.")
