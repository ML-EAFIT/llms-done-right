// Integridad del contenido. Lo que una persona puede romper al agregar o cambiar una clase a mano.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { CLASES } from '@/data/clases';
import galeria from '@/data/galeria.json';

const raiz = path.resolve(import.meta.dirname, '..');
const existe = (...p: string[]) => fs.existsSync(path.join(raiz, ...p));

describe('clases', () => {
	it('van en orden y sin repetir', () => {
		const nums = CLASES.map((c) => c.num);
		expect(nums).toEqual([...new Set(nums)].sort());
	});

	it.each(CLASES.map((c) => [c.num, c] as const))(
		'la %s tiene portada, referencias y PDF si no está en preparación',
		(num, c) => {
			expect(existe('src/assets/portadas', `${num}.png`), 'portada').toBe(true);
			expect(existe('src/clases', num, 'Referencias.astro'), 'referencias').toBe(true);
			expect(existe('public/clases', num, 'slides.pdf'), 'PDF').toBe(c.laminas !== null);
		},
	);

	it('no quedan PDF ni referencias de clases que no están en la lista', () => {
		const nums = new Set<string>(CLASES.map((c) => c.num));
		for (const dir of ['public/clases', 'src/clases'])
			for (const d of fs.readdirSync(path.join(raiz, dir))) expect(nums.has(d), `${dir}/${d}`).toBe(true);
	});
});

describe('ciudad', () => {
	it('tiene 138 modelos con slug único', () => {
		const slugs = (galeria as { slug: string }[]).map((m) => m.slug);
		expect(slugs).toHaveLength(138);
		expect(new Set(slugs).size).toBe(138);
	});
});
