// Página de la ciudad. Monta la galería y abre la ficha que pida el hash (#/galeria?m=slug).
import './ciudad.js';

function consulta() {
	const h = location.hash.replace(/^#\/?/, '');
	const i = h.indexOf('?');
	const q = {};
	if (i >= 0)
		for (const kv of h.slice(i + 1).split('&')) {
			const j = kv.indexOf('=');
			if (j > 0) q[kv.slice(0, j)] = decodeURIComponent(kv.slice(j + 1));
		}
	return q;
}

window.Gallery.init();
window.Gallery.show(consulta());
addEventListener('hashchange', () => window.Gallery.show(consulta()));
