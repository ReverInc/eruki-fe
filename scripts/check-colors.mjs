// Fails on colour that skips the role tokens (DESIGN.md, Colour roles). Components use
// token utilities only; raw values live in app.css. In .svelte files it flags:
// - a hex, rgb(), hsl() or oklch() value inside an arbitrary [...] class or a <style> block;
// - ink with an alpha (ink/8), white or black utilities: use fill, fill-strong, line, scrim;
// - a 1px edge drawn by hand with shadow-[...var(--color-line)]: use ring or inset-ring;
// - accent-ink anywhere, which was removed in favour of accent.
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
const literal = /#[0-9a-fA-F]{3,8}\b|(?<![a-z])(?:rgba?|hsla?|oklch)\(/;

const rules = [
	{
		title: 'Raw colour in a component (use a role token)',
		find(text) {
			const hits = [];
			for (const m of text.matchAll(/\[[^\]\s"'`]*\]/g)) if (literal.test(m[0])) hits.push([m.index, m[0]]);
			for (const m of text.matchAll(/(<style[^>]*>)([\s\S]*?)<\/style>/g)) {
				const start = m.index + m[1].length;
				for (const line of m[2].matchAll(/[^\n]+/g)) {
					if (literal.test(line[0].replace(/\/\*.*?\*\//g, ''))) hits.push([start + line.index, line[0].trim()]);
				}
			}
			return hits;
		}
	},
	{
		title: 'Alpha ink, white or black (use fill, fill-strong, line or scrim)',
		find: (text) =>
			[...text.matchAll(/(?<![\w-])(?:[a-z]+:)*[a-z]+-(?:ink(?:-[234])?\/\d+|white|black)(?:\/\d+)?(?![\w-])/g)].map((m) => [m.index, m[0]])
	},
	{
		title: 'Hand-drawn 1px edge (use ring ring-line or inset-ring inset-ring-line)',
		find: (text) => [...text.matchAll(/shadow-\[[^\]]*var\(--color-line[^\]]*\]/g)].map((m) => [m.index, m[0]])
	}
];

const found = rules.map(() => []);
const removed = [];
for (const file of files('src')) {
	const text = readFileSync(file, 'utf8');
	for (const m of text.matchAll(/accent-ink/g)) removed.push(`${file}:${lineAt(text, m.index)}  ${m[0]}`);
	if (!file.endsWith('.svelte')) continue;
	rules.forEach((rule, i) => {
		for (const [index, what] of rule.find(text)) found[i].push(`${file}:${lineAt(text, index)}  ${what}`);
	});
}

let failed = false;
const report = (title, list) => {
	if (list.length === 0) return;
	failed = true;
	console.error(`${title} (see DESIGN.md, Colour roles):\n${list.map((l) => `  ${l}`).join('\n')}\n`);
};
rules.forEach((rule, i) => report(rule.title, found[i]));
report('accent-ink was removed (use accent)', removed);

if (failed) process.exit(1);
console.log('Colour check passed.');
