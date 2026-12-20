// Fails on two interaction-state slips (DESIGN.md, Interaction states):
// - a CSS :hover rule outside @media (hover: hover), which sticks after a tap on touch screens;
// - a button or link sized under 44px by size-* or h-* with no pointer-coarse: size for touch;
// - a disabled opacity other than 40%, for disabled or aria-disabled="true".
// Targets sized by padding alone aren't measured; check those by eye.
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
const blank = (text) => text.replace(/[^\n]/g, ' ');

// CSS from a .css file, or a .svelte file's <style> blocks, with everything else blanked
// so line numbers still match the file.
function css(file, text) {
	if (file.endsWith('.css')) return text;
	let out = blank(text);
	for (const m of text.matchAll(/(<style[^>]*>)([\s\S]*?)<\/style>/g)) {
		const start = m.index + m[1].length;
		out = out.slice(0, start) + m[2] + out.slice(start + m[2].length);
	}
	return out;
}

function ungatedHover(file, text) {
	const source = css(file, text).replace(/\/\*[\s\S]*?\*\//g, blank);
	const found = [];
	const stack = [];
	let from = 0;
	for (let i = 0; i < source.length; i++) {
		const c = source[i];
		if (c === '{') {
			const prelude = source.slice(from, i).trim();
			const gated = stack.some((p) => /^@media\b[^{]*\(\s*hover\s*(?::\s*hover\s*)?\)/.test(p));
			if (!gated && !prelude.startsWith('@') && /:hover\b/.test(prelude)) {
				found.push(`${file}:${lineAt(source, from + source.slice(from, i).search(/\S/))}  ${prelude.replace(/\s+/g, ' ')}`);
			}
			stack.push(prelude);
			from = i + 1;
		} else if (c === '}') {
			stack.pop();
			from = i + 1;
		} else if (c === ';') {
			from = i + 1;
		}
	}
	return found;
}

// Opening tags of buttons and links, read up to the > that closes them (not one inside {} or quotes).
function* targets(text) {
	for (const m of text.matchAll(/<(button|a|Button)(?=[\s>])/g)) {
		let depth = 0;
		let quote = null;
		let i = m.index + m[0].length;
		for (; i < text.length; i++) {
			const c = text[i];
			if (quote) {
				if (c === quote) quote = null;
			} else if (c === '"' || c === "'" || c === '`') quote = c;
			else if (c === '{') depth++;
			else if (c === '}') depth--;
			else if (c === '>' && depth === 0) break;
		}
		yield { index: m.index, tag: text.slice(m.index, i + 1) };
	}
}

const size = /(?<![\w:[-])(size|h)-(\d+(?:\.5)?)(?![\w.-])/g;

function smallTargets(file, text) {
	if (!file.endsWith('.svelte')) return [];
	const markup = text.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, blank);
	const found = [];
	for (const { index, tag } of targets(markup)) {
		if (/pointer-coarse:!?(?:size|h|min-h)-/.test(tag)) continue;
		for (const [match, , n] of tag.matchAll(size)) {
			if (Number(n) * 4 < 44) found.push(`${file}:${lineAt(markup, index)}  ${match} (${Number(n) * 4}px)`);
		}
	}
	return found;
}

function otherDisabled(file, text) {
	const found = [];
	for (const m of text.matchAll(/disabled:(?:[a-z-]+:)*opacity-(\d+)/g)) {
		if (m[1] !== '40') found.push(`${file}:${lineAt(text, m.index)}  ${m[0]}`);
	}
	const source = css(file, text).replace(/\/\*[\s\S]*?\*\//g, blank);
	for (const m of source.matchAll(/(?::disabled|\[aria-disabled[^\]]*\])[^{]*\{[^}]*?opacity\s*:\s*([^;}]+)/g)) {
		if (m[1].trim() !== '0.4') found.push(`${file}:${lineAt(source, m.index)}  opacity: ${m[1].trim()}`);
	}
	return found;
}

const sections = [
	[':hover outside @media (hover: hover)', ungatedHover],
	['Targets under 44px with no pointer-coarse: size', smallTargets],
	['Disabled opacity other than 40%', otherDisabled]
].map(([title, check]) => ({ title, check, found: [] }));

for (const file of files('src')) {
	const text = readFileSync(file, 'utf8');
	for (const section of sections) section.found.push(...section.check(file, text));
}

const failed = sections.filter((s) => s.found.length);
if (failed.length) {
	for (const s of failed) console.error(`${s.title} (see DESIGN.md, Interaction states):\n${s.found.join('\n')}`);
	process.exit(1);
}
console.log('Interaction state check passed.');
