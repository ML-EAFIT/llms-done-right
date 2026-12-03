# AGENTS.md

Curso «LLMs Done Right». Seis clases sobre modelos de lenguaje para estudiantes que programan en Python. Web estática en Astro y TypeScript con pnpm, diapositivas en Beamer y scripts de NumPy. Se publica en GitHub Pages con GitHub Actions.

## Dónde está cada cosa

| Ruta | Qué es |
| --- | --- |
| `src/data/clases.ts` | Las seis clases. Nombre, mensaje, objetivos, láminas, scripts, modelos y lecturas. La portada, la navegación, cada clase, el código y la bibliografía salen de aquí. |
| `src/data/curso.ts` | Autor, enlaces, papers clave de la bibliografía, cursos citados (`FUENTES`) y lecturas de partida. |
| `src/data/galeria.json` | Las 138 fichas de la LLM Architecture Gallery de Sebastian Raschka. Lo genera `tools/build-data.mjs`. No se edita a mano. |
| `src/clases/0X/Contenido.astro` | El texto de la clase. Una `<section class="seccion">` por tema, con sus citas `[n]`. |
| `src/clases/0X/Referencias.astro` | Los `<li>` de las referencias de la clase. La bibliografía los reúne sola. |
| `src/pages/` | Las rutas. `index`, `clases/[num]`, `bibliografia`, `codigo/[nombre].py.ts` (sirve los `.py`), `lab/index`, `lab/presentacion` y `404`. |
| `src/layouts/` | `Curso.astro` para las páginas del curso y `Lab.astro` para el laboratorio. |
| `src/components/` | Piezas comunes. `TopBar`, `Banner`, `ClasesNav`, `Post`, `Widget`, `Modelos`, `Diapositivas`, `Enlace`, `Pie` y `Head`. Busca aquí antes de escribir marcado repetido. |
| `src/lib/` | Funciones sin DOM que los tests importan. `url.ts` (enlaces con la base del sitio), `galeria.ts` (fichas tipadas y formato de tamaños), `codigo.ts` (lista de scripts). |
| `src/scripts/` | Lógica de navegador por página. `curso.ts` (común), `portada.ts` (ciudad 3D de la cabecera), `bibliografia.ts` (filtro) y `anim.js` (animaciones de lienzo `data-anim`). |
| `src/lab/` | El laboratorio «Crea tu propio Transformer», en JavaScript con WebGL2. `index.js` lo arranca, `ciudad.js` carga solo la ciudad 3D. |
| `src/styles/` | `curso.css`, `topbar.css`, `lab.css` y `presentacion.css`. |
| `public/` | Se sirve tal cual. `clases/0X/slides.pdf`, `lab/presentacion.pdf` y el favicon. |
| `codigo/` | Los scripts de NumPy, uno por concepto, con el paper en el docstring. |
| `slides/0X/slides.tex`, `slides/tema/` | Fuente Beamer de cada clase y el tema del curso. |
| `tests/` | Vitest. `modelo.test.ts` (parámetros exactos) y `curso.test.ts` (integridad del contenido). |
| `tools/` | `build-slides.sh`, `build-data.mjs`, `check-redaccion.mjs` y `rest.txt` (datos de entrada de la galería). |

Cada página tiene un solo `<script>` que importa sus módulos y Astro los empaqueta. Los módulos de `src/lab/` no exportan nada. Publican su API en `window` (`TF`, `Engine`, `Concepts`, `Builder`, `Gallery`, `App`) y el orden de importación importa. Por eso hay un punto de entrada por uso, `index.js`, `ciudad.js` y `presentacion.js`.

## Agregar o cambiar una clase

1. Datos en `src/data/clases.ts`. Las láminas tienen que coincidir con el PDF.
2. Texto en `src/clases/0X/Contenido.astro` y referencias en `Referencias.astro`, numeradas seguidas desde 1.
3. Diapositivas en `slides/0X/slides.tex` y `pnpm slides 0X`, que deja el PDF en `public/clases/0X/`.
4. Scripts en `codigo/0X_nombre.py`, con docstring. La web los lista y los sirve solos.
5. `pnpm test` comprueba que existan los archivos, los scripts enlazados, las referencias citadas y las fichas de modelos.

## Reglas que es fácil romper

- **Redacción.** En la prosa de la web, las diapositivas y el README no van «--», «;», «:» ni «·». Se reformula con punto seguido o comas. `pnpm redaccion` lo revisa. Las diapositivas llevan muy poco texto.
- **Rigor.** Cada dato lleva su cita a un paper. Los cursos de los que se toma una idea se citan siempre (CME 295, CS336, CS312 Alchemy, LLM Math y Zero to Hero) y Sebastian Raschka cada vez que se usa un dato o diagrama de su galería.
- **Sin flechas** «←» ni «→» en los textos del curso.
- **Enlaces internos** con `url()` de `src/lib/url.ts`, nunca con `/` ni `../` a mano. En GitHub Pages el sitio vive en una subcarpeta.
- **Llaves en el texto de una clase.** En un `.astro` `{` y `}` abren una expresión. Dentro de un `<pre>` se escriben `{'{'}` y `{'}'}`, y `>` se escribe `&gt;`.
- **Fichas de modelos.** `<Modelos slugs={[...]} />` y `modelos` en `clases.ts` usan slugs de `galeria.json`. Un slug que no existe rompe el build.
- **Ids de referencias.** `Referencias.astro` recibe `prefijo`. La clase lo deja vacío para que funcionen los `#ref-n` y la bibliografía usa `c0X-` para no repetir ids.
- **Estilos.** No hay Tailwind. El diseño del curso vive en `curso.css` (papel, tinta, mono en etiquetas, serif en títulos, azul marino de acento). Los CSS y el laboratorio no pasan por Prettier para no perder su forma compacta.

## Verificar

Antes de publicar deben pasar `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm redaccion` y `pnpm build`. El flujo de despliegue corre los cinco. Para cambios visuales se mira la página con `pnpm dev`, en escritorio y en móvil.
