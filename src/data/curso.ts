// Datos generales del curso: autor, enlaces y cursos de referencia.
// Las fuentes son obligatorias. Todo curso del que se tome una idea se cita aquí y en su clase.

export const CURSO = {
	nombre: 'LLMs Done Right',
	autor: 'Jerónimo Hoyos Botero',
	repositorio: 'https://github.com/ML-EAFIT/llms-done-right',
	anio: 2026,
	description:
		'Seminario sobre modelos de lenguaje. Los fundamentos para construir un modelo desde cero y entender los actuales, con cada dato citado de su paper.',
} as const;

export const GALERIA_RASCHKA = 'https://sebastianraschka.com/llm-architecture-gallery/';

export interface Fuente {
	/** Nombre corto para la portada. */
	corto: string;
	/** Segunda línea en la portada. */
	nota: string;
	autores: string;
	titulo: string;
	href: string;
	/** Qué toma el curso de esta fuente, para la bibliografía. */
	uso: string;
}

export const FUENTES: Fuente[] = [
	{
		corto: 'CME 295',
		nota: 'Amidi y Amidi, Stanford',
		autores: 'Afshine Amidi y Shervine Amidi',
		titulo: 'CME 295. Transformers & Large Language Models',
		href: 'https://cme295.stanford.edu/syllabus/',
		uso: 'Stanford, 2026. Nueve clases con diapositivas y video. De aquí sale la secuencia arquitecturas, entrenamiento, RL, sistemas y evaluación.',
	},
	{
		corto: 'CS336',
		nota: 'Hashimoto y Liang, Stanford',
		autores: 'Tatsunori Hashimoto y Percy Liang',
		titulo: 'CS336. Language Modeling from Scratch',
		href: 'https://cs336.stanford.edu/',
		uso: 'Stanford, 2026. Construir un modelo de lenguaje desde cero. Contabilidad de recursos, GPUs, kernels, paralelismo, leyes de escala y datos.',
	},
	{
		corto: 'CS312 Alchemy',
		nota: 'Hashimoto y Kotha, Stanford',
		autores: 'Tatsunori Hashimoto y Suhas Kotha',
		titulo: 'CS312. Deep Learning Alchemy',
		href: 'https://deep-learning-alchemy.github.io/',
		uso: 'Stanford, 2026. Deep learning como ciencia experimental. Entender es predecir el resultado de un experimento antes de correrlo.',
	},
	{
		corto: 'LLM Math',
		nota: '73 fórmulas con su paper',
		autores: 'Serein',
		titulo: 'LLM Math. The formulas behind large language models',
		href: 'https://avidlive.ai/llm-math',
		uso: '73 fórmulas en 20 secciones, cada una con su paper y un fragmento de NumPy que se ejecuta. Guía para el orden de las fórmulas.',
	},
	{
		corto: 'Zero to Hero',
		nota: 'Andrej Karpathy',
		autores: 'Andrej Karpathy',
		titulo: 'Neural Networks. Zero to Hero',
		href: 'https://youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ',
		uso: 'micrograd, makemore, nanoGPT y el tokenizador.',
	},
	{
		corto: 'Architecture Gallery',
		nota: 'Sebastian Raschka, 138 modelos',
		autores: 'Sebastian Raschka',
		titulo: 'LLM Architecture Gallery',
		href: GALERIA_RASCHKA,
		uso: '138 fichas de arquitecturas abiertas con diagramas. Todos los datos de la ciudad 3D vienen de aquí y llevan su crédito.',
	},
];
