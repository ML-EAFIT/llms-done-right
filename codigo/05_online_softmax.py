"""Clase 5. Softmax en línea por bloques, el truco de FlashAttention.

Milakov y Gimelshein 2018 (online normalizer calculation for softmax) y Dao et al. 2022
(FlashAttention). La atención exacta se calcula leyendo K y V por bloques y corrigiendo el
máximo y la suma acumulados. Nunca se materializa la matriz de puntuaciones de n por n.

Ejecutar con  uv run --with numpy python codigo/05_online_softmax.py
"""
import numpy as np

rng = np.random.default_rng(0)


def atencion_exacta(q, K, V):
    s = K @ q / np.sqrt(K.shape[1])            # n puntuaciones
    p = np.exp(s - s.max())
    return (p @ V) / p.sum()


def atencion_por_bloques(q, K, V, bloque=16):
    """Misma salida sin tener nunca todas las puntuaciones en memoria."""
    m = -np.inf                                 # máximo visto hasta ahora
    l = 0.0                                     # suma de exponenciales con ese máximo
    acc = np.zeros(V.shape[1])                  # numerador acumulado
    for i in range(0, K.shape[0], bloque):
        s = K[i:i + bloque] @ q / np.sqrt(K.shape[1])
        m_nuevo = max(m, s.max())
        factor = np.exp(m - m_nuevo)            # corrige lo acumulado con el máximo anterior
        p = np.exp(s - m_nuevo)
        l = l * factor + p.sum()
        acc = acc * factor + p @ V[i:i + bloque]
        m = m_nuevo
    return acc / l


n, d = 256, 64
q = rng.normal(size=d)
K = rng.normal(size=(n, d))
V = rng.normal(size=(n, d))

exacta = atencion_exacta(q, K, V)
bloques = atencion_por_bloques(q, K, V, bloque=16)
print("diferencia máxima entre exacta y por bloques", np.abs(exacta - bloques).max())
print("memoria de puntuaciones exacta  ", n, "valores")
print("memoria de puntuaciones por bloques", 16, "valores")

# Lo que FlashAttention evita. Con n tokens la matriz de puntuaciones completa tiene n*n entradas.
for n_ctx in (1_024, 8_192, 131_072):
    print(f"n = {n_ctx:>7}  matriz QK^T en bf16 por cabeza  {n_ctx * n_ctx * 2 / 2**30:8.2f} GiB")
