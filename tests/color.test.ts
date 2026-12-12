import { expect, it } from 'vitest';
import { LESSONS } from '@/data/lessons';
import { contrast, textOn } from '@/lib/color';

it('red of lesson 1 takes white text and green of lesson 2 dark text', () => {
	expect(textOn('#E63027')).toBe('#ffffff');
	expect(textOn('#B8F02E')).toBe('#0a0a0a');
});

it.each(LESSONS)('lesson $num has a readable color', ({ color }) => {
	expect(color).toMatch(/^#[0-9a-f]{6}$/i);
	expect(contrast(color, textOn(color))).toBeGreaterThanOrEqual(4);
});
