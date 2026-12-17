// Fails on spacing that bypasses the scale in DESIGN.md (Spacing): arbitrary values
// like p-[13px] and half steps like gap-1.5. 0.5 (2px) stays allowed for optical nudges,
// and arbitrary values built from calc(), env() or var() are allowed for layout math.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const utility = String.raw`-?(?:[a-z0-9-]+:)*(?:p[xytrblse]?|m[xytrblse]?|gap(?:-[xy])?|space-[xy]|scroll-[mp][xytrblse]?)`;
const offScale = new RegExp(String.raw`(?<![\w-])(${utility})-(\[[^\]\s]+\]|\d*[1-9]\.5|\d+\.(?!5\b)\d+)(?![\w.-])`, 'g');
const layoutMath = /calc\(|env\(|var\(/;

function* files(dir) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) yield* files(path);
		else if (/\.(svelte|ts)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) yield path;
	}
}

const problems = [];
for (const file of files('src')) {
	readFileSync(file, 'utf8')
		.split('\n')
		.forEach((line, i) => {
			for (const [match, , value] of line.matchAll(offScale)) {
				if (value.startsWith('[') && layoutMath.test(value)) continue;
				problems.push(`${file}:${i + 1}  ${match}`);
			}
		});
}

if (problems.length) {
	console.error(`Spacing off the scale (see DESIGN.md, Spacing):\n${problems.join('\n')}`);
	process.exit(1);
}
console.log('Spacing check passed.');
