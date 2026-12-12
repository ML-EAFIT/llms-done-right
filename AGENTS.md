# AGENTS.md

The «LLMs Done Right» seminar. A static Astro and TypeScript site built with pnpm and published to GitHub Pages with GitHub Actions. It has three parts. The home page with the lessons, each opening its PDF, the 3D city of 138 architectures, and the references page. The repository is in English and the site content is in Spanish.

## Where things are

| Path                               | What it is                                                                                      |
| ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| `src/data/lessons.ts`              | The lessons. Name, summary, slide color and number of slides (`null` while the PDF is not ready). |
| `src/data/course.ts`               | Author, year and description of the course.                                                     |
| `src/data/gallery.json`            | The 138 models of Sebastian Raschka's LLM Architecture Gallery.                                 |
| `src/assets/covers/0X.png`         | The first slide of each deck, used as its card image.                                           |
| `src/lessons/0X/References.astro`  | The `<li>` references of each lesson.                                                           |
| `public/clases/0X/slides.pdf`      | The PDF of each lesson, served as is. The folder name is part of the public URL.                |
| `slides/0X/`                       | Editable source of each deck (HTML and Python). Not part of the site. See `slides/README.md`.   |
| `src/pages/`                       | `index`, `ciudad`, `referencias` and `404`. File names are the public URLs, so they stay in Spanish. |
| `src/layouts/Layout.astro`         | The only layout. `section="city"` drops the `.page` wrapper.                                    |
| `src/components/`                  | `TopBar`, `Banner`, `Post` and `Footer`.                                                        |
| `src/lib/`                         | `url.ts` (links with the site base) and `color.ts` (white or black text on each lesson color).  |
| `src/scripts/`                     | `canvas.js` (`data-anim` canvas animations) and `hero.ts` (3D city in the home header).         |
| `src/city/`                        | The WebGL2 city. `engine.js` draws boxes and `gallery.js` builds the city page and the header.  |
| `src/styles/`                      | `course.css`, `topbar.css` and `city.css`.                                                      |
| `tests/`                           | Vitest. `content.test.ts` (nothing missing per lesson) and `color.test.ts` (contrast).          |
| `tools/check-prose.mjs`            | Checks the punctuation rules in the site prose.                                                 |

## Adding a lesson or its PDF

1. Data in `src/data/lessons.ts`, with its slide color in hex.
2. Cover in `src/assets/covers/0X.png`.
3. PDF in `public/clases/0X/slides.pdf` and its page count in `slides`.
4. References in `src/lessons/0X/References.astro`.
5. `pnpm test` checks that every file is there and that text is readable on the color.

## Rules that are easy to break

- **Prose.** The site prose and the README use no «--», «;», «:» or «·». Rephrase with full stops or commas. `pnpm prose` checks it.
- **Credits.** Sebastian Raschka every time data from his gallery is used. Every idea taken from a course, book or paper is cited in the footer of its slide and in the references of its lesson. A lesson lists only the references that appear in it.
- **No arrows** «←» or «→» in texts.
- **Internal links** with `url()` from `src/lib/url.ts`, never with a hand written `/` or `../`. On GitHub Pages the site lives in a subfolder.
- **Colors.** The site is black and neutral. The only color is each lesson's, passed as `--acc` and `--acc-on` by `accentStyle()` in `src/lib/color.ts`. No Tailwind. The CSS and the city skip Prettier to keep their compact form.

## Verify

`pnpm check`, `pnpm lint`, `pnpm test`, `pnpm prose` and `pnpm build` must pass before publishing. The deploy workflow runs all five. For visual changes, look at the page with `pnpm dev` on desktop and mobile.
