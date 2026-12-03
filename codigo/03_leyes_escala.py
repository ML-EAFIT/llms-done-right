"""Clase 3. Leyes de escala en treinta líneas.

1. La regla de cómputo C = 6 N D de Kaplan et al. 2020.
2. La ley conjunta de Chinchilla, L(N, D) = E + A / N^alpha + B / D^beta. Con las constantes
   publicadas por Hoffmann et al. 2022 (método 3) el óptimo sale en 50 a 100 tokens por
   parámetro. Con las constantes del reajuste de Besiroglu et al. 2024 sale en unos 20,
   coherente con los métodos 1 y 2 del paper original. Es un buen ejemplo de por qué hay
   que mirar los datos y no solo la conclusión.
3. Cómo se ajusta una ley de potencias con mínimos cuadrados en escala log-log.

Ejecutar con  uv run --with numpy python codigo/03_leyes_escala.py
"""
import numpy as np

CONSTANTES = {
    "Hoffmann 2022, método 3": (1.69, 406.4, 410.7, 0.34, 0.28),
    "Besiroglu 2024, reajuste": (1.8172, 482.01, 2085.43, 0.3478, 0.3658),
}


def perdida(N, D, c):
    E, A, B, alpha, beta = c
    return E + A / N ** alpha + B / D ** beta


def flops(N, D):
    return 6 * N * D


# 1. Gopher frente a Chinchilla con un presupuesto de cómputo parecido
c = CONSTANTES["Hoffmann 2022, método 3"]
for nombre, N, D in (("Gopher", 280e9, 300e9), ("Chinchilla", 70e9, 1.4e12)):
    print(f"{nombre:11s} N {N:9.2e}  D {D:9.2e}  C = 6ND {flops(N, D):9.2e} FLOPs  "
          f"L predicha {perdida(N, D, c):.3f}  tokens por parámetro {D / N:5.1f}")

# 2. Para un presupuesto C fijo, barrer N y buscar el mínimo de la pérdida
for nombre, c in CONSTANTES.items():
    print(f"\nÓptimo para C fijo con las constantes de {nombre}")
    for C in (1e21, 1e22, 1e23, 1e24):
        Ns = np.logspace(8, 13, 4000)
        Ds = C / (6 * Ns)
        L = perdida(Ns, Ds, c)
        i = L.argmin()
        print(f"  C {C:.0e}  N* {Ns[i]:.2e}  D* {Ds[i]:.2e}  D*/N* {Ds[i] / Ns[i]:5.1f}  L* {L[i]:.3f}")

# 3. Ajuste de una ley de potencias por mínimos cuadrados en log-log
rng = np.random.default_rng(0)
c = CONSTANTES["Hoffmann 2022, método 3"]
E, A, B, alpha, beta = c
N_obs = np.logspace(7, 10, 8)
D_fijo = 1e12
L_obs = perdida(N_obs, D_fijo, c) * np.exp(rng.normal(scale=0.01, size=N_obs.size))
x = np.log(N_obs)
# Si se ignora el término constante el exponente sale sesgado. Hay que restarlo antes del log
sesgado, _ = np.polyfit(x, np.log(L_obs), 1)
correcto, _ = np.polyfit(x, np.log(L_obs - E - B / D_fijo ** beta), 1)
print(f"\nAjuste log-log con D fijo. Exponente sin restar la constante {-sesgado:.3f}, "
      f"restándola {-correcto:.3f}  (el verdadero es {alpha})")

# 4. El sobreentrenamiento deliberado. Llama 3 8B con 15 T tokens
N, D = 8e9, 15e12
print(f"\nLlama 3 8B  tokens por parámetro {D / N:,.0f}. Muy por encima de 20. "
      f"Se paga más entrenamiento para que la inferencia sea barata.")
