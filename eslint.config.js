// @ts-check
import { defineConfig } from 'eslint/config';
import eslint from '@eslint/js';
import eslintPluginAstro from 'eslint-plugin-astro';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
	{
		// El laboratorio y anim.js son JavaScript de navegador escrito a mano antes de la migración.
		// Se empaquetan con Vite pero no se tipan ni se pasan por el linter.
		ignores: [
			'dist/',
			'.astro/',
			'node_modules/',
			'public/',
			'slides/',
			'referencias/',
			'src/lab/',
			'src/scripts/anim.js',
		],
	},
	eslint.configs.recommended,
	tseslint.configs.recommended,
	eslintPluginAstro.configs['flat/recommended'],
	{
		files: ['**/*.astro'],
		rules: {
			'astro/no-set-html-directive': 'error',
		},
	},
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node,
			},
		},
		rules: {
			'no-undef': 'off',
		},
	},
);
