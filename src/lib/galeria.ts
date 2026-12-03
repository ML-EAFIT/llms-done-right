// Acceso tipado a las fichas de la LLM Architecture Gallery de Sebastian Raschka (src/data/galeria.json).
// No toca el DOM, así que los tests lo importan directamente.
import datos from '@/data/galeria.json';

export interface Modelo {
	slug: string;
	name: string;
	org: string;
	date: string;
	note: string;
	decoder: string;
	tags: string[];
	params: number | null;
	active: number | null;
	layers: number;
	moe: boolean;
	family: string;
}

export const GALERIA: Modelo[] = datos as Modelo[];

const POR_SLUG = new Map(GALERIA.map((m) => [m.slug, m]));

export function modelo(slug: string): Modelo {
	const m = POR_SLUG.get(slug);
	if (!m) throw new Error(`No hay ficha "${slug}" en src/data/galeria.json`);
	return m;
}

/** 1557611200 da '1,6 B'. Coma decimal, como en el resto del curso. */
export function formatoParametros(n: number | null): string {
	if (!n) return '';
	if (n >= 1e12) return (n / 1e12).toFixed(n % 1e12 ? 1 : 0).replace('.', ',') + ' T';
	if (n >= 1e9) return (n / 1e9).toFixed(n % 1e9 ? 1 : 0).replace('.', ',') + ' B';
	return Math.round(n / 1e6) + ' M';
}

const TIPOS = /^(MHA|GQA|MQA|MLA|MoE|SWA|Mamba|Hybrid Attention|Looped Transformer)$/;

/** Línea de detalle de la ficha. Tamaño, activos si es MoE, capas y hasta dos tipos de capa. */
export function resumenModelo(m: Modelo): string {
	const activos = m.active ? ' con ' + formatoParametros(m.active) + ' activos' : '';
	const tipo =
		m.tags
			.filter((t) => TIPOS.test(t))
			.slice(0, 2)
			.join(' y ') || m.decoder;
	return `${formatoParametros(m.params)}${activos}, ${m.layers} capas${tipo ? ', ' + tipo : ''}`;
}
