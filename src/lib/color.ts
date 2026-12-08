// Colores por clase. Cada clase trae el color de sus diapositivas y la web lo usa como acento.
// El texto que va encima del acento se elige solo, blanco o negro, según cuál contrasta más.

const OSCURO = '#0a0a0a';
const CLARO = '#ffffff';

/** Luminancia relativa WCAG de un color #rrggbb. */
export function luminancia(hex: string): number {
	const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
	if (!m) throw new Error(`Color no válido: ${hex}`);
	const [r, g, b] = [0, 2, 4].map((i) => {
		const v = parseInt(m[1].slice(i, i + 2), 16) / 255;
		return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razón de contraste WCAG entre dos colores. */
export function contraste(a: string, b: string): number {
	const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
	return (x + 0.05) / (y + 0.05);
}

/** Texto blanco si se lee bien sobre el color, como en las diapositivas, y negro si no. */
export function textoSobre(hex: string): string {
	return contraste(hex, CLARO) >= 4 ? CLARO : OSCURO;
}

/** Variables CSS de una clase, para el atributo style. --acc es el color y --acc-on el texto encima. */
export function estiloClase(color: string): string {
	return `--acc:${color};--acc-on:${textoSobre(color)}`;
}
