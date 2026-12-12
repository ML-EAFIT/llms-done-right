const DARK = '#0a0a0a';
const LIGHT = '#ffffff';

export function luminance(hex: string): number {
	const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
	if (!m) throw new Error(`Invalid color: ${hex}`);
	const [r, g, b] = [0, 2, 4].map((i) => {
		const v = parseInt(m[1].slice(i, i + 2), 16) / 255;
		return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
	const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
	return (x + 0.05) / (y + 0.05);
}

export const textOn = (hex: string) => (contrast(hex, LIGHT) >= 4 ? LIGHT : DARK);

export const accentStyle = (color: string) => `--acc:${color};--acc-on:${textOn(color)}`;
