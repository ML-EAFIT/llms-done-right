// El texto sobre el color de cada clase tiene que leerse. Si se agrega una clase con un color nuevo, este test lo cuida.
import { describe, expect, it } from 'vitest';

import { CLASES } from '@/data/clases';
import { contraste, textoSobre } from '@/lib/color';

describe('colores de las clases', () => {
	it('rojo de la clase 1 lleva texto blanco y verde de la clase 2 texto oscuro', () => {
		expect(textoSobre('#E63027')).toBe('#ffffff');
		expect(textoSobre('#B8F02E')).toBe('#0a0a0a');
	});

	it.each(CLASES.map((c) => [c.num, c.color] as const))(
		'la %s tiene un color legible con su texto',
		(_, color) => {
			expect(color).toMatch(/^#[0-9a-f]{6}$/i);
			expect(contraste(color, textoSobre(color))).toBeGreaterThanOrEqual(4);
		},
	);
});
