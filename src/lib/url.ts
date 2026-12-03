// Enlaces internos que respetan la base del sitio (GitHub Pages lo sirve en una subcarpeta).
// url('clases/01/') da '/clases/01/' en local y '/llms-done-right/clases/01/' publicado.
const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export function url(ruta = ''): string {
	if (/^(https?:|mailto:|#)/.test(ruta)) return ruta;
	return BASE + ruta.replace(/^\//, '');
}

export function esExterno(href: string): boolean {
	return /^https?:/.test(href);
}
