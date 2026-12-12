// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: process.env.SITE ?? 'https://jerohoyos.github.io',
	base: process.env.BASE_PATH ?? '/',
	trailingSlash: 'ignore',
	build: { format: 'directory' },
	devToolbar: { enabled: false },
});
