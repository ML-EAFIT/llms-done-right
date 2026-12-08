// Las clases del seminario. La portada saca de aquí sus tarjetas y la página de referencias sus secciones.
// Las referencias de cada clase viven en src/clases/0X/Referencias.astro y su portada en src/assets/portadas/0X.png.

export interface Clase {
	num: '01' | '02';
	/** Nombre de la clase, como en la tarjeta de la portada. */
	nombre: string;
	/** Una frase para la tarjeta de la portada. */
	resumen: string;
	/** Color de las diapositivas de la clase, en hex. La web lo usa como acento en su tarjeta y en sus referencias. */
	color: string;
	/** Láminas del PDF en public/clases/0X/slides.pdf. null mientras el deck está en preparación y no hay PDF. */
	laminas: number | null;
}

export const CLASES: Clase[] = [
	{
		num: '01',
		nombre: 'Redes neuronales y su historia',
		resumen: 'Una red densa puede memorizar cualquier cosa. Por eso hay que decirle dónde mirar.',
		color: '#E63027',
		laminas: 65,
	},
	{
		num: '02',
		nombre: 'Arquitecturas',
		resumen: 'Cada pieza del Transformer responde a un problema que alguien midió.',
		color: '#B8F02E',
		laminas: null,
	},
];
