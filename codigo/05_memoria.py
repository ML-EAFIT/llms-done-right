"""Clase 5. Contabilidad de memoria y KV cache de un modelo de lenguaje.

Fórmulas de Kaplan et al. 2020 (FLOPs por token, 2N en inferencia y 6N en entrenamiento),
de Rajbhandari et al. 2020 (ZeRO, 16 bytes por parámetro con Adam en precisión mixta) y
la KV cache por token  2 * capas * cabezas_kv * d_cabeza * bytes, como en lab/js/model.js.
Las configuraciones son las publicadas en los informes técnicos de cada modelo y coinciden
con las fichas de la LLM Architecture Gallery de Sebastian Raschka.

Ejecutar con  uv run --with numpy python codigo/05_memoria.py
"""

GiB = 2 ** 30
KiB = 2 ** 10

MODELOS = {
    #  nombre            params      capas  kv_heads  d_cabeza  contexto
    "Llama 3 8B":       (8.03e9,       32,    8,        128,     8_192),
    "Qwen3 8B":         (8.2e9,        36,    8,        128,     32_768),
    "Gemma 3 27B":      (27e9,         62,    16,       128,     131_072),
    "GPT-OSS 20B":      (21e9,         24,    8,        64,      131_072),
}


def flops_por_token(n_params):
    return 2 * n_params, 6 * n_params                 # inferencia, entrenamiento


def bytes_pesos(n_params, bits):
    return n_params * bits / 8


def bytes_entrenamiento(n_params):
    # pesos fp16 2 + gradientes fp16 2 + copia fp32 4 + momento 4 + varianza 4 = 16
    return n_params * 16


def kv_por_token(capas, kv_heads, d_cabeza, bytes_por_valor=2):
    return 2 * capas * kv_heads * d_cabeza * bytes_por_valor


def techo_tokens_s(bytes_pesos_, ancho_banda_bytes_s):
    """A batch 1 cada token exige leer todos los pesos. El ancho de banda pone el techo."""
    return ancho_banda_bytes_s / bytes_pesos_


H100_BW = 3.35e12      # bytes por segundo, HBM3 de la H100 SXM según la hoja de NVIDIA
RTX4090_BW = 1.0e12    # aproximado, GDDR6X

print(f"{'modelo':14} {'inf FLOP/tok':>13} {'bf16':>8} {'int4':>8} {'entrenar':>9} {'KV/tok':>9} {'KV ctx':>9} {'tok/s H100':>11}")
for nombre, (n, L, kv, dh, ctx) in MODELOS.items():
    inf, _ = flops_por_token(n)
    w16, w4 = bytes_pesos(n, 16), bytes_pesos(n, 4)
    tr = bytes_entrenamiento(n)
    kvt = kv_por_token(L, kv, dh)
    print(f"{nombre:14} {inf:13.2e} {w16/GiB:7.1f}G {w4/GiB:7.1f}G {tr/GiB:8.0f}G "
          f"{kvt/KiB:7.0f}Ki {kvt*ctx/GiB:8.1f}G {techo_tokens_s(w16, H100_BW):11.0f}")

# Gemma 3 27B alterna 5 capas locales con ventana de 1024 por cada capa global (informe técnico de Gemma 3).
L, kv, dh, ctx, ventana = 62, 16, 128, 131_072, 1_024
globales, locales = 10, 52
por_capa = kv_por_token(1, kv, dh)
kv_global_todo = kv_por_token(L, kv, dh) * ctx
kv_con_ventana = por_capa * (globales * ctx + locales * ventana)
print(f"\nGemma 3 27B a {ctx} tokens. Todo global {kv_global_todo/GiB:.1f} GiB. Con ventana 5 a 1 {kv_con_ventana/GiB:.1f} GiB.")

print("\nUn mismo token cuesta 2N FLOPs en inferencia y 6N en entrenamiento.")
print("Con Adam y precisión mixta entrenar pide 16 bytes por parámetro antes de las activaciones.")
print("La KV cache con el contexto lleno puede pesar más que los propios pesos. Por eso existen GQA, MLA y la ventana deslizante.")
