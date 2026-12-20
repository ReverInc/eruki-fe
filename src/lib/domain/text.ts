const ENTITIES: Record<string, string> = {
	'&amp;': '&',
	'&lt;': '<',
	'&gt;': '>',
	'&quot;': '"',
	'&#039;': "'"
};

export function stripHtml(html: string | null | undefined): string {
	if (!html) return '';
	return html
		.replace(/<br\s*\/?>/gi, ' ')
		.replace(/<[^>]*>/g, '')
		.replace(/&amp;|&lt;|&gt;|&quot;|&#039;/g, (match) => ENTITIES[match])
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * A one-line summary for a `<meta name="description">` or an Open Graph card.
 *
 * Truncation lands on a word boundary and appends an ellipsis, because a
 * description cut mid-word is how a share card announces it was generated
 * carelessly. 160 characters is where Google stops rendering one.
 */
export function metaDescription(text: string | null | undefined, max = 160): string {
	const clean = stripHtml(text);
	if (clean.length <= max) return clean;

	const budget = max - 1; // the ellipsis costs one character
	const slice = clean.slice(0, budget);

	// When the next character is whitespace the slice already ends on a whole
	// word, so walking back to the previous space would drop a word for nothing.
	if (/\s/.test(clean.charAt(budget))) return `${slice.trimEnd()}…`;

	const lastSpace = slice.lastIndexOf(' ');
	return `${(lastSpace > budget / 2 ? slice.slice(0, lastSpace) : slice).trimEnd()}…`;
}

const COUNT_FMT = new Intl.NumberFormat('en-GB');

/** A quantity with grouped thousands: 1150 -> "1,150". Not for IDs like episode numbers. */
export function formatCount(n: number): string {
	return COUNT_FMT.format(n);
}
