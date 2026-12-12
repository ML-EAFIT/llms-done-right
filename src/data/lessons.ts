export interface Lesson {
	num: '01' | '02';
	name: string;
	summary: string;
	color: string;
	slides: number | null;
}

export const LESSONS: Lesson[] = [
	{
		num: '01',
		name: 'Redes neuronales y su historia',
		summary: 'Una red densa puede memorizar cualquier cosa. Por eso hay que decirle dónde mirar.',
		color: '#E63027',
		slides: 66,
	},
	{
		num: '02',
		name: 'Arquitecturas',
		summary: 'Cada pieza del Transformer responde a un problema que alguien midió.',
		color: '#B8F02E',
		slides: null,
	},
];
