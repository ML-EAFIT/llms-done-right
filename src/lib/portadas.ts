// Portada de cada clase, la primera diapositiva de su deck en src/assets/portadas/0X.png.
// Toda clase necesita la suya. Si falta, el build falla con un mensaje claro.
import type { ImageMetadata } from 'astro';

const archivos = import.meta.glob<{ default: ImageMetadata }>('/src/assets/portadas/*.png', { eager: true });

export function portada(num: string): ImageMetadata {
	const img = archivos[`/src/assets/portadas/${num}.png`]?.default;
	if (!img) throw new Error(`Falta la portada de la clase ${num} en src/assets/portadas/${num}.png`);
	return img;
}
