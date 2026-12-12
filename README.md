<div align="center">

# LLMs Done Right

**A seminar on language models**
<br />
Jerónimo Hoyos Botero

</div>

<br />

The seminar website. It has three parts. The home page presents the seminar and has one card per lesson that opens its PDF. The 3D city shows 138 real LLM architectures. The references page gathers the papers and books used in each lesson. It is a static site built with Astro, and its content is in Spanish.

## Lessons

| # | Lesson | Slides |
|---|---|---|
| 01 | Redes neuronales y su historia | 66 slides |
| 02 | Arquitecturas | in preparation |

The editable source of each deck is in `slides/01` and `slides/02`. How to rebuild it is in `slides/README.md`.

## Run it locally

You need Node 22 or newer and pnpm.

```
pnpm install
pnpm dev        # http://localhost:4321
```

## Add a lesson or its PDF

1. Data in `src/data/lessons.ts`. Name, summary, slide color and number of slides, or `null` if the PDF is not ready.
2. Cover in `src/assets/covers/0X.png`, the first slide of the deck.
3. PDF in `public/clases/0X/slides.pdf`.
4. References in `src/lessons/0X/References.astro`, one `<li>` per reference.

`pnpm test` checks that nothing is missing.

## Checks

```
pnpm check      # types
pnpm lint       # ESLint
pnpm test       # content integrity and color contrast
pnpm prose      # punctuation the course does not use in its prose
pnpm build      # the site in dist/
```

Every push to `main` runs all five and publishes to GitHub Pages.

## Credits

The data of the 3D city comes from the [LLM Architecture Gallery](https://sebastianraschka.com/llm-architecture-gallery/) by Sebastian Raschka.
