// Los scripts de NumPy de codigo/. La web los lista y los sirve tal cual desde /codigo/ARCHIVO.py.
const fuentes = import.meta.glob<string>('/codigo/*.py', { eager: true, query: '?raw', import: 'default' });

export interface Script {
	archivo: string;
	/** Nombre sin extensión, para la ruta. */
	nombre: string;
	clase: string;
	/** Primera línea del docstring. */
	resumen: string;
	fuente: string;
}

export const SCRIPTS: Script[] = Object.entries(fuentes)
	.map(([ruta, fuente]) => {
		const archivo = ruta.split('/').pop()!;
		return {
			archivo,
			nombre: archivo.replace(/\.py$/, ''),
			clase: archivo.slice(0, 2),
			resumen: fuente.match(/"""\s*([^\n]+)/)?.[1].trim() ?? '',
			fuente,
		};
	})
	.filter((s) => /^\d\d_/.test(s.archivo))
	.sort((a, b) => a.archivo.localeCompare(b.archivo));
