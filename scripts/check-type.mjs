// Fails on text that skips the type scale (DESIGN.md, Type). Every size is a role token
// that sets its own line height, so components never pick sizes or leading by hand. It flags:
// - an arbitrary size class like text-[15px], or one of Tailwind's own sizes (text-sm, text-lg),
//   which no longer compile because app.css clears them;
// - any leading-* class;
// - a font-size or font shorthand with a literal size in a <style> block or in app.css
//   (the poster art fallback in app.css is the one exception, marked "off the type scale");
// - tertiary ink (ink-3, ink-4) at body, small or card size: tertiary text is label or caption
//   (a placeholder: variant is fine, the typed text is primary).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function* files(dir) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) yield* files(path);
		else if (/\.(svelte|css)$/.test(entry.name)) yield path;
	}
}

const lineAt = (text, index) => text.slice(0, index).split('\n').length;
const rawSize = /(?<![\w-])font(?:-size)?\s*:[^;]*\d(?:px|rem|em)\b/;

const rules = [
	{
		title: 'Size off the scale (use a role: display, title, heading, figure, body, card, small, label, caption)',
		svelteOnly: true,
		find: (text) =>
			[...text.matchAll(/(?<![\w-])(?:[a-z0-9]+:)*text-(?:\[[^\]\s]+\]|(?:xs|sm|base|lg|[2-9]?xl)(?![\w-]))/g)]
				.filter((m) => !/text-\[(?:color:|#|var\(--color)/.test(m[0]))
				.map((m) => [m.index, m[0]])
	},
	{
		title: 'Hand-set line height (the size token sets it)',
		svelteOnly: true,
		find: (text) => [...text.matchAll(/(?<![\w-])(?:[a-z0-9]+:)*leading-[\w[\].-]+/g)].map((m) => [m.index, m[0]])
	},
	{
		title: 'Literal font size in CSS (use var(--text-*))',
		find(text, file) {
			const hits = [];
			const lines = text.split('\n');
			const inStyle = file.endsWith('.css') ? () => true : styleLines(text);
			lines.forEach((line, i) => {
				if (!inStyle(i) || !rawSize.test(line.replace(/\/\*.*?\*\//g, ''))) return;
				if (/off the type scale/.test(lines[i - 1] ?? '')) return;
				hits.push([lines.slice(0, i).join('\n').length + 1, line.trim()]);
			});
			return hits;
		}
	},
	{
		title: 'Tertiary ink at reading size (tertiary text is text-label or text-caption)',
		svelteOnly: true,
		find: (text) =>
			[...text.matchAll(/"[^"\n]*"|'[^'\n]*'|`[^`\n]*`/g)]
				.filter((m) => /(?<![\w:-])text-ink-[34](?![\w-])/.test(m[0]) && /(?<![\w-])text-(?:body|small|card)(?![\w-])/.test(m[0]))
				.map((m) => [m.index, m[0]])
	}
];

function styleLines(text) {
	const ranges = [...text.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)].map((m) => [
		lineAt(text, m.index) - 1,
		lineAt(text, m.index + m[0].length) - 1
	]);
	return (i) => ranges.some(([a, b]) => i > a && i < b);
}

const found = rules.map(() => []);
for (const file of files('src')) {
	const text = readFileSync(file, 'utf8');
	rules.forEach((rule, i) => {
		if (rule.svelteOnly && !file.endsWith('.svelte')) return;
		for (const [index, what] of rule.find(text, file)) found[i].push(`${file}:${lineAt(text, index)}  ${what}`);
	});
}

let failed = false;
rules.forEach((rule, i) => {
	if (found[i].length === 0) return;
	failed = true;
	console.error(`${rule.title} (see DESIGN.md, Type):\n${found[i].map((l) => `  ${l}`).join('\n')}\n`);
});

if (failed) process.exit(1);
console.log('Type check passed.');
