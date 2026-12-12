// @ts-check
import eslint from '@eslint/js';
import eslintPluginAstro from 'eslint-plugin-astro';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
	{ ignores: ['dist/', '.astro/', 'node_modules/', 'public/', 'slides/', 'src/city/', 'src/scripts/canvas.js'] },
	eslint.configs.recommended,
	tseslint.configs.recommended,
	eslintPluginAstro.configs['flat/recommended'],
	{ files: ['**/*.astro'], rules: { 'astro/no-set-html-directive': 'error' } },
	{ languageOptions: { globals: { ...globals.browser, ...globals.node } }, rules: { 'no-undef': 'off' } },
);
