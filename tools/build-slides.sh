#!/bin/bash
# Compila las diapositivas Beamer de cada clase con lualatex y copia el PDF a public/clases/0X/slides.pdf.
# uso: bash tools/build-slides.sh [01 02 ...]   sin argumentos compila las seis.
set -e
D="$(cd "$(dirname "$0")/.." && pwd)"
clases="${@:-01 02 03 04 05 06}"
for c in $clases; do
  src="$D/slides/$c/slides.tex"
  [ -f "$src" ] || { echo "falta $src"; continue; }
  echo "== clase $c"
  (cd "$D/slides/$c" && lualatex -interaction=nonstopmode -halt-on-error slides.tex > build.log 2>&1 && lualatex -interaction=nonstopmode -halt-on-error slides.tex > build.log 2>&1) \
    || { grep -n "^!" -A4 "$D/slides/$c/build.log" | head -20; exit 1; }
  n=$(grep -o "Output written on slides.pdf ([0-9]* pages" "$D/slides/$c/build.log" | grep -o "[0-9]* pages")
  ov=$(grep -c Overfull "$D/slides/$c/build.log" || true)
  mkdir -p "$D/public/clases/$c"
  cp "$D/slides/$c/slides.pdf" "$D/public/clases/$c/slides.pdf"
  echo "   $n, $ov overfull"
done
