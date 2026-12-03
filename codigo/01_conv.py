"""Clase 1. La convolución como sesgo inductivo (LeCun et al. 1998).

Compara cuántos parámetros necesita una capa densa y cuántos un kernel 5x5, y aplica
un kernel de Sobel a una imagen sintética para ver la equivarianza a traslación.

Ejecutar con  python codigo/01_conv.py
"""
import numpy as np


def conv2d(img, k):
    """Convolución válida, sin relleno, con bucles para que se vea cada paso."""
    H, W = img.shape
    kh, kw = k.shape
    out = np.zeros((H - kh + 1, W - kw + 1))
    for i in range(out.shape[0]):
        for j in range(out.shape[1]):
            out[i, j] = (img[i:i + kh, j:j + kw] * k).sum()
    return out


# 1. Parámetros. Entrada 32x32 como en LeNet-5
entrada = 32 * 32
densa = entrada * 1000 + 1000 + 1000 * 10 + 10  # 1000 ocultas, 10 salidas
mapa_conv = 5 * 5 + 1  # un mapa de características 5x5 con sesgo
print(f"densa con 1000 ocultas  {densa:>10,} parámetros")
print(f"un mapa 5x5             {mapa_conv:>10,} parámetros")
print(f"LeNet-5 completa        {60_000:>10,} aprox, según el paper")

# 2. Equivarianza. Un cuadrado blanco en dos posiciones distintas
sobel_x = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=float)

img = np.zeros((12, 12))
img[3:7, 3:7] = 1.0
img_desplazada = np.roll(img, shift=(4, 4), axis=(0, 1))

r1 = conv2d(img, sobel_x)
r2 = conv2d(img_desplazada, sobel_x)
print("\nrespuesta original      máximo en", np.unravel_index(np.abs(r1).argmax(), r1.shape))
print("respuesta desplazada    máximo en", np.unravel_index(np.abs(r2).argmax(), r2.shape))
print("mismo kernel, misma respuesta, otra posición. Eso es equivarianza a traslación.")
