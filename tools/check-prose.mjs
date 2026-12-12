import fs from 'node:fs';

const BAD = /--|;|:|·/;
const blank = (m) => m.replace(/[^\n]/g, ' ');

function markupProse(src) {
	src = src
		.replace(/^---[\s\S]*?\n---/, blank)
		.replace(/<(pre|script|style|head)\b[\s\S]*?<\/\1>|<code>[^<]*<\/code>/g, blank);
	while (/{[^{}]*}/.test(src)) src = src.replace(/{[^{}]*}/g, blank);
	return src.replace(/<[^>]+>|https?:\/\/\S+/g, blank).replace(/&[a-z#0-9]+;/g, ' ');
}

const dataProse = (src) =>
	src
		.split('\n')
		.map((l) =>
			[...l.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)]
				.map((m) => m[1] ?? m[2])
				.filter((t) => t.includes(' ') && !/^https?:/.test(t))
				.join(' '),
		)
		.join('\n');

const files = process.argv.slice(2);
if (!files.length) {
	for (const dir of ['src/lessons', 'src/pages', 'src/components'])
		for (const f of fs.readdirSync(dir, { recursive: true })) if (f.endsWith('.astro')) files.push(`${dir}/${f}`);
	files.push('src/data/lessons.ts', 'src/data/course.ts');
}
let total = 0;
for (const f of files) {
	const src = fs.readFileSync(f, 'utf8');
	(f.endsWith('.ts') ? dataProse(src) : markupProse(src)).split('\n').forEach((l, i) => {
		if (!BAD.test(l)) return;
		total++;
		console.log(`${f}:${i + 1}: ${l.trim().slice(0, 120)}`);
	});
}
console.log(total ? `${total} lines to review` : 'no findings');
process.exit(total ? 1 : 0);
