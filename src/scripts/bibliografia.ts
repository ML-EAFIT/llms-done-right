// Filtro por clase y búsqueda de texto en la bibliografía.
export function filtrarReferencias(): void {
	const secciones = [...document.querySelectorAll<HTMLElement>('#por-clase .seccion')];
	const botones = [...document.querySelectorAll<HTMLButtonElement>('.filtros button')];
	const busca = document.getElementById('busca') as HTMLInputElement;
	const cuenta = document.getElementById('cuenta') as HTMLElement;
	let filtro = '';

	function aplicar(): void {
		const texto = busca.value.toLowerCase().trim();
		let total = 0;
		for (const s of secciones) {
			const enFiltro = !filtro || s.id === `clase-${filtro}`;
			let visibles = 0;
			s.querySelectorAll('li').forEach((li) => {
				const ve = enFiltro && (!texto || li.textContent!.toLowerCase().includes(texto));
				li.style.display = ve ? '' : 'none';
				if (ve) visibles++;
			});
			s.style.display = visibles ? '' : 'none';
			total += visibles;
		}
		cuenta.textContent = `${total} referencias`;
	}

	botones.forEach((b) =>
		b.addEventListener('click', () => {
			filtro = b.dataset.f ?? '';
			botones.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
			aplicar();
		}),
	);
	busca.addEventListener('input', aplicar);
	aplicar();
}
