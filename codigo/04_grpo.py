"""Clase 4. La ventaja de GRPO (Shao et al. 2024, DeepSeekMath) calculada por grupo.

Para cada pregunta se muestrean G respuestas, se puntúan con un verificador (1 si la
respuesta final es correcta, 0 si no) y la ventaja de cada respuesta es la recompensa
normalizada dentro del grupo. No hay crítico. También se ve el sesgo que señala
Liu et al. 2025 (Dr. GRPO). Dividir por la desviación típica da más peso a las preguntas
muy fáciles o muy difíciles.

Ejecutar con  uv run --with numpy python codigo/04_grpo.py
"""
import numpy as np

rng = np.random.default_rng(0)
G = 8


def ventaja_grpo(recompensas, normalizar_std=True):
    r = np.asarray(recompensas, dtype=float)
    a = r - r.mean()
    if normalizar_std:
        a = a / (r.std() + 1e-6)
    return a


# Tres preguntas con distinta dificultad. p es la tasa de acierto del modelo actual.
for nombre, p in (("fácil", 0.875), ("media", 0.5), ("difícil", 0.125)):
    r = (rng.random(G) < p).astype(float)
    if r.sum() == 0 or r.sum() == G:          # fuerza al menos un acierto y un fallo
        r[0], r[1] = 1.0, 0.0
    a_std = ventaja_grpo(r, True)
    a_sin = ventaja_grpo(r, False)
    print(f"{nombre:8s} aciertos {int(r.sum())}/{G}  "
          f"ventaja del acierto con std {a_std[r == 1][0]:+.2f}  sin std {a_sin[r == 1][0]:+.2f}")

print("\nsin normalizar, un acierto en la pregunta difícil vale más que uno en la fácil.")
print("con std, la fácil y la difícil reciben la misma magnitud. Ese es el sesgo de Dr. GRPO.")

# Si todas las respuestas del grupo son iguales, la ventaja es cero y no hay señal.
print("\ngrupo todo correcto  ventajas", ventaja_grpo([1] * G))
