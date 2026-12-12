# Slides

Editable source of the decks of «LLMs Done Right», by Jerónimo Hoyos Botero. Each slide is a 1600×900 HTML page, and the PNGs and the PDF are made from it. The slides are in Spanish. This folder is not part of the site.

## Layout

Both lessons follow the same layout. Only `slides/` and the build files are needed to make the deck. The other folders keep the history.

```
slides/
├── fonts/                 Anton-Regular.ttf, the title font
├── 01/                    Lesson 1, 66 pages
│   ├── build.py           Builds the deck into build/
│   ├── order.py           The order of the slides and the kicker of each section
│   ├── slides/            One HTML per slide. This is what you edit
│   │   └── portada.html   The cover, always the first page
│   ├── assets/            What the slides load
│   │   ├── katex/         Math
│   │   ├── neuron.js      Shared drawing code
│   │   └── img/           Photos and Cajal drawings
│   ├── drafts/            Slides left out of the deck
│   ├── generators/        The Python that first wrote some slides, with its data
│   │   ├── data/          Simulations (JSON and PKL)
│   │   └── session/       Generators of the slides redone later
│   ├── exports/           GIFs, 3D renders and old screenshots
│   └── build/             Output of build.py (ignored by git)
└── 02/                    Lesson 2, in progress
    ├── slides/            portada.html and temario.html
    ├── generators/        gen_verde.py and gen_temario_verde.py write them
    ├── exports/           PNG and PDF of the cover and PNG of the outline
    └── proposals/         Other covers that were tried
```

## Editing a slide

1. Open the file in `01/slides/` in the browser. It works on its own because the paths to `../assets/` are relative.
2. To add, remove or move a slide, edit the list in `order.py`. A file in `slides/` that is not listed there does not go into the deck.
3. To bring back a draft, move it from `drafts/` to `slides/` and add it to `order.py`.

The page number and the section kicker are written by `build.py`, so they do not need to be right in the source.

## Building lesson 1

You need Python with `playwright` and `pypdf`, plus Google Chrome and the Anton font installed.

```
cd slides/01
python build.py
```

It leaves in `01/build/` the numbered HTML of each page, a PNG per page in `png/` and the whole deck in `slides.pdf`.

The scripts in `generators/` are kept as a record. They carry paths from the machine where they were made (`/home/claude/...`) and read their data from the folder they run in, so they need changes before running again. They also need `numpy`, `matplotlib` and `Pillow`.

## Publishing a PDF on the site

1. Copy `01/build/slides.pdf` to `public/clases/01/slides.pdf`.
2. Put its page count in `src/data/lessons.ts`.
3. If the cover changed, copy `01/build/png/01_portada.png` to `src/assets/covers/01.png`.

## Style

- **Lesson 1** red #E63027, ink #1A1A1A and cream #F3EDE2.
- **Lesson 2** black #111111, green #B8F02E and greenish cream #E8F5D0.
- Anton for titles and DejaVu Sans for text. Math with KaTeX.
- Charts have no background of their own and sit on the slide background.

## Pending

- Check the formal statement of Telgarsky's theorem against the paper, especially Θ(k³), Θ(1) and Ω(2ᵏ).
- Confirm that the order in the 1986 photo is Rumelhart, Hinton and Williams.
- Lesson 2. Make the welcome slide and the rest of the slides in the black and green palette.
