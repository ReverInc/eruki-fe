// Fails on stacking that bypasses the layers in DESIGN.md (Layers): numeric z utilities
// like z-50 or z-[60], and raw numbers in CSS z-index. 0 and -1 stay allowed.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const utility = /(?<![\w-])(-?)(?:[a-z0-9-]+:)*z-(\d+|\[[^\]\s]+\])(?![\w.-])/g;
const declaration = /(?<![\w-])z-index\s*:\s*([^;}]+)/g;
const allowedDeclaration = /^(?:auto|0|-1|var\(--z-index-[a-z-]+\))$/;

function* files(dir) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) yield* files(path);
		else if (/\.(svelte|ts|css)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) yield path;
	}
}

const problems = [];
for (const file of files('src')) {
	readFileSync(file, 'utf8')
		.split('\n')
		.forEach((line, i) => {
			for (const [match, negative, value] of line.matchAll(utility)) {
				if (value === '0' || (negative && value === '1')) continue;
				problems.push(`${file}:${i + 1}  ${match}`);
			}
			for (const [match, value] of line.matchAll(declaration)) {
				if (allowedDeclaration.test(value.trim())) continue;
				problems.push(`${file}:${i + 1}  ${match.trim()}`);
			}
		});
}

if (problems.length) {
	console.error(`Stacking outside the layers (see DESIGN.md, Layers):\n${problems.join('\n')}`);
	process.exit(1);
}
console.log('Layer check passed.');
