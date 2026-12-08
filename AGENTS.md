# AGENTS.md

Seminario «LLMs Done Right». Web estática en Astro y TypeScript con pnpm. Se publica en GitHub Pages con GitHub Actions. Tiene tres partes. La portada con las clases, que abren su PDF, la ciudad 3D de 138 arquitecturas y la página de referencias.

## Dónde está cada cosa

| Ruta | Qué es |
| --- | --- |
| `src/data/clases.ts` | Las clases. Nombre, resumen, color de sus diapositivas y número de láminas (`null` si el PDF está en preparación). |
| `src/data/curso.ts` | Autor, descripción y los cursos de referencia (`FUENTES`). |
| `src/data/galeria.json` | Las 138 fichas de la LLM Architecture Gallery de Sebastian Raschka. Lo genera `tools/build-data.mjs`. No se edita a mano. |
| `src/assets/portadas/0X.png` | La primera diapositiva de cada deck. Es la imagen de su tarjeta. |
| `src/clases/0X/Referencias.astro` | Los `<li>` de las referencias de cada clase. |
| `public/clases/0X/slides.pdf` | El PDF de cada clase. Se sirve tal cual. |
| `src/pages/` | `index` (portada), `ciudad` (ciudad 3D), `referencias` y `404`. |
| `src/layouts/` | `Curso.astro` para la portada, las referencias y el 404, y `Ciudad.astro` para la ciudad. |
| `src/components/` | `TopBar`, `Banner`, `Post`, `Enlace`, `Pie` y `Head`. |
| `src/lib/` | `url.ts` (enlaces con la base del sitio), `color.ts` (texto blanco o negro sobre el color de cada clase) y `portadas.ts`. |
| `src/scripts/` | `curso.ts` (común), `portada.ts` (ciudad 3D de la cabecera) y `anim.js` (animaciones de lienzo `data-anim`). |
| `src/lab/` | La ciudad 3D en JavaScript con WebGL2. `ciudad.js` la carga e `index.js` la monta en su página. |
| `src/styles/` | `curso.css`, `topbar.css` y `ciudad.css`. |
| `tests/` | Vitest. `curso.test.ts` (que no falte nada de cada clase) y `color.test.ts` (contraste del color de cada clase). |
| `tools/` | `build-data.mjs`, `check-redaccion.mjs` y `rest.txt` (datos de entrada de la galería). |

Los módulos de `src/lab/` no exportan nada. Publican su API en `window` (`GALLERY`, `TF`, `Scene3D`, `Gallery`) y el orden de importación importa. Por eso todo entra por `ciudad.js`.

## Agregar una clase o su PDF

1. Datos en `src/data/clases.ts`, con el color de sus diapositivas en hex.
2. Portada en `src/assets/portadas/0X.png`.
3. PDF en `public/clases/0X/slides.pdf` y su número de láminas en `laminas`.
4. Referencias en `src/clases/0X/Referencias.astro`.
5. `pnpm test` comprueba que estén todos los archivos y que el texto se lea sobre el color.

## Reglas que es fácil romper

- **Redacción.** En la prosa de la web y el README no van «--», «;», «:» ni «·». Se reformula con punto seguido o comas. `pnpm redaccion` lo revisa.
- **Créditos.** Sebastian Raschka cada vez que se usa un dato de su galería. Los cursos de los que se toma una idea van en `FUENTES`.
- **Sin flechas** «←» ni «→» en los textos.
- **Enlaces internos** con `url()` de `src/lib/url.ts`, nunca con `/` ni `../` a mano. En GitHub Pages el sitio vive en una subcarpeta.
- **Colores.** La web es negra y neutra. El único color es el de cada clase, que llega como `--acc` y `--acc-on` con `estiloClase()` de `src/lib/color.ts`. No hay Tailwind. Los CSS y la ciudad no pasan por Prettier para no perder su forma compacta.

## Verificar

Antes de publicar deben pasar `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm redaccion` y `pnpm build`. El flujo de despliegue corre los cinco. Para cambios visuales se mira la página con `pnpm dev`, en escritorio y en móvil.
