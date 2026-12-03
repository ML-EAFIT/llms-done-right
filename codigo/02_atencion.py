"""Clase 2. Atención causal, multi-cabeza y el ahorro de GQA.

1. Atención escalada con máscara causal (Vaswani et al. 2017).
2. Por qué dividir por la raíz de d_k.
3. Multi-head (MHA), multi-query (Shazeer 2019) y grouped-query (Ainslie et al. 2023)
   comparten las mismas consultas pero distinto número de cabezas de K y V. Se mide
   cuántos bytes de KV cache cuesta cada token.

Ejecutar con  uv run --with numpy python codigo/02_atencion.py
"""
import numpy as np

rng = np.random.default_rng(0)


def softmax(z):
    z = z - z.max(-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(-1, keepdims=True)


def mascara_causal(T):
    return np.triu(np.full((T, T), -np.inf), k=1)


def atencion(Q, K, V):
    """Q, K, V de forma (cabezas, T, d_k). Devuelve (cabezas, T, d_k)."""
    T = Q.shape[1]
    s = Q @ K.transpose(0, 2, 1) / np.sqrt(Q.shape[-1]) + mascara_causal(T)
    return softmax(s) @ V


# 1 y 2. La escala
dk = 64
q, k = rng.normal(size=(100_000, dk)), rng.normal(size=(100_000, dk))
puntos = (q * k).sum(1)
print(f"desviación de q·k sin escalar {puntos.std():.2f}  escalada {(puntos / np.sqrt(dk)).std():.2f}")


# 3. MHA, GQA y MQA con las mismas consultas
def atencion_agrupada(X, Wq, Wk, Wv, h, h_kv):
    """h cabezas de consulta, h_kv cabezas de clave y valor. h debe ser múltiplo de h_kv."""
    T, d = X.shape
    dk = Wq.shape[1] // h
    Q = (X @ Wq).reshape(T, h, dk).transpose(1, 0, 2)
    K = (X @ Wk).reshape(T, h_kv, dk).transpose(1, 0, 2)
    V = (X @ Wv).reshape(T, h_kv, dk).transpose(1, 0, 2)
    rep = h // h_kv                                   # cada cabeza KV sirve a rep consultas
    K, V = np.repeat(K, rep, axis=0), np.repeat(V, rep, axis=0)
    return atencion(Q, K, V).transpose(1, 0, 2).reshape(T, h * dk)


T, d, h = 8, 128, 8
X = rng.normal(size=(T, d))
Wq = rng.normal(size=(d, d)) / np.sqrt(d)
print("\nvariante  cabezas KV  bytes de KV cache por token y capa (bf16)")
for nombre, h_kv in (("MHA", 8), ("GQA", 2), ("MQA", 1)):
    dk = d // h
    Wk = rng.normal(size=(d, h_kv * dk)) / np.sqrt(d)
    Wv = rng.normal(size=(d, h_kv * dk)) / np.sqrt(d)
    salida = atencion_agrupada(X, Wq, Wk, Wv, h, h_kv)
    bytes_kv = 2 * h_kv * dk * 2                     # K y V, en bf16
    print(f"{nombre:8s}  {h_kv:10d}  {bytes_kv:6d}   salida {salida.shape}")

print("\nLlama 3 8B usa 32 cabezas de consulta y 8 de KV. La cache baja 4 veces respecto a MHA (Grattafiori et al. 2024)")
