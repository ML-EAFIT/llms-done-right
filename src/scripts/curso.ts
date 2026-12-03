// Comportamiento común a todas las páginas del curso. Las fichas de modelos, el visor de diapositivas
// y la clase actual ya llegan resueltos en el HTML. Aquí solo queda lo que depende del navegador.
import './anim.js';

/** Menos texto a la vista. Cada sección muestra su primer párrafo y el resto se abre con un botón. */
function plegar(): void {
	document.querySelectorAll<HTMLElement>('.seccion').forEach((s) => {
		const ps = [...s.children].filter((e) => e.tagName === 'P' && !e.classList.contains('cita'));
		if (ps.length < 2) return;
		ps.slice(1).forEach((p) => p.classList.add('plegado'));
		const b = document.createElement('button');
		b.type = 'button';
		b.className = 'mas';
		b.textContent = 'leer más';
		b.addEventListener('click', () => {
			const abierta = s.classList.toggle('abierta');
			b.textContent = abierta ? 'leer menos' : 'leer más';
		});
		ps[0].after(b);
	});
}

/** Aparición suave al hacer scroll. */
function revelar(): void {
	const els = document.querySelectorAll('.post, .widget, .clase, .seccion');
	els.forEach((e) => e.classList.add('rv'));
	const io = new IntersectionObserver(
		(entradas) =>
			entradas.forEach((x) => {
				if (!x.isIntersecting) return;
				x.target.classList.add('on');
				io.unobserve(x.target);
			}),
		{ rootMargin: '0px 0px -8% 0px' },
	);
	els.forEach((e) => io.observe(e));
}

plegar();
revelar();
