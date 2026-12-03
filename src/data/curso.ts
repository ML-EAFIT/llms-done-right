// Datos generales del curso: enlaces, papers clave de la bibliografía y fuentes citadas.
// Las fuentes son obligatorias. Todo curso del que se tome una idea se cita aquí y en su clase.

export const CURSO = {
	nombre: 'LLMs Done Right',
	autor: 'Jerónimo Hoyos Botero',
	repositorio: 'https://github.com/JeroHoyos/llms-done-right',
	anio: 2026,
	description:
		'Seminario de seis clases sobre modelos de lenguaje. Los fundamentos para construir un modelo desde cero y entender los actuales, con cada dato citado de su paper.',
} as const;

export const GALERIA_RASCHKA = 'https://sebastianraschka.com/llm-architecture-gallery/';

export interface Paper {
	clase: string;
	anio: number;
	titulo: string;
	autores: string;
	/** Una frase con el resultado que cita el curso. */
	idea: string;
	href: string;
}

export const PAPERS_CLAVE: Paper[] = [
	{
		clase: '01',
		anio: 1986,
		titulo: 'Learning representations by back-propagating errors',
		autores: 'Rumelhart, Hinton y Williams',
		idea: 'La regla de la cadena que entrena todo lo demás.',
		href: 'https://doi.org/10.1038/323533a0',
	},
	{
		clase: '01',
		anio: 2017,
		titulo: 'Understanding deep learning requires rethinking generalization',
		autores: 'Zhang, Bengio, Hardt, Recht y Vinyals',
		idea: 'Una red memoriza etiquetas aleatorias al 100 por ciento. La capacidad sobra.',
		href: 'https://arxiv.org/abs/1611.03530',
	},
	{
		clase: '01',
		anio: 2017,
		titulo: 'Attention is all you need',
		autores: 'Vaswani et al.',
		idea: 'Quitar la recurrencia. 28,4 BLEU en 3,5 días con 8 P100.',
		href: 'https://arxiv.org/abs/1706.03762',
	},
	{
		clase: '02',
		anio: 2021,
		titulo: 'RoFormer. Rotary position embedding',
		autores: 'Su et al.',
		idea: 'Rotar en vez de sumar. La posición relativa sale del producto.',
		href: 'https://arxiv.org/abs/2104.09864',
	},
	{
		clase: '02',
		anio: 2023,
		titulo: 'GQA. Training generalized multi-query Transformer models',
		autores: 'Ainslie et al.',
		idea: 'Compartir claves y valores entre grupos de cabezas. Menos KV cache, misma calidad.',
		href: 'https://arxiv.org/abs/2305.13245',
	},
	{
		clase: '02',
		anio: 2024,
		titulo: 'DeepSeek-V2',
		autores: 'DeepSeek-AI',
		idea: 'MLA comprime la cache en un vector latente. 93 por ciento menos memoria por token.',
		href: 'https://arxiv.org/abs/2405.04434',
	},
	{
		clase: '03',
		anio: 2022,
		titulo: 'Training compute-optimal large language models',
		autores: 'Hoffmann et al.',
		idea: 'Chinchilla. Unos 20 tokens por parámetro. Un 70 B supera a un 280 B.',
		href: 'https://arxiv.org/abs/2203.15556',
	},
	{
		clase: '03',
		anio: 2019,
		titulo: 'Decoupled weight decay regularization',
		autores: 'Loshchilov y Hutter',
		idea: 'AdamW. El decaimiento va fuera del preacondicionador.',
		href: 'https://arxiv.org/abs/1711.05101',
	},
	{
		clase: '03',
		anio: 2020,
		titulo: 'Scaling laws for neural language models',
		autores: 'Kaplan et al.',
		idea: 'La pérdida cae como ley de potencia en parámetros, datos y cómputo.',
		href: 'https://arxiv.org/abs/2001.08361',
	},
	{
		clase: '04',
		anio: 2022,
		titulo: 'Training language models to follow instructions with human feedback',
		autores: 'Ouyang et al.',
		idea: 'InstructGPT. Un 1,3 B alineado se prefiere sobre GPT-3 de 175 B.',
		href: 'https://arxiv.org/abs/2203.02155',
	},
	{
		clase: '04',
		anio: 2023,
		titulo: 'Direct preference optimization',
		autores: 'Rafailov et al.',
		idea: 'La recompensa óptima tiene forma cerrada. RLHF sin modelo de recompensa ni RL.',
		href: 'https://arxiv.org/abs/2305.18290',
	},
	{
		clase: '04',
		anio: 2025,
		titulo: 'DeepSeek-R1',
		autores: 'DeepSeek-AI',
		idea: 'GRPO con recompensas verificables sobre el modelo base. El razonamiento emerge.',
		href: 'https://arxiv.org/abs/2501.12948',
	},
	{
		clase: '05',
		anio: 2022,
		titulo: 'FlashAttention',
		autores: 'Dao, Fu, Ermon, Rudra y Ré',
		idea: 'Atención exacta por bloques en SRAM. El cuello de botella era la memoria.',
		href: 'https://arxiv.org/abs/2205.14135',
	},
	{
		clase: '05',
		anio: 2023,
		titulo: 'Efficient memory management for LLM serving with PagedAttention',
		autores: 'Kwon et al.',
		idea: 'vLLM. La cache KV en páginas como la memoria virtual. De 2 a 4 veces más rendimiento.',
		href: 'https://arxiv.org/abs/2309.06180',
	},
	{
		clase: '06',
		anio: 2023,
		titulo: 'Judging LLM-as-a-judge with MT-Bench and Chatbot Arena',
		autores: 'Zheng et al.',
		idea: 'GPT-4 como juez coincide con humanos más del 80 por ciento. Y tiene sesgos medibles.',
		href: 'https://arxiv.org/abs/2306.05685',
	},
];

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
		uso: 'Stanford, 2026. Deep learning como ciencia experimental. Entender es predecir el resultado de un experimento antes de correrlo. Base de la clase 6.',
	},
	{
		corto: 'LLM Math',
		nota: '73 fórmulas con su paper',
		autores: 'Serein',
		titulo: 'LLM Math. The formulas behind large language models',
		href: 'https://avidlive.ai/llm-math',
		uso: '73 fórmulas en 20 secciones, cada una con su paper y un fragmento de NumPy que se ejecuta. Guía para el orden de las fórmulas y para el código del curso.',
	},
	{
		corto: 'Zero to Hero',
		nota: 'Andrej Karpathy',
		autores: 'Andrej Karpathy',
		titulo: 'Neural Networks. Zero to Hero',
		href: 'https://youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ',
		uso: 'micrograd, makemore, nanoGPT y el tokenizador. El código de la clase 1 parte de micrograd.',
	},
	{
		corto: 'Architecture Gallery',
		nota: 'Sebastian Raschka, 138 modelos',
		autores: 'Sebastian Raschka',
		titulo: 'LLM Architecture Gallery',
		href: GALERIA_RASCHKA,
		uso: '138 fichas de arquitecturas abiertas con diagramas. Todos los datos de modelos del curso y del laboratorio, y todo diagrama de arquitectura basado en los suyos, llevan su crédito.',
	},
];

export interface Lectura {
	cita: string;
	href: string;
	porque: string;
}

/** Lecturas de partida sobre sesgo inductivo, el hilo de la clase 1 y de todo el curso. */
export const LECTURAS: Lectura[] = [
	{
		cita: 'Battaglia, P. W. et al. (2018). Relational inductive biases, deep learning, and graph networks.',
		href: 'https://arxiv.org/abs/1806.01261',
		porque:
			'El mejor punto de partida. Compara de forma explícita los sesgos de las capas densas, convolucionales, recurrentes y de grafos, y los resume en una tabla.',
	},
	{
		cita: 'Bronstein, M. M., Bruna, J., Cohen, T. y Veličković, P. (2021). Geometric Deep Learning. Grids, Groups, Graphs, Geodesics, and Gauges.',
		href: 'https://arxiv.org/abs/2104.13478',
		porque:
			'La teoría unificadora. Explica las CNN, las GNN y los Transformers como arquitecturas que respetan las simetrías de los datos, invarianza y equivarianza. Largo pero muy completo.',
	},
	{
		cita: 'Mitchell, T. M. (1980). The need for biases in learning generalizations. Rutgers University, CBM-TR-117.',
		href: 'http://www.cs.cmu.edu/~tom/pubs/NeedForBias_1980.pdf',
		porque:
			'El clásico. Sin sesgos no se puede generalizar. Se relaciona con los teoremas de No Free Lunch de Wolpert (1996).',
	},
	{
		cita: 'Wolpert, D. H. (1996). The lack of a priori distinctions between learning algorithms. Neural Computation, 8(7).',
		href: 'https://doi.org/10.1162/neco.1996.8.7.1341',
		porque:
			'Promediando sobre todos los problemas posibles ningún algoritmo supera a otro. La contraparte formal de Mitchell.',
	},
	{
		cita: 'Sutton, R. (2019). The bitter lesson.',
		href: 'http://www.incompleteideas.net/IncIdeas/BitterLesson.html',
		porque:
			'La tensión con lo anterior. Los métodos generales que escalan con cómputo terminan ganando. El curso sostiene que el Transformer también es un sesgo, elegido midiendo.',
	},
];
