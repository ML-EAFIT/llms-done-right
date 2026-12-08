<div align="center">

# LLMs Done Right

**Seminario sobre modelos de lenguaje**
<br />
Jerónimo Hoyos Botero

</div>

<br />

La web del seminario. Tiene tres partes. La portada explica el seminario y lleva una tarjeta por clase que abre su PDF. La ciudad 3D muestra 138 arquitecturas de LLM reales. La página de referencias reúne los papers de cada clase y los cursos en los que se apoya. Es una web estática hecha con Astro.

## Clases

| # | Clase | Diapositivas |
|---|---|---|
| 01 | Redes neuronales y su historia | 65 láminas |
| 02 | Arquitecturas | en preparación |

## Abrirlo en local

Hace falta Node 22 o más reciente y pnpm.

```
pnpm install
pnpm dev        # http://localhost:4321
```

## Agregar una clase o su PDF

1. Datos en `src/data/clases.ts`. Nombre, resumen, el color de sus diapositivas y el número de láminas, o `null` si el PDF aún no está.
2. Portada en `src/assets/portadas/0X.png`, la primera diapositiva del deck.
3. PDF en `public/clases/0X/slides.pdf`.
4. Referencias en `src/clases/0X/Referencias.astro`, un `<li>` por referencia.

`pnpm test` comprueba que no falte nada.

## Comprobaciones

```
pnpm check      # tipos
pnpm lint       # ESLint
pnpm test       # integridad del contenido y contraste de colores
pnpm redaccion  # signos que el curso no usa en la prosa
pnpm build      # la web en dist/
```

Cada push a `main` corre las cinco y publica en GitHub Pages.

## Créditos

Los datos de la ciudad 3D vienen de la [LLM Architecture Gallery](https://sebastianraschka.com/llm-architecture-gallery/) de Sebastian Raschka. El seminario se apoya en CME 295, CS336, CS312 Alchemy, LLM Math y Zero to Hero, citados en la página de referencias.
