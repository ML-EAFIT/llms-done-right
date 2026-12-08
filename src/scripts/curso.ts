// Comportamiento común a todas las páginas del curso. Las animaciones de lienzo y una aparición suave al hacer scroll.
import './anim.js';

/** Aparición suave al hacer scroll. */
function revelar(): void {
	const els = document.querySelectorAll('.post, .clase');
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

revelar();
