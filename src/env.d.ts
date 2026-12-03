// Globales del navegador que publica el laboratorio (src/lab/*.js) y que usan los scripts tipados.

interface GaleriaHero {
	initHero(
		canvas: HTMLCanvasElement,
		opciones?: { bg?: string; fog?: [number, number]; nombres?: boolean; alFallar?: () => void },
	): void;
	showHero(): void;
	hideHero(): void;
}

interface Window {
	GALLERY: unknown[];
	Gallery: GaleriaHero;
	Concepts: { GLOSS: Record<string, unknown>; mount?(canvas: HTMLCanvasElement, nombre: string): void };
	App: { current: string };
}

declare module '@/lab/*.js';
