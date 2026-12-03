"""Clase 1. De la recurrencia a la atención.

1. Una RNN de Elman (1990) y por qué su gradiente se desvanece (Bengio et al. 1994).
2. La atención de Bahdanau, Cho y Bengio (2015) como promedio ponderado por contenido.

Ejecutar con  python codigo/01_rnn_atencion.py
"""
import numpy as np

rng = np.random.default_rng(0)


def rnn(xs, Wh, Wx, b):
    h = np.zeros(Wh.shape[0])
    hs = []
    for x in xs:
        h = np.tanh(Wh @ h + Wx @ x + b)
        hs.append(h)
    return hs


# 1. Gradiente que se desvanece. Producto de k jacobianas
d = 8
for escala in (0.5, 1.5):
    Wh = rng.normal(size=(d, d)) * escala / np.sqrt(d)
    Wx = rng.normal(size=(d, 3)) / np.sqrt(3)
    xs = rng.normal(size=(30, 3))
    hs = rnn(xs, Wh, Wx, np.zeros(d))
    # dh_t/dh_{t-1} = diag(1 - h_t^2) Wh
    J = np.eye(d)
    normas = []
    for h in reversed(hs):
        J = J @ (np.diag(1 - h ** 2) @ Wh)
        normas.append(np.linalg.norm(J))
    print(f"escala {escala}  norma del gradiente tras 1, 10 y 30 pasos  "
          f"{normas[0]:.2e}  {normas[9]:.2e}  {normas[29]:.2e}")


# 2. Atención. Una consulta mira a todos los estados del encoder
def atencion(q, H):
    e = H @ q                      # puntuaciones por contenido
    a = np.exp(e - e.max())
    a /= a.sum()                   # softmax
    return a @ H, a                # contexto y pesos


H = np.array([[1.0, 0.0], [0.0, 1.0], [0.9, 0.1]])   # tres estados del encoder
q = np.array([1.0, 0.0])                             # consulta parecida al primero
contexto, pesos = atencion(q, H)
print("\npesos de atención", np.round(pesos, 2))
print("contexto         ", np.round(contexto, 2))
print("la relevancia la decide el contenido, no la posición")
