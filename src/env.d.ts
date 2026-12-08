// Globales del navegador que publica la ciudad 3D (src/lab/*.js) y que usan los scripts tipados.

interface Galeria {
	init(): void;
	show(consulta?: Record<string, string>): void;
	hide(): void;
	initHero(
		canvas: HTMLCanvasElement,
		opciones?: { bg?: string; fog?: [number, number]; nombres?: boolean; alFallar?: () => void },
	): void;
	showHero(): void;
	hideHero(): void;
}

interface Window {
	GALLERY: unknown[];
	Gallery: Galeria;
}

declare module '@/lab/*.js';
