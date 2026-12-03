// Integridad del contenido. Lo que una persona puede romper al editar una clase a mano.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { CLASES } from '@/data/clases';
import { PAPERS_CLAVE } from '@/data/curso';
import { GALERIA, formatoParametros, modelo } from '@/lib/galeria';

const raiz = path.resolve(import.meta.dirname, '..');
const leer = (...p: string[]) => fs.readFileSync(path.join(raiz, ...p), 'utf8');

describe('clases', () => {
	it('son seis, en orden', () =>
		expect(CLASES.map((c) => c.num)).toEqual(['01', '02', '03', '04', '05', '06']));

	it.each(CLASES.map((c) => [c.num, c] as const))('la %s tiene texto, referencias y PDF', (num) => {
		for (const f of ['Contenido.astro', 'Referencias.astro'])
			expect(fs.existsSync(path.join(raiz, 'src/clases', num, f))).toBe(true);
		expect(fs.existsSync(path.join(raiz, 'public/clases', num, 'slides.pdf'))).toBe(true);
	});

	it.each(CLASES.map((c) => [c.num, c] as const))('la %s solo enlaza scripts que existen', (_, c) => {
		const enTexto = [...leer('src/clases', c.num, 'Contenido.astro').matchAll(/codigo\/([\w.]+\.py)/g)].map(
			(m) => m[1],
		);
		for (const s of [...c.scripts, ...enTexto])
			expect(fs.existsSync(path.join(raiz, 'codigo', s)), s).toBe(true);
	});

	it.each(CLASES.map((c) => [c.num, c] as const))('la %s solo cita referencias que existen', (num) => {
		const refs = leer('src/clases', num, 'Referencias.astro');
		const ids = [...refs.matchAll(/ref-(\d+)`/g)].map((m) => Number(m[1]));
		expect(ids, 'numeración seguida').toEqual(ids.map((_, i) => i + 1));
		const citas = [...leer('src/clases', num, 'Contenido.astro').matchAll(/href="#ref-(\d+)"/g)].map((m) =>
			Number(m[1]),
		);
		for (const n of citas) expect(ids).toContain(n);
	});

	it('cada modelo citado tiene ficha en la galería de Raschka', () => {
		for (const c of CLASES) for (const s of c.modelos) expect(() => modelo(s)).not.toThrow();
	});
});

describe('portada', () => {
	it('los papers clave apuntan a una clase', () => {
		for (const p of PAPERS_CLAVE) expect(CLASES.map((c) => c.num)).toContain(p.clase);
	});
});

describe('galería', () => {
	it('tiene 138 fichas con slug único', () => {
		expect(GALERIA).toHaveLength(138);
		expect(new Set(GALERIA.map((m) => m.slug)).size).toBe(138);
	});
	it('formatea tamaños con coma decimal', () => {
		expect(formatoParametros(1557611200)).toBe('1,6 B');
		expect(formatoParametros(671e9)).toBe('671 B');
		expect(formatoParametros(1.04e12)).toBe('1,0 T');
		expect(formatoParametros(596049920)).toBe('596 M');
	});
});
