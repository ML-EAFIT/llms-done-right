// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages publica el repositorio en una subcarpeta. El flujo de despliegue pasa
// SITE y BASE_PATH desde actions/configure-pages. En local se sirve desde la raíz.
const site = process.env.SITE ?? 'https://jerohoyos.github.io';
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
	site,
	base,
	trailingSlash: 'ignore',
	build: {
		format: 'directory',
	},
	devToolbar: {
		enabled: false,
	},
});
