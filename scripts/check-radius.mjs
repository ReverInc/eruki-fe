// Fails on corner shapes outside the four in DESIGN.md (Shape): rounded-sm, -md, -lg
// and -full. Catches arbitrary rounded-[…], plain rounded, Tailwind's other sizes and
// raw border-radius values in CSS. 0, 50%, 999px and inherit stay allowed in CSS.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const utility = /(?<![\w-])(?:[a-z0-9-]+:)*rounded(?:-(?:[trblse]{1,2}))?(?:-([^\s'"`}.;,)]+))?(?![\w-])/g;
const allowedUtility = new Set(['sm', 'md', 'lg', 'full', 'none']);
const declaration = /(?<![\w-])border(?:-[a-z]+)*-radius\s*:\s*([^;}]+)/g;
const allowedDeclaration = /^(?:0|50%|999px|inherit|var\(--radius-(?:sm|md|lg)\))$/;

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
			for (const [match, size] of line.matchAll(utility)) {
				if (size !== undefined && allowedUtility.has(size)) continue;
				problems.push(`${file}:${i + 1}  ${match}`);
			}
			for (const [match, value] of line.matchAll(declaration)) {
				if (allowedDeclaration.test(value.trim())) continue;
				problems.push(`${file}:${i + 1}  ${match.trim()}`);
			}
		});
}

if (problems.length) {
	console.error(`Corner radius outside the shape scale (see DESIGN.md, Shape):\n${problems.join('\n')}`);
	process.exit(1);
}
console.log('Radius check passed.');
