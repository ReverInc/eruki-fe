// Fails on motion that bypasses the tokens in DESIGN.md (Motion): raw times or curves in
// duration, delay, ease and animate utilities and in transition or animation declarations,
// and transitions on layout properties. A one-off is named as a custom property where it's
// used (--settle: 1.2s), which this check leaves alone. 0s and the reduced-motion 1ms pass.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const utility = /(?<![\w-])(?:[a-z0-9-]+:)*(?:(?:duration|delay)-(?:\d+|\[[^\]\s]+\])|(?:ease|animate)-\[[^\]\s]+\]|transition-all)(?![\w-])/g;
const layoutUtility = /(?<![\w-])(?:[a-z0-9-]+:)*transition-\[[^\]\s]*\b(?:width|height|top|left|right|bottom|inset|margin|padding)[^\]\s]*\]/g;
const declaration = /(?<![\w-])(transition|transition-property|transition-duration|transition-delay|transition-timing-function|animation|animation-duration|animation-delay|animation-timing-function)\s*:\s*([^;}]+)/g;
const rawTime = /(?<![\w.-])(\d*\.?\d+)(m?s)(?![\w-])/g;
const rawCurve = /\b(?:cubic-bezier|steps)\(/;
const layoutProperty = /(?<![\w-])(?:all|width|height|top|left|right|bottom|inset|margin(?:-[a-z]+)?|padding(?:-[a-z]+)?|max-height|max-width)(?![\w-])/;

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
	for (const pattern of [utility, layoutUtility]) {
		for (const m of text.matchAll(pattern)) problems.push(`${file}:${lineOf(text, m.index)}  ${m[0]}`);
	}
	for (const m of text.matchAll(declaration)) {
		const [match, property, value] = m;
		const times = [...value.matchAll(rawTime)].filter(([, n, unit]) => Number(n) !== 0 && !(n === '1' && unit === 'ms'));
		const layout = (property === 'transition' || property === 'transition-property') && layoutProperty.test(value);
		if (times.length || rawCurve.test(value) || layout) {
			problems.push(`${file}:${lineOf(text, m.index)}  ${match.replace(/\s+/g, ' ').trim()}`);
		}
	}
}

if (problems.length) {
	console.error(`Motion outside the tokens (see DESIGN.md, Motion):\n${problems.join('\n')}`);
	process.exit(1);
}
console.log('Motion check passed.');
