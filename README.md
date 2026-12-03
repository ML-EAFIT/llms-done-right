<div align="center">

# LLMs Done Right

**Curso de seis clases sobre modelos de lenguaje**
<br />
Jerónimo Hoyos Botero

[![Astro][astro-badge]][astro-url]
[![TypeScript][typescript-badge]][typescript-url]
[![Beamer][beamer-badge]][beamer-url]
[![NumPy][numpy-badge]][numpy-url]
[![GitHub Pages][pages-badge]][pages-url]

<img width="760" src="./docs/capturas/01-inicio.png" alt="Laboratorio del curso" />

</div>

<br />

Cada dato viene de un paper y cada concepto se asocia a un modelo real que se puede correr en local. La web es estática y se genera con Astro, las diapositivas están en Beamer y el código son scripts de NumPy de pocas líneas.

## Clases

| # | Clase | Mensaje |
|---|---|---|
| 01 | Redes neuronales y su historia | Una red densa puede representar casi todo. Por eso hay que decirle dónde mirar |
| 02 | Arquitecturas | Cada pieza del Transformer moderno responde a un problema medido |
| 03 | Entrenamiento | Datos, optimizador y escala se deciden con leyes empíricas |
| 04 | Post-training y RL | De predecir el siguiente token a optimizar un objetivo |
| 05 | LLM systems | El cuello de botella es la memoria, no los FLOPs |
| 06 | Experimentación y evaluación | Entender es predecir el resultado antes de correrlo |

## Abrirlo en local

Hace falta Node 22 o más reciente y pnpm.

```
pnpm install
pnpm dev        # http://localhost:4321
```

`pnpm build && pnpm preview` sirve la versión compilada, la misma que se publica.

## Publicarlo

Cada push a `main` compila y publica la web en GitHub Pages con `.github/workflows/deploy.yml`. En el repositorio hay que elegir una vez GitHub Actions como fuente en Settings, Pages. El flujo pasa la dirección y la subcarpeta del sitio a Astro, así que los enlaces funcionan tanto en local como publicados.

## Estructura

```
src/
  pages/              rutas de la web. Portada, clases/[num], bibliografía, código, lab y 404
  layouts/            Curso.astro (páginas del curso) y Lab.astro (laboratorio)
  components/         barra superior, cabecera, tarjetas, fichas de modelos, visor de PDF
  clases/0X/          texto de cada clase (Contenido.astro) y sus referencias (Referencias.astro)
  data/               clases.ts, curso.ts y galeria.json. Todo el contenido estructurado
  lib/                funciones sin DOM. Enlaces, galería y lista de scripts
  scripts/            lógica de navegador de cada página y animaciones de lienzo
  lab/                laboratorio "Crea tu propio Transformer" (JavaScript, WebGL2)
  styles/             hojas de estilo del curso, del laboratorio y de la presentación
public/               archivos que se sirven tal cual. PDF de las clases y favicon
codigo/               scripts de NumPy. La web los sirve en /codigo/ARCHIVO.py
slides/               fuente Beamer de cada clase y el tema del curso
tests/                pruebas con Vitest
tools/                compilación de diapositivas, datos de la galería y revisión de redacción
docs/capturas/        capturas de pantalla
```

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Compila la web en `dist/` |
| `pnpm check` | Revisa tipos de Astro y TypeScript |
| `pnpm lint` | ESLint |
| `pnpm format` | Prettier |
| `pnpm test` | Vitest. Parámetros exactos de GPT-2 y Llama 3 e integridad de las clases |
| `pnpm redaccion` | Busca los signos que el curso no usa en la prosa |
| `pnpm slides` | Compila las seis clases en Beamer. `pnpm slides 03` compila solo una |
| `pnpm data FICHAS.txt` | Regenera `src/data/galeria.json` desde las fichas de la galería de Raschka |

## Compilar las diapositivas

Hace falta una distribución de LaTeX con `lualatex`, Beamer, TikZ, pgfplots, tcolorbox, listings y las fuentes Fira Sans y Fira Mono (MiKTeX las instala al vuelo). El PDF queda en `public/clases/0X/slides.pdf`.

## Ejecutar el código

Los scripts usan NumPy. Con `uv` no hace falta instalar nada más.

```
uv run --with numpy python codigo/01_perceptron.py
```

## Laboratorio

`/lab/` es la aplicación "Crea tu propio Transformer". Constructor de arquitecturas con cálculo exacto de parámetros y KV cache, galería 3D con las 138 fichas de la LLM Architecture Gallery de Sebastian Raschka y conceptos animados. `/lab/presentacion/` es su presentación de diez diapositivas.

## Fuentes

El temario se inspira en CME 295 (Afshine y Shervine Amidi, Stanford), CS336 (Hashimoto y Liang, Stanford), CS312 Deep Learning Alchemy (Hashimoto y Kotha, Stanford), LLM Math (avidlive.ai) y Neural Networks Zero to Hero (Andrej Karpathy). Los datos de modelos y los diagramas de arquitectura parten de la LLM Architecture Gallery de Sebastian Raschka. Las referencias concretas están al final de cada clase y al pie de cada lámina.

## Créditos

Jerónimo Hoyos Botero. El laboratorio está inspirado en bbycroft.net/llm de Brendan Bycroft.

[astro-badge]: https://img.shields.io/badge/Astro-BC52EE?style=for-the-badge&logo=astro&logoColor=white
[astro-url]: https://astro.build/
[typescript-badge]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[typescript-url]: https://www.typescriptlang.org/
[beamer-badge]: https://img.shields.io/badge/Beamer-008080?style=for-the-badge&logo=latex&logoColor=white
[beamer-url]: https://ctan.org/pkg/beamer
[numpy-badge]: https://img.shields.io/badge/NumPy-013243?style=for-the-badge&logo=numpy&logoColor=white
[numpy-url]: https://numpy.org/
[pages-badge]: https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white
[pages-url]: https://pages.github.com/
