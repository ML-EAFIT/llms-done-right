import { initHero } from '@/city/gallery.js';
import { url } from '@/lib/url';

const cv = document.getElementById('city') as HTMLCanvasElement;
const fallback = () => (cv.dataset.anim = 'mask');
try {
	initHero(cv, fallback);
} catch {
	fallback();
}
addEventListener('hashchange', () => {
	if (location.hash.startsWith('#/galeria')) location.href = url('ciudad/') + location.hash;
});
