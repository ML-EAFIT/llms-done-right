// El constructor del laboratorio calcula parámetros y KV cache con fórmulas exactas.
// Aquí se comprueban contra los números publicados de modelos reales.
import { beforeAll, describe, expect, it } from 'vitest';

import galeria from '@/data/galeria.json';

interface Resultado {
	total: number;
	active: number;
	kvPerTok: number;
	warnings: string[];
}
interface TF {
	DEFAULTS: object;
	PRESETS: { id: string; cfg: object }[];
	compute(cfg: object): Resultado;
	remix(m: unknown): object;
}

let TF: TF;

beforeAll(async () => {
	(globalThis as { window?: object }).window = globalThis;
	// @ts-expect-error model.js no exporta nada. Publica su API en window.TF.
	await import('@/lab/model.js');
	TF = (globalThis as unknown as { TF: TF }).TF;
});

const preset = (id: string) => {
	const p = TF.PRESETS.find((x) => x.id === id);
	if (!p) throw new Error(`no hay preset ${id}`);
	return TF.compute({ ...TF.DEFAULTS, ...p.cfg });
};
const cerca = (obtenido: number, esperado: number, tolerancia: number) =>
	expect(Math.abs(obtenido - esperado) / esperado).toBeLessThanOrEqual(tolerancia);

describe('parámetros exactos', () => {
	it('GPT-2 small y XL', () => {
		expect(preset('gpt2').total).toBe(124439808);
		expect(preset('gpt2xl').total).toBe(1557611200);
	});
	it('Llama 3 8B', () => expect(preset('llama8').total).toBe(8030261248));
	it('Qwen3 0.6B', () => cerca(preset('qwen06').total, 596049920, 1e-3));
	it('DeepSeek V3, total y activos', () => {
		cerca(preset('dsv3').total, 671e9, 0.06);
		cerca(preset('dsv3').active, 37e9, 0.2);
	});
});

describe('KV cache por token', () => {
	it.each([
		['gpt2xl', 300],
		['llama8', 128],
		['qwen06', 112],
	])('%s guarda %d KiB', (id, kib) => expect(preset(id).kvPerTok).toBe(kib * 1024));
	it('DeepSeek V3 con MLA, 68,6 KiB', () => cerca(preset('dsv3').kvPerTok, 68.6 * 1024, 0.01));
});

describe('remezcla de la galería', () => {
	it('toda ficha se reconstruye sin configuraciones imposibles', () => {
		for (const m of galeria) {
			const r = TF.compute(TF.remix(m));
			expect(Number.isFinite(r.total), m.slug).toBe(true);
			expect(
				r.warnings.filter((w) => /divisible|grupos|par\./.test(w)),
				m.slug,
			).toEqual([]);
		}
	});
});
