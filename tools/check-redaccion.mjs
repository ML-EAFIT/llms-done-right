// Busca en la prosa (no en código, URLs, atributos, expresiones ni TikZ) los signos que el curso no usa: "--", ";", ":" y "·".
// uso: node tools/check-redaccion.mjs                 revisa src/ (páginas, componentes, clases y datos) y slides/
//      node tools/check-redaccion.mjs ARCHIVO...      solo esos archivos
import fs from 'node:fs';
import path from 'node:path';

const MAL = /--|;|:|·/;
const blanco = (m) => m.replace(/[^\n]/g, ' ');

/** Quita las expresiones de Astro, también las anidadas, de dentro hacia fuera. */
function sinExpresiones(src) {
	let antes;
	do {
		antes = src;
		src = src.replace(/{[^{}]*}/g, blanco);
	} while (src !== antes);
	return src;
}

function prosaMarcado(src) {
	const sinCodigo = src
		.replace(/^---[\s\S]*?\n---/, blanco) // frontmatter de Astro
		.replace(/<pre[\s\S]*?<\/pre>/g, blanco)
		.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<head>[\s\S]*?<\/head>/g, blanco)
		.replace(/<code>[^<]*<\/code>/g, blanco);
	return sinExpresiones(sinCodigo)
		.replace(/<[^>]+>/g, blanco)
		.replace(/https?:\/\/\S+/g, blanco)
		.replace(/&[a-z#0-9]+;/g, ' ');
}

/** En los datos de TypeScript solo cuenta el texto entre comillas que no es una URL ni una ruta. */
function prosaDatos(src) {
	const lineas = src.split('\n').map((l) => {
		const textos = [...l.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1] ?? m[2]);
		return textos.filter((t) => t.includes(' ') && !/^https?:/.test(t)).join(' ');
	});
	return lineas.join('\n');
}

function prosaTex(src) {
	return src
		.replace(/\\begin\{(codigo|lstlisting|tikzpicture|axis)\}[\s\S]*?\\end\{\1\}/g, blanco)
		.replace(/%[^\n]*/g, '')
		.replace(
			/\\(usepackage|documentclass|lstset|definecolor|setbeamer\w*|tikz|draw|node|fill|path|foreach|coordinate)\b[^\n]*/g,
			blanco,
		)
		.replace(/\\texttt\{[^}]*\}/g, blanco)
		.replace(/\$[^$]*\$/g, blanco)
		.replace(/\\\[[\s\S]*?\\\]/g, blanco)
		.replace(/\[[^\]\n]*\]/g, blanco);
}

function archivos() {
	const fuera = [];
	const recorrer = (dir, re) => {
		if (!fs.existsSync(dir)) return;
		for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
			const p = path.join(dir, e.name);
			// El laboratorio (src/pages/lab) se escribió antes de estas reglas. Se revisa pasándolo a mano.
			if (e.isDirectory()) {
				if (p !== path.join('src', 'pages', 'lab')) recorrer(p, re);
			} else if (re.test(e.name)) fuera.push(p);
		}
	};
	recorrer('src/clases', /\.astro$/);
	recorrer('src/pages', /\.astro$/);
	recorrer('src/components', /\.astro$/);
	fuera.push('src/data/clases.ts', 'src/data/curso.ts');
	recorrer('slides', /^slides\.tex$/);
	return fuera;
}

const lista = process.argv.length > 2 ? process.argv.slice(2) : archivos();
let total = 0;
for (const f of lista) {
	const src = fs.readFileSync(f, 'utf8');
	const prosa = f.endsWith('.tex') ? prosaTex(src) : f.endsWith('.ts') ? prosaDatos(src) : prosaMarcado(src);
	prosa.split('\n').forEach((l, i) => {
		if (!MAL.test(l)) return;
		total++;
		console.log(`${f}:${i + 1}: ${l.trim().slice(0, 120)}`);
	});
}
console.log(total ? `${total} líneas por revisar` : 'sin hallazgos');
process.exit(total ? 1 : 0);
