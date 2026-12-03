"""Clase 1. El perceptrón de Rosenblatt (1958) en NumPy puro.

Entrena sobre AND (separable) y sobre XOR (no separable, Minsky y Papert 1969)
para ver con los propios ojos dónde falla una sola capa.

Ejecutar con  python codigo/01_perceptron.py
"""
import numpy as np


def perceptron(X, t, pasos=100, eta=0.1):
    w, b = np.zeros(X.shape[1]), 0.0
    for _ in range(pasos):
        for x, ti in zip(X, t):
            y = float(w @ x + b > 0)
            w += eta * (ti - y) * x
            b += eta * (ti - y)
    return w, b


def exactitud(X, t, w, b):
    return float(np.mean((X @ w + b > 0) == t))


X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
AND = np.array([0, 0, 0, 1], dtype=float)
XOR = np.array([0, 1, 1, 0], dtype=float)

w, b = perceptron(X, AND)
print("AND  exactitud", exactitud(X, AND, w, b), "pesos", w, "sesgo", b)

w, b = perceptron(X, XOR, pasos=1000)
print("XOR  exactitud", exactitud(X, XOR, w, b), "(nunca llega a 1.0)")

# Con una capa oculta de dos unidades XOR sí se puede. Lo verás en 01_micrograd.py
