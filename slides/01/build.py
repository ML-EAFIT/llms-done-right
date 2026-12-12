"""Builds lesson 1.

Reads the slides listed in order.py, writes each numbered and with its kicker
to build/, takes one PNG per slide and merges every page into build/slides.pdf.

    python build.py
"""
import re
import shutil
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright
from pypdf import PdfWriter

from order import ORDER

HERE = Path(__file__).resolve().parent
SLIDES = HERE / 'slides'
OUT = HERE / 'build'

# build/ sits next to slides/, so the ../assets/ paths inside each slide still work.
shutil.rmtree(OUT, ignore_errors=True)
(OUT / 'png').mkdir(parents=True)

pages = [SLIDES / 'portada.html']
for i, (slug, section) in enumerate(ORDER):
    n = i + 2
    s = (SLIDES / f'{slug}.html').read_text(encoding='utf-8')
    num = f'{n:02d}' if slug.startswith('seccion') else str(n)
    s = re.sub(r'<div class="num">[^<]*</div>', f'<div class="num">{num}</div>', s)
    if section:
        s = re.sub(r'(<div class="kicker"[^>]*>)[^<]*(</div>)',
                   lambda m: m.group(1) + section + m.group(2), s, count=1)
    page = OUT / f'{n:02d}_{slug}.html'
    page.write_text(s, encoding='utf-8')
    pages.append(page)

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', args=['--allow-file-access-from-files'])
    pg = browser.new_page(viewport={'width': 1600, 'height': 900})
    writer = PdfWriter()
    for i, page in enumerate(pages):
        pg.goto(page.as_uri())
        pg.wait_for_timeout(450)
        pg.screenshot(path=OUT / 'png' / f'{i + 1:02d}_{page.stem.split("_", 1)[-1]}.png')
        pdf = Path(tmp) / f'{i}.pdf'
        pg.pdf(path=pdf, width='1600px', height='900px', print_background=True,
               margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'}, page_ranges='1')
        writer.append(pdf)
    browser.close()
    writer.write(OUT / 'slides.pdf')

print('ok', len(pages), 'pages in', OUT / 'slides.pdf')
