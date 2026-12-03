# Crea tu propio Transformer

Laboratorio interactivo para construir una arquitectura Transformer pieza a pieza, ver su tamaño y capacidades en 3D y explorar 138 arquitecturas reales. HTML, CSS y JavaScript puros: sin librerías, sin compilación, sin servidor.

## Abrirlo

Abre `index.html` en un navegador con WebGL2 (Firefox o Chrome recientes). También funciona servido en local:

```
python3 tools/serve.py 8765   # http://127.0.0.1:8765
```

## Presentación

Abre `presentacion.html` para ver las diapositivas (flechas para avanzar, `F` para pantalla completa). Incluyen la aplicación en vivo.

## Qué incluye

- **Constructor** (`#/crear`): vocabulario, contexto, `d_model`, posición (absoluta, sinusoidal, RoPE, NoPE), attention (MHA, GQA, MLA), patrón (global, ventana, dispersa, híbrido lineal o Mamba), normalización, feed-forward (GELU, SwiGLU, MoE), capas, bucles y precisión. Calcula parámetros, memoria, KV cache, cómputo, hardware donde cabe y coste de entrenamiento, y lo dibuja en 3D. «Seguir un token» recorre el modelo paso a paso. El diseño se comparte por enlace.
- **Galería 3D** (`#/galeria`): las 138 fichas de la [LLM Architecture Gallery](https://sebastianraschka.com/llm-architecture-gallery/) de Sebastian Raschka como torres (altura = capas, grosor = parámetros, color = tipo de capa). Tres disposiciones, búsqueda, filtros y «Remezclar en el constructor».
- **Aprende** (`#/aprende`): 13 conceptos con animación y un glosario de técnicas.

## Qué es exacto y qué es estimación

- El recuento de parámetros y la KV cache usan las fórmulas reales. `node tools/test-model.js` los comprueba contra GPT-2 small (124 439 808), GPT-2 XL, Llama 3 8B (8 030 261 248) y Qwen3 0.6B.
- MLA, las capas lineales/Mamba y la sparse attention usan aproximaciones de tamaño.
- Capacidades, velocidad por dispositivo y coste de entrenamiento son heurísticas educativas, no benchmarks.
- «Remezclar» reconstruye un modelo de la galería de forma aproximada: la galería no publica todas las dimensiones, así que se ajusta `d_model` para igualar el tamaño real.
- En la galería, el orden de las capas dentro de cada torre es esquemático: se reparten de forma uniforme según la mezcla publicada.

## Estructura

```
index.html        css/style.css
js/data.js        datos de la galería (generado por tools/build-data.js)
js/engine.js      motor WebGL2: cajas instanciadas, cámara orbital, selección
js/model.js       cálculo del Transformer
js/concepts.js    explicaciones y animaciones 2D
js/builder.js     constructor
js/gallery.js     galería 3D
js/app.js         enrutado y ventana de conceptos
tools/            servidor local, pruebas del modelo y capturas de pantalla
```

## Créditos

Inspirado en [bbycroft.net/llm](https://bbycroft.net/llm) de Brendan Bycroft. Los datos de los modelos proceden de la LLM Architecture Gallery de Sebastian Raschka; las notas «Detalle clave» son un resumen en inglés de sus fichas.
