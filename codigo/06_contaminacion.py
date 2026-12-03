"""Clase 6. Detectar contaminación por solapamiento de n-gramas.

Si una pregunta del benchmark aparece en los datos de entrenamiento, la nota no mide
generalización. Dodge et al. 2021 documentan ejemplos de benchmarks dentro de C4, y el
reporte de GPT-3 (Brown et al. 2020) usa solapamiento de 13-gramas para marcar ejemplos
sucios. Aquí se implementa esa comprobación en pocas líneas.

Ejecutar con  uv run --with numpy python codigo/06_contaminacion.py
"""
import re


def ngramas(texto, n):
    palabras = re.findall(r"\w+", texto.lower())
    return {tuple(palabras[i:i + n]) for i in range(len(palabras) - n + 1)}


def contaminado(pregunta, corpus_ngramas, n=8):
    """Marca la pregunta si comparte al menos un n-grama con el corpus."""
    return len(ngramas(pregunta, n) & corpus_ngramas) > 0


corpus = """
Janet's ducks lay 16 eggs per day. She eats three for breakfast every morning and bakes
muffins for her friends every day with four. She sells the remainder at the farmers'
market daily for $2 per fresh duck egg. How much in dollars does she make every day?
A foro de jardinería habla de cuántos huevos ponen los patos en primavera.
"""
corpus_8 = ngramas(corpus, 8)

preguntas = {
    "GSM8K literal": "Janet's ducks lay 16 eggs per day. She eats three for breakfast every morning",
    "parafraseada": "Janet has ducks that lay sixteen eggs daily and she eats 3 of them at breakfast",
    "nueva": "A train leaves the station at 40 km per hour and another at 60 km per hour",
}
for nombre, q in preguntas.items():
    print(f"{nombre:15s} contaminada {contaminado(q, corpus_8)}")

print("\nel solapamiento exacto atrapa copias literales y deja pasar paráfrasis.")
print("por eso GSM1k (Zhang et al. 2024) reescribe los problemas desde cero y vuelve a medir.")
