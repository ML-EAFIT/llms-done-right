"""Clase 3. El objetivo de entrenamiento. Cross-entropy, perplejidad y bits por token.

Un modelo de lenguaje se entrena minimizando la entropía cruzada entre su distribución
sobre el siguiente token y el token real (Shannon 1948, Radford et al. 2019 para GPT-2).
La perplejidad es exp de esa pérdida y se lee como "entre cuántos tokens duda el modelo".

Ejecutar con  uv run --with numpy python codigo/03_perdida.py
"""
import numpy as np

rng = np.random.default_rng(0)


def log_softmax(logits):
    """Estable numéricamente. Resta el máximo antes de exponenciar."""
    z = logits - logits.max(axis=-1, keepdims=True)
    return z - np.log(np.exp(z).sum(axis=-1, keepdims=True))


def cross_entropy(logits, objetivos):
    """Pérdida media en nats por token. logits (T, V), objetivos (T,) con índices."""
    lp = log_softmax(logits)
    return -lp[np.arange(len(objetivos)), objetivos].mean()


def perplejidad(perdida_nats):
    return float(np.exp(perdida_nats))


def bits_por_token(perdida_nats):
    return float(perdida_nats / np.log(2))


V, T = 50_257, 8          # vocabulario de GPT-2 y una secuencia corta
objetivos = rng.integers(0, V, size=T)

# 1. Un modelo que no sabe nada. Logits iguales para todo el vocabulario
uniforme = np.zeros((T, V))
L = cross_entropy(uniforme, objetivos)
print(f"modelo uniforme     pérdida {L:.3f} nats  perplejidad {perplejidad(L):,.0f}  (igual a |V|)")

# 2. Un modelo que pone 60 por ciento de la masa en el token correcto
logits = rng.normal(size=(T, V))
logits[np.arange(T), objetivos] += 12.0
L = cross_entropy(logits, objetivos)
print(f"modelo entrenado    pérdida {L:.3f} nats  perplejidad {perplejidad(L):.2f}  "
      f"bits por token {bits_por_token(L):.2f}")

# 3. Gradiente de la pérdida respecto a los logits. Es softmax menos one-hot
p = np.exp(log_softmax(logits))
onehot = np.zeros_like(p)
onehot[np.arange(T), objetivos] = 1
grad = (p - onehot) / T
print(f"gradiente en el logit correcto del primer token  {grad[0, objetivos[0]]:+.4f}  (negativo, lo empuja hacia arriba)")

# 4. Lo que significa una pérdida típica de preentrenamiento
for nats in (3.0, 2.5, 2.0):
    print(f"pérdida {nats:.1f} nats  equivale a perplejidad {perplejidad(nats):5.1f}  y {bits_por_token(nats):.2f} bits por token")
