// La ciudad 3D de la cabecera de la portada es la misma del laboratorio.
// Un clic en una torre cambia el hash a #/galeria?m=... y aquí se abre su ficha en el laboratorio.
import '@/lab/ciudad.js';

const LAB = import.meta.env.BASE_URL.replace(/\/?$/, '/') + 'lab/';

export function montarCiudad(): void {
	const cv = document.getElementById('ciudad') as HTMLCanvasElement | null;
	if (!cv) return;
	// Sin WebGL2 la cabecera muestra la animación de máscara de las demás páginas.
	const planB = () => {
		cv.dataset.anim = 'mascara';
	};
	try {
		window.Gallery.initHero(cv, { bg: '#141416', fog: [60, 200], nombres: true, alFallar: planB });
		window.Gallery.showHero();
	} catch {
		planB();
	}
	addEventListener('hashchange', () => {
		if (location.hash.startsWith('#/galeria')) location.href = LAB + location.hash;
	});
}
