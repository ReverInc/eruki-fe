// Fails on art and loading states outside DESIGN.md (Media): an arbitrary ratio
// in brackets, a fixed height-and-width pair on <Art>, a raw aspect-ratio number in CSS,
// and a skeleton (animate-pulse) in a component with no aria-busy list around it.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const bracketRatio = /(?<![\w-])(?:[a-z0-9-]+:)*aspect-\[[^\]]+\]/g;
const rawRatio = /(?<![\w-])aspect-ratio\s*:\s*([^;}]+)/g;
const allowedRatio = /^(?:auto|var\(--aspect-(?:poster|video)\))$/;
const art = /<Art\b[^>]*>/g;
const fixedPair = /(?<![\w-])h-\d+(?:\.\d+)?\b[^"]*?(?<![\w-])w-\d+|(?<![\w-])w-\d+(?:\.\d+)?\b[^"]*?(?<![\w-])h-\d+/;

function* files(dir) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) yield* files(path);
		else if (/\.(svelte|ts|css)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) yield path;
	}
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

const problems = [];
for (const file of files('src')) {
	const text = readFileSync(file, 'utf8');
	for (const m of text.matchAll(bracketRatio)) problems.push(`${file}:${lineOf(text, m.index)}  ${m[0]}`);
	for (const m of text.matchAll(rawRatio)) {
		if (!allowedRatio.test(m[1].trim())) problems.push(`${file}:${lineOf(text, m.index)}  ${m[0].trim()}`);
	}
	if (!file.endsWith('.svelte')) continue;
	for (const m of text.matchAll(art)) {
		if (fixedPair.test(m[0])) problems.push(`${file}:${lineOf(text, m.index)}  <Art> sized by height and width`);
	}
	const pulse = text.indexOf('animate-pulse');
	if (pulse !== -1 && !text.includes('aria-busy="true"')) {
		problems.push(`${file}:${lineOf(text, pulse)}  skeleton with no aria-busy list`);
	}
}

if (problems.length) {
	console.error(`Art or loading state outside the media rules (see DESIGN.md, Media):\n${problems.join('\n')}`);
	process.exit(1);
}
console.log('Media check passed.');
