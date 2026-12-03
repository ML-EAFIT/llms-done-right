// Las seis clases. Es la única fuente de la portada, la navegación, la página de cada clase
// y la bibliografía. El texto largo de cada clase vive en src/clases/0X/.
import type { Anim } from '@/data/anim';

export interface Objetivo {
	titulo: string;
	texto: string;
}

export interface Enlace {
	texto: string;
	/** Absoluto (https) o relativo a la raíz del sitio, sin barra inicial. */
	href: string;
}

export interface Clase {
	num: '01' | '02' | '03' | '04' | '05' | '06';
	/** Nombre completo, como en la tarjeta de la portada. */
	nombre: string;
	/** Nombre para la barra de clases. */
	corto: string;
	/** Título grande de la cabecera, una línea por elemento. */
	banner: string[];
	title: string;
	description: string;
	/** El mensaje de la clase, en el bloque de apertura. */
	mensaje: string;
	/** Una frase para la tarjeta de la portada. */
	resumen: string;
	etiquetas: string[];
	anim: Anim;
	laminas: number;
	objetivos: Objetivo[];
	/** Archivos de codigo/ que usa la clase. */
	scripts: string[];
	/** Slugs de la galería de Raschka (src/data/galeria.json). */
	modelos: string[];
	paraVer: Enlace[];
	/** Botón extra junto al PDF, si la clase lo necesita. */
	accion?: Enlace;
}

export const CLASES: Clase[] = [
	{
		num: '01',
		nombre: 'Redes neuronales y su historia',
		corto: 'Redes neuronales y su historia',
		banner: ['Redes', 'neuronales'],
		title: 'Clase 1. Redes neuronales y su historia. LLMs Done Right',
		description:
			'Del perceptrón a la atención. Por qué una red densa puede memorizar cualquier cosa y por qué eso obliga a inventar la convolución, la recurrencia y la atención. Cada dato citado.',
		mensaje:
			'Una red densa puede representar casi cualquier función. Esa potencia es el problema. Toda la historia del campo consiste en decirle a la red dónde mirar, y la convolución, la recurrencia y la atención son tres maneras de hacerlo.',
		resumen: 'Una red densa puede memorizar cualquier cosa. Por eso hay que decirle dónde mirar.',
		etiquetas: ['Rosenblatt 1958', 'LeNet 1998', 'Vaswani 2017'],
		anim: 'red',
		laminas: 34,
		objetivos: [
			{ titulo: 'Entender el perceptrón', texto: 'Qué aprende, cuándo converge y qué no puede separar.' },
			{ titulo: 'Ver backprop funcionando', texto: 'Un autograd de 60 líneas que resuelve XOR.' },
			{
				titulo: 'Leer un sesgo inductivo',
				texto: 'Qué supuesto sobre los datos codifica cada arquitectura.',
			},
			{
				titulo: 'Llegar al Transformer',
				texto: 'Por qué la atención es el sesgo más débil y por qué eso exige más datos.',
			},
		],
		scripts: ['01_perceptron.py', '01_micrograd.py', '01_conv.py', '01_rnn_atencion.py'],
		modelos: ['gpt-2-xl-1-5b', 'xlstm-7b'],
		paraVer: [
			{
				texto: 'Karpathy, Zero to Hero, videos 1 a 3',
				href: 'https://youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ',
			},
			{ texto: 'Battaglia et al. 2018, sesgos relacionales', href: 'https://arxiv.org/abs/1806.01261' },
			{ texto: 'Bronstein et al. 2021, Geometric Deep Learning', href: 'https://arxiv.org/abs/2104.13478' },
			{ texto: 'CME 295, Lecture 1', href: 'https://cme295.stanford.edu/syllabus/' },
			{ texto: 'Bibliografía completa del curso', href: 'bibliografia/' },
		],
	},
	{
		num: '02',
		nombre: 'Arquitecturas',
		corto: 'Arquitecturas',
		banner: ['Arqui', 'tecturas'],
		title: 'Clase 2. Arquitecturas. LLMs Done Right',
		description:
			'Tokens, atención, posición, normalización, feed-forward, mixture of experts y las alternativas lineales. Cada pieza del Transformer moderno con el paper que la midió y los modelos locales que la usan.',
		mensaje:
			'Cada pieza del Transformer moderno responde a un problema que alguien midió. Aquí va la pieza, el problema, el paper que lo midió y el modelo real que puedes abrir en tu máquina para verla funcionando.',
		resumen: 'Cada pieza del Transformer responde a un problema que alguien midió.',
		etiquetas: ['GQA', 'RoPE', 'MLA', 'MoE'],
		anim: 'atencion',
		laminas: 40,
		accion: { texto: 'Abrir el constructor', href: 'lab/#/crear' },
		objetivos: [
			{
				titulo: 'Leer una ficha de modelo',
				texto: 'Vocabulario, cabezas KV, tipo de posición, norma y feed-forward dejan de ser siglas.',
			},
			{ titulo: 'Entender la cache KV', texto: 'Por qué MQA, GQA y MLA existen y cuánto ahorra cada uno.' },
			{
				titulo: 'Implementar las piezas',
				texto: 'BPE, atención causal, RoPE, RMSNorm, SwiGLU y un router MoE en NumPy.',
			},
			{
				titulo: 'Contar parámetros',
				texto: 'Reproducir los 8 030 261 248 de Llama 3 8B con una fórmula de cinco líneas.',
			},
		],
		scripts: ['02_bpe.py', '02_atencion.py', '02_rope.py', '02_bloque.py'],
		modelos: [
			'qwen3-0-6b',
			'gemma-3-270m',
			'llama-3-8b',
			'qwen3-30b-a3b',
			'gpt-oss-20b',
			'nemotron-3-nano-30b-a3b',
		],
		paraVer: [
			{
				texto: "Karpathy, Let's build GPT",
				href: 'https://youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ',
			},
			{ texto: 'CS336, lecciones 3 y 4', href: 'https://cs336.stanford.edu/' },
			{ texto: 'CME 295, lecciones 1 y 2', href: 'https://cme295.stanford.edu/syllabus/' },
			{ texto: 'Constructor del laboratorio', href: 'lab/#/crear' },
			{ texto: 'Bibliografía completa del curso', href: 'bibliografia/' },
		],
	},
	{
		num: '03',
		nombre: 'Entrenamiento',
		corto: 'Entrenamiento',
		banner: ['Entrena', 'miento'],
		title: 'Clase 3. Entrenamiento. LLMs Done Right',
		description:
			'Pérdida, inicialización, AdamW, programación del paso, tamaño de lote, leyes de escala, datos, estabilidad y precisión. Cómo se decide la receta de entrenamiento de un LLM con experimentos publicados.',
		mensaje:
			'Datos, optimizador y escala no se eligen por intuición. Cada hiperparámetro de un LLM moderno es el resultado de un experimento publicado, y la receta se puede leer paper por paper.',
		resumen: 'Datos, optimizador y escala no se eligen por intuición. Se miden.',
		etiquetas: ['AdamW', 'Chinchilla', 'FineWeb'],
		anim: 'perdida',
		laminas: 36,
		objetivos: [
			{
				titulo: 'Leer la pérdida',
				texto: 'Entropía cruzada, perplejidad y bits por token, y qué significa bajar medio nat.',
			},
			{
				titulo: 'Entender AdamW',
				texto: 'Qué hace cada momento, por qué el decaimiento va fuera y qué valores usan GPT-3 y Llama.',
			},
			{
				titulo: 'Decidir la escala',
				texto: 'La regla 6ND, Kaplan, Chinchilla y por qué hoy se sobreentrena a propósito.',
			},
			{
				titulo: 'Reconocer una receta abierta',
				texto: 'Datos, paso, lote, estabilidad y precisión en OLMo, SmolLM3 y DeepSeek-V3.',
			},
		],
		scripts: ['03_perdida.py', '03_adamw.py', '03_schedules.py', '03_leyes_escala.py'],
		modelos: ['qwen3-0-6b', 'gemma-3-270m', 'smollm3-3b', 'olmo-2-7b', 'llama-3-8b', 'phi-4'],
		paraVer: [
			{ texto: 'CS336, lecciones 9 y 11, leyes de escala', href: 'https://cs336.stanford.edu/' },
			{ texto: 'CS312 Alchemy, lecciones 3 a 6', href: 'https://deep-learning-alchemy.github.io/' },
			{ texto: 'CME 295, Lecture 3', href: 'https://cme295.stanford.edu/syllabus/' },
			{ texto: 'LLM Math, secciones 8 a 12', href: 'https://avidlive.ai/llm-math' },
			{
				texto: 'Karpathy, Zero to Hero, video 7',
				href: 'https://youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ',
			},
			{ texto: 'Bibliografía completa del curso', href: 'bibliografia/' },
		],
	},
	{
		num: '04',
		nombre: 'Post-training y aprendizaje por refuerzo',
		corto: 'Post-training y RL',
		banner: ['Post-training', 'y RL'],
		title: 'Clase 4. Post-training y aprendizaje por refuerzo. LLMs Done Right',
		description:
			'De predecir el siguiente token a optimizar un objetivo. SFT, LoRA, modelos de recompensa, REINFORCE, PPO, DPO, GRPO, recompensas verificables, DeepSeek R1, Qwen3 y destilación. Cada dato citado.',
		mensaje:
			'El preentrenamiento aprende a completar texto. Para que el modelo siga instrucciones, prefiera lo correcto y razone, hay que cambiar lo que se optimiza. Ese cambio, de imitar una distribución a maximizar un objetivo, altera las propiedades del aprendizaje y conviene entender cómo.',
		resumen: 'De predecir el siguiente token a optimizar un objetivo.',
		etiquetas: ['InstructGPT', 'DPO', 'GRPO'],
		anim: 'recompensa',
		laminas: 40,
		objetivos: [
			{
				titulo: 'Separar SFT de RL',
				texto: 'Qué enseña la imitación y qué solo se consigue con una recompensa.',
			},
			{
				titulo: 'Derivar el gradiente de la política',
				texto: 'REINFORCE, baseline, ventaja y el recorte de PPO.',
			},
			{
				titulo: 'Entender DPO y GRPO',
				texto: 'Dos maneras de quitar piezas al RLHF clásico y qué se pierde con cada una.',
			},
			{ titulo: 'Leer una receta real', texto: 'InstructGPT, DeepSeek R1, Qwen3 y OLMo 3 etapa por etapa.' },
		],
		scripts: ['04_reinforce_bandido.py', '04_dpo.py', '04_grpo.py', '04_lora.py'],
		modelos: ['qwen3-0-6b', 'qwen3-4b', 'olmo-3-7b', 'gpt-oss-20b', 'smollm3-3b'],
		paraVer: [
			{ texto: 'CME 295, Lectures 3 y 4', href: 'https://cme295.stanford.edu/syllabus/' },
			{ texto: 'CS336, Lectures 15 y 16', href: 'https://cs336.stanford.edu/' },
			{ texto: 'CS312 Alchemy, Lecture 12', href: 'https://deep-learning-alchemy.github.io/' },
			{ texto: 'DeepSeek R1 en la galería 3D', href: 'lab/#/galeria?m=deepseek-r1' },
			{ texto: 'Bibliografía completa del curso', href: 'bibliografia/' },
		],
	},
	{
		num: '05',
		nombre: 'LLM systems',
		corto: 'LLM systems',
		banner: ['LLM', 'systems'],
		title: 'Clase 5. LLM systems. LLMs Done Right',
		description:
			'El cuello de botella es la memoria, no los FLOPs. Contabilidad de recursos, jerarquía de memoria y roofline, FlashAttention, KV cache, PagedAttention, decodificación especulativa, cuantización y paralelismo. Cada dato citado.',
		mensaje:
			'Generar un token es leer todos los pesos una vez. Desde 2010 el cómputo de las GPUs creció sesenta mil veces y el ancho de banda de memoria cien. Casi toda la ingeniería de sistemas de los LLM consiste en mover menos bytes. FlashAttention, la KV cache y sus recortes, la decodificación especulativa, la cuantización y el paralelismo son respuestas al mismo cuello de botella.',
		resumen: 'El cuello de botella es la memoria, no los FLOPs.',
		etiquetas: ['FlashAttention', 'KV cache', 'ZeRO'],
		anim: 'memoria',
		laminas: 42,
		objetivos: [
			{
				titulo: 'Contar antes de optimizar',
				texto:
					'FLOPs por token, bytes por parámetro, KV cache por token y el techo de tokens por segundo que fija el ancho de banda.',
			},
			{
				titulo: 'Leer un roofline',
				texto:
					'Saber si un kernel está limitado por cómputo o por memoria y qué hace FlashAttention al respecto.',
			},
			{
				titulo: 'Servir con poca memoria',
				texto:
					'GQA, MLA, ventana deslizante, PagedAttention, especulación y cuantización, con el dato que cada paper publicó.',
			},
			{
				titulo: 'Repartir entre GPUs',
				texto: 'Datos, ZeRO, tensor, pipeline y expertos, y cuándo se usa cada uno.',
			},
		],
		scripts: ['05_memoria.py', '05_online_softmax.py', '05_especulativa.py', '05_cuantizacion.py'],
		modelos: ['qwen3-0-6b', 'gemma-3-270m', 'gpt-oss-20b', 'qwen3-30b-a3b', 'llama-3-8b', 'deepseek-v3'],
		paraVer: [
			{ texto: 'CS336, Lectures 5 a 8 y Assignment 2', href: 'https://cs336.stanford.edu/' },
			{ texto: 'CME 295, Lecture 5', href: 'https://cme295.stanford.edu/syllabus/' },
			{ texto: 'LLM Math, secciones 13, 15 y 20', href: 'https://avidlive.ai/llm-math' },
			{ texto: 'Constructor del laboratorio, panel de memoria y KV cache', href: 'lab/#/crear' },
			{ texto: 'Bibliografía completa del curso', href: 'bibliografia/' },
		],
	},
	{
		num: '06',
		nombre: 'Experimentación y evaluación',
		corto: 'Experimentación',
		banner: ['Experimentación', 'y evaluación'],
		title: 'Clase 6. Experimentación y evaluación. LLMs Done Right',
		description:
			'Entender es predecir el resultado antes de correrlo. Ablaciones, semillas, leyes de escala, muP, speedruns, benchmarks, contaminación y LLM como juez. Cada dato citado.',
		mensaje:
			'Entender un sistema es poder predecir el resultado de un experimento antes de correrlo. Las cinco clases anteriores fueron decisiones de diseño. Esta clase es sobre cómo se decide cada una, con experimentos limpios, varianza conocida, extrapolación honesta y evaluaciones que midan lo que dicen medir.',
		resumen: 'Entender es predecir el resultado antes de correrlo.',
		etiquetas: ['Alchemy', 'muP', 'LLM as judge'],
		anim: 'experimento',
		laminas: 36,
		objetivos: [
			{
				titulo: 'Diseñar una ablación limpia',
				texto: 'Cambiar una sola cosa, escribir la predicción antes y comparar con intervalo.',
			},
			{
				titulo: 'Conocer la varianza',
				texto: 'Cuánto se mueve un resultado solo por la semilla y cómo se compara en pareado.',
			},
			{
				titulo: 'Extrapolar con cuidado',
				texto: 'Leyes de potencia, IsoFLOP y muP para que lo chico prediga lo grande.',
			},
			{
				titulo: 'Evaluar sin engañarse',
				texto: 'Tamaño del benchmark, contaminación y sesgos del LLM como juez.',
			},
		],
		scripts: [
			'06_semillas_ablacion.py',
			'06_bootstrap_benchmark.py',
			'06_ley_de_escala.py',
			'06_contaminacion.py',
		],
		modelos: ['gemma-3-270m', 'qwen3-0-6b', 'llama-3-2-1b', 'smollm3-3b', 'olmo-2-7b', 'olmo-3-7b'],
		paraVer: [
			{ texto: 'CS312 Alchemy, lectures 1, 2 y 6', href: 'https://deep-learning-alchemy.github.io/' },
			{ texto: 'CS336, lectures 9 y 11', href: 'https://cs336.stanford.edu/' },
			{ texto: 'CME 295, lecture 7', href: 'https://cme295.stanford.edu/syllabus/' },
			{ texto: 'nanochat, el README completo', href: 'https://github.com/karpathy/nanochat' },
			{ texto: 'Galería 3D del laboratorio', href: 'lab/#/galeria' },
			{ texto: 'Bibliografía completa del curso', href: 'bibliografia/' },
		],
	},
];

export const TOTAL_LAMINAS = CLASES.reduce((n, c) => n + c.laminas, 0);

export function claseVecina(num: Clase['num'], paso: -1 | 1): Clase | undefined {
	return CLASES[CLASES.findIndex((c) => c.num === num) + paso];
}
