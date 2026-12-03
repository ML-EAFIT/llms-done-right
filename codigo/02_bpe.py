"""Clase 2. Byte Pair Encoding en 40 líneas.

Sennrich, Haddow y Birch (2016) adaptan BPE a la segmentación de palabras. GPT-2
(Radford et al. 2019) lo aplica sobre bytes, de modo que ningún texto queda fuera del
vocabulario. Aquí se entrena un tokenizador diminuto y se ve cómo crece el vocabulario
con cada fusión.

Ejecutar con  uv run --with numpy python codigo/02_bpe.py
"""
from collections import Counter


def pares(palabras):
    """Cuenta cada par de símbolos adyacentes en el corpus."""
    c = Counter()
    for simbolos, n in palabras.items():
        for a, b in zip(simbolos, simbolos[1:]):
            c[(a, b)] += n
    return c


def fusionar(palabras, par):
    """Sustituye el par por un símbolo nuevo en todas las palabras."""
    a, b = par
    nuevo = {}
    for simbolos, n in palabras.items():
        s, i = [], 0
        while i < len(simbolos):
            if i < len(simbolos) - 1 and (simbolos[i], simbolos[i + 1]) == (a, b):
                s.append(a + b)
                i += 2
            else:
                s.append(simbolos[i])
                i += 1
        nuevo[tuple(s)] = n
    return nuevo


def entrenar_bpe(texto, fusiones):
    # Cada palabra se parte en bytes (como GPT-2) y termina en un marcador de fin
    palabras = Counter(tuple(p.encode("utf-8").decode("latin-1")) + ("</w>",) for p in texto.split())
    vocab = set(s for w in palabras for s in w)
    reglas = []
    for _ in range(fusiones):
        c = pares(palabras)
        if not c:
            break
        par = max(c, key=c.get)
        palabras = fusionar(palabras, par)
        reglas.append(par)
        vocab.add(par[0] + par[1])
    return reglas, vocab


texto = "el gato negro duerme el gato blanco duerme el perro negro corre"
for k in (0, 5, 10, 20):
    reglas, vocab = entrenar_bpe(texto, k)
    print(f"{k:2d} fusiones  vocabulario {len(vocab):2d}  últimas reglas {reglas[-3:]}")

print("\nGPT-2 usa 256 bytes + 50 000 fusiones + 1 token especial = 50 257 (Radford et al. 2019)")
