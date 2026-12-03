"""Clase 4. La pérdida de DPO (Rafailov et al. 2023) sobre parejas de juguete.

DPO reescribe el objetivo de RLHF con penalización KL sin modelo de recompensa ni muestreo.
La recompensa implícita es  beta * (log pi(y|x) - log pi_ref(y|x))  y la pérdida es la de
Bradley y Terry sobre esa recompensa para la respuesta elegida frente a la rechazada.

Ejecutar con  uv run --with numpy python codigo/04_dpo.py
"""
import numpy as np


def sigmoide(z):
    return 1.0 / (1.0 + np.exp(-z))


def perdida_dpo(logp_w, logp_l, ref_w, ref_l, beta=0.1):
    """logp_* son log-probabilidades de la secuencia completa bajo la política.
    ref_* son las mismas bajo el modelo de referencia (congelado).
    _w es la respuesta elegida (winner), _l la rechazada (loser)."""
    margen = beta * ((logp_w - ref_w) - (logp_l - ref_l))
    return -np.log(sigmoide(margen)), margen


# Tres parejas. La política empieza igual a la referencia, así que el margen es 0.
ref_w = np.array([-20.0, -35.0, -12.0])
ref_l = np.array([-18.0, -30.0, -14.0])
logp_w, logp_l = ref_w.copy(), ref_l.copy()

for paso in range(6):
    perdida, margen = perdida_dpo(logp_w, logp_l, ref_w, ref_l)
    # Gradiente respecto a logp_w y logp_l. El peso es sigma(-margen),
    # grande cuando el modelo todavía se equivoca sobre la pareja.
    peso = sigmoide(-margen)
    print(f"paso {paso}  pérdida media {perdida.mean():.3f}  peso medio {peso.mean():.2f}  "
          f"margen {np.round(margen, 2)}")
    # Simulamos un paso de gradiente directo sobre las log-probabilidades
    logp_w += 5.0 * peso      # sube la elegida
    logp_l -= 5.0 * peso      # baja la rechazada

print("\nla pérdida baja, el peso se apaga en las parejas ya resueltas,")
print("y nunca se generó una muestra ni se entrenó un modelo de recompensa.")
