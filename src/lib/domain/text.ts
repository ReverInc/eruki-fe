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
