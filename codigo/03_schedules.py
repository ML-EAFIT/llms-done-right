"""Clase 3. Programación del paso de aprendizaje.

Dos recetas reales dibujadas en texto. Warmup lineal y decaimiento coseno hasta el 10 por
ciento, como en GPT-3 (Brown et al. 2020) y Llama (Touvron et al. 2023). Y WSD, warmup,
estable y decaimiento, de MiniCPM (Hu et al. 2024) y Hägele et al. 2024, que permite
reutilizar la fase estable para varias duraciones de entrenamiento.

Ejecutar con  uv run --with numpy python codigo/03_schedules.py
"""
import numpy as np


def coseno(paso, total, pico, warmup, minimo=0.1):
    if paso < warmup:
        return pico * paso / warmup
    avance = (paso - warmup) / max(1, total - warmup)
    return pico * (minimo + (1 - minimo) * 0.5 * (1 + np.cos(np.pi * avance)))


def wsd(paso, total, pico, warmup, frac_decay=0.1, minimo=0.0):
    if paso < warmup:
        return pico * paso / warmup
    inicio_decay = int(total * (1 - frac_decay))
    if paso < inicio_decay:
        return pico
    avance = (paso - inicio_decay) / max(1, total - inicio_decay)
    return pico * (1 - avance) + minimo * avance


def dibujar(nombre, f, total=60, alto=8):
    valores = np.array([f(p, total, 1.0, 6) for p in range(total)])
    print(f"\n{nombre}")
    for fila in range(alto, 0, -1):
        umbral = fila / alto
        linea = "".join("#" if v >= umbral - 1e-9 else " " for v in valores)
        print(f"{umbral:4.2f} |{linea}")
    print("     +" + "-" * total)
    print("      warmup   " + " " * 20 + "pasos" + " " * 20 + "fin")


dibujar("Warmup lineal y coseno al 10 por ciento (GPT-3, Llama)", coseno)
dibujar("WSD. Warmup, estable, decaimiento del 10 por ciento final (MiniCPM, Hägele 2024)", wsd)

print("\nVentaja práctica de WSD. Desde un mismo checkpoint de la fase estable se puede")
print("decaer a 20k, 40k u 80k pasos y obtener tres modelos finales. Con coseno hay que")
print("reentrenar desde cero para cada duración, lo que encarece ajustar leyes de escala.")
