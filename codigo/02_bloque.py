"""Clase 2. El bloque moderno. RMSNorm, SwiGLU, enrutador MoE y recuento de parámetros.

RMSNorm (Zhang y Sennrich 2019) quita la media y el sesgo de LayerNorm. SwiGLU
(Shazeer 2020) multiplica dos proyecciones antes de bajar de dimensión. Un enrutador
MoE (Shazeer et al. 2017, Fedus et al. 2022) elige top-k expertos por token. Al final se
cuentan los parámetros de Llama 3 8B con la misma fórmula del laboratorio.

Ejecutar con  uv run --with numpy python codigo/02_bloque.py
"""
import numpy as np

rng = np.random.default_rng(0)


def rmsnorm(x, g, eps=1e-6):
    return x / np.sqrt((x * x).mean(-1, keepdims=True) + eps) * g


def silu(x):
    return x / (1 + np.exp(-x))


def swiglu(x, W_gate, W_up, W_down):
    return (silu(x @ W_gate) * (x @ W_up)) @ W_down


def enrutador_topk(x, W_r, k):
    """Devuelve, por token, los índices de los k expertos elegidos y sus pesos."""
    logits = x @ W_r                                   # (T, expertos)
    idx = np.argsort(-logits, axis=-1)[:, :k]
    p = np.take_along_axis(logits, idx, -1)
    p = np.exp(p - p.max(-1, keepdims=True))
    p /= p.sum(-1, keepdims=True)
    return idx, p


# 1. Bloque pre-norm con SwiGLU sobre un lote de 4 tokens de dimensión 16
T, d, H = 4, 16, 43                                    # H ~ 8/3 d, como Llama
x = rng.normal(size=(T, d)) * 3
g = np.ones(d)
W_gate, W_up = rng.normal(size=(d, H)) / 4, rng.normal(size=(d, H)) / 4
W_down = rng.normal(size=(H, d)) / 6
y = x + swiglu(rmsnorm(x, g), W_gate, W_up, W_down)    # residual + ffn(norm(x))
print(f"entrada con desviación {x.std():.2f}, tras RMSNorm {rmsnorm(x, g).std():.2f}, salida del bloque {y.std():.2f}")

# 2. Enrutador. 8 expertos, top-2
E, k = 8, 2
W_r = rng.normal(size=(d, E)) / 4
idx, p = enrutador_topk(x, W_r, k)
print("\nexpertos por token", idx.tolist())
print("carga por experto  ", np.bincount(idx.ravel(), minlength=E).tolist(), "(el balanceo de carga es el problema abierto)")


# 3. Parámetros de Llama 3 8B con la fórmula del laboratorio (lab/js/model.js)
def parametros(V, d, L, h, h_kv, H, tie):
    dk = d // h
    attn = d * h * dk + 2 * d * h_kv * dk + h * dk * d
    ffn = 3 * d * H
    norm = 2 * d * L + d
    return V * d + L * (attn + ffn) + norm + (0 if tie else V * d)


n = parametros(V=128_256, d=4096, L=32, h=32, h_kv=8, H=14_336, tie=False)
print(f"\nLlama 3 8B  {n:,} parámetros con la fórmula  (8 030 261 248 oficiales)")
kv = 2 * 8 * 128 * 2 * 32
print(f"KV cache por token  {kv:,} bytes en bf16, {kv / 1024:.0f} KiB")
