"""Clase 1. Backpropagation (Rumelhart, Hinton y Williams 1986) en 60 líneas.

Un motor de autograd escalar al estilo de micrograd (Andrej Karpathy, Zero to Hero,
video 1). Con él entrenamos una red de una capa oculta que resuelve XOR, lo que el
perceptrón de 01_perceptron.py no podía.

Ejecutar con  python codigo/01_micrograd.py
"""
import math
import random


class Valor:
    """Un número que recuerda cómo se calculó para poder derivar."""

    def __init__(self, d, hijos=(), op=""):
        self.d, self.grad = d, 0.0
        self._hijos, self._op = set(hijos), op
        self._atras = lambda: None

    def __add__(self, o):
        o = o if isinstance(o, Valor) else Valor(o)
        r = Valor(self.d + o.d, (self, o), "+")

        def _atras():
            self.grad += r.grad
            o.grad += r.grad
        r._atras = _atras
        return r

    def __mul__(self, o):
        o = o if isinstance(o, Valor) else Valor(o)
        r = Valor(self.d * o.d, (self, o), "*")

        def _atras():
            self.grad += o.d * r.grad
            o.grad += self.d * r.grad
        r._atras = _atras
        return r

    def tanh(self):
        t = math.tanh(self.d)
        r = Valor(t, (self,), "tanh")

        def _atras():
            self.grad += (1 - t * t) * r.grad
        r._atras = _atras
        return r

    def atras(self):
        """Orden topológico y regla de la cadena de atrás hacia adelante."""
        orden, vistos = [], set()

        def visitar(v):
            if v not in vistos:
                vistos.add(v)
                for h in v._hijos:
                    visitar(h)
                orden.append(v)
        visitar(self)
        self.grad = 1.0
        for v in reversed(orden):
            v._atras()

    __radd__ = __add__
    __rmul__ = __mul__

    def __neg__(self):
        return self * -1

    def __sub__(self, o):
        return self + (-o)


class Neurona:
    def __init__(self, n_in):
        self.w = [Valor(random.uniform(-1, 1)) for _ in range(n_in)]
        self.b = Valor(0.0)

    def __call__(self, x):
        return sum((wi * xi for wi, xi in zip(self.w, x)), self.b).tanh()

    def parametros(self):
        return self.w + [self.b]


class Capa:
    def __init__(self, n_in, n_out):
        self.neuronas = [Neurona(n_in) for _ in range(n_out)]

    def __call__(self, x):
        return [n(x) for n in self.neuronas]

    def parametros(self):
        return [p for n in self.neuronas for p in n.parametros()]


class MLP:
    def __init__(self, n_in, tamanos):
        dims = [n_in] + tamanos
        self.capas = [Capa(dims[i], dims[i + 1]) for i in range(len(tamanos))]

    def __call__(self, x):
        for c in self.capas:
            x = c(x)
        return x[0] if len(x) == 1 else x

    def parametros(self):
        return [p for c in self.capas for p in c.parametros()]


random.seed(0)
X = [[0, 0], [0, 1], [1, 0], [1, 1]]
XOR = [-1, 1, 1, -1]  # tanh devuelve valores en (-1, 1)
red = MLP(2, [2, 1])  # dos unidades ocultas bastan para XOR

for paso in range(300):
    salidas = [red(x) for x in X]
    perdida = sum(((s - t) * (s - t) for s, t in zip(salidas, XOR)), Valor(0.0))
    for p in red.parametros():
        p.grad = 0.0
    perdida.atras()
    for p in red.parametros():
        p.d -= 0.1 * p.grad
    if paso % 50 == 0:
        print(f"paso {paso:3d}  pérdida {perdida.d:.4f}")

print("predicciones", [round(red(x).d, 2) for x in X], "objetivo", XOR)
