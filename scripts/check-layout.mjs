// Fails on layout values outside DESIGN.md (Layout): arbitrary max-w-[…], Tailwind's
// cleared t-shirt widths (they compile to nothing), @media queries on a raw width
// instead of a breakpoint variant, and --gutter set anywhere but .wrap and .wrap-wide.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const arbitraryWidth = /(?<![\w-])(?:[a-z0-9-]+:)*max-w-\[[^\]]*\]/g;
const clearedWidth = /(?<![\w-])(?:[a-z0-9-]+:)*(?:max-|min-)?w-(?:3xs|2xs|xs|sm|md|lg|xl|[2-7]xl|screen-[a-z0-9]+)(?![\w-])/g;
const widthQuery = /@media[^{]*\bwidth\b/g;
const gutter = /--gutter\s*:/;
const gutterOwner = /^\s*\.wrap(?:-wide)?\s*\{/;

function* files(dir) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) yield* files(path);
		else if (/\.(svelte|ts|css)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) yield path;
	}
}

const problems = [];
for (const file of files('src')) {
	const lines = readFileSync(file, 'utf8').split('\n');
	let rule = '';
	lines.forEach((line, i) => {
		if (/\{\s*$/.test(line)) rule = line;
		for (const [match] of line.matchAll(arbitraryWidth)) problems.push(`${file}:${i + 1}  ${match}`);
		for (const [match] of line.matchAll(clearedWidth)) problems.push(`${file}:${i + 1}  ${match}`);
		for (const [match] of line.matchAll(widthQuery)) problems.push(`${file}:${i + 1}  ${match}`);
		if (gutter.test(line) && !gutterOwner.test(rule)) problems.push(`${file}:${i + 1}  ${line.trim()}`);
	});
}

if (problems.length) {
	console.error(`Layout values outside the tokens (see DESIGN.md, Layout):\n${problems.join('\n')}`);
	process.exit(1);
}
console.log('Layout check passed.');
