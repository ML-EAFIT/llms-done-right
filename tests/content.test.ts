import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import gallery from '@/data/gallery.json';
import { LESSONS } from '@/data/lessons';

const nums = LESSONS.map((l) => l.num);

describe('lessons', () => {
	it('are in order and unique', () => expect(nums).toEqual([...new Set(nums)].sort()));

	it.each(LESSONS)('$num has a cover, references and a PDF unless it is in preparation', (l) => {
		expect(fs.existsSync(`src/assets/covers/${l.num}.png`), 'cover').toBe(true);
		expect(fs.existsSync(`src/lessons/${l.num}/References.astro`), 'references').toBe(true);
		expect(fs.existsSync(`public/clases/${l.num}/slides.pdf`), 'PDF').toBe(l.slides !== null);
	});

	it('leave no PDF or references of lessons not in the list', () => {
		for (const dir of ['public/clases', 'src/lessons'])
			for (const d of fs.readdirSync(dir)) expect(nums, `${dir}/${d}`).toContain(d);
	});
});

it('the city has 138 models with unique slugs', () => {
	expect(new Set(gallery.map((m) => m.slug)).size).toBe(138);
	expect(gallery).toHaveLength(138);
});
