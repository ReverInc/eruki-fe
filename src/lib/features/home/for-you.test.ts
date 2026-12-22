import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HistoryEntry } from '#lib/domain/progress.ts';
import type { SavedTitle } from '#lib/features/library/saved.svelte.ts';
import type { Suggestion } from '#lib/api/schemas/anime.ts';

const getSuggestions = vi.hoisted(() => vi.fn());
vi.mock('#lib/api/endpoints/anime.ts', () => ({ getSuggestions }));
const { libraryIds, loadForYou } = await import('./for-you.ts');

const watched = (animeId: number, watchedAt: string) => ({ animeId, watchedAt }) as HistoryEntry;
const kept = (animeId: number, savedAt: string) => ({ animeId, savedAt }) as SavedTitle;
const title = (id: number) => ({ romaji: `T${id}`, english: null, native: null });
const pick = (id: number, because = 1): Suggestion => ({
	anime: { id, title: title(id), coverImage: null, coverColor: null },
	because: { id: because, title: title(because) }
});
const shown = (items: Suggestion[]) => items.map((s) => s.anime.id);

const T0 = Date.UTC(2026, 11, 1);
beforeEach(() => {
	const m = new Map<string, string>();
	vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v) });
	vi.stubGlobal('window', { fetch: vi.fn() });
	vi.useFakeTimers({ now: T0 });
	getSuggestions.mockReset();
	return () => vi.useRealTimers();
});

it('libraryIds puts the latest touched title first, once', () => {
	expect(libraryIds([watched(1, '2026-12-03T00:00:00Z'), watched(2, '2026-12-01T00:00:00Z')], [kept(3, '2026-12-02T00:00:00Z'), kept(1, '2026-11-01T00:00:00Z')])).toEqual([1, 3, 2]);
});

describe('loadForYou', () => {
	it('asks nothing for an empty library', async () => {
		expect(await loadForYou([])).toEqual([]);
		expect(getSuggestions).not.toHaveBeenCalled();
	});
	const row = (from: number, because = 1) => ({ items: [0, 1, 2, 3, 4].map((i) => pick(from + i, because)) });

	it('asks once, then answers from this browser for six hours', async () => {
		getSuggestions.mockResolvedValue(row(10));
		expect(shown(await loadForYou([1]))).toEqual([10, 11, 12, 13, 14]);
		expect(shown(await loadForYou([1]))).toEqual([10, 11, 12, 13, 14]);
		expect(getSuggestions).toHaveBeenCalledTimes(1);
		vi.setSystemTime(T0 + 7 * 3600_000);
		await loadForYou([1]);
		expect(getSuggestions).toHaveBeenCalledTimes(2);
	});
	it('keeps the row as it was when the library changed, without titles now in it', async () => {
		getSuggestions.mockResolvedValueOnce(row(10)).mockResolvedValueOnce(row(20));
		await loadForYou([1]);
		expect(shown(await loadForYou([10, 1]))).toEqual([11, 12, 13, 14]);
		expect(shown(await loadForYou([10, 1]))).toEqual([20, 21, 22, 23, 24]);
	});
	it('waits for the new answer when too few of the old picks still hold', async () => {
		getSuggestions.mockResolvedValueOnce(row(10, 2)).mockResolvedValueOnce(row(20));
		await loadForYou([1, 2]);
		expect(shown(await loadForYou([1]))).toEqual([20, 21, 22, 23, 24]);
	});
	it('is empty when only a few titles come back', async () => {
		getSuggestions.mockResolvedValue({ items: [pick(10)] });
		expect(await loadForYou([1])).toEqual([]);
	});
	it('is empty, not broken, when the API fails', async () => {
		getSuggestions.mockRejectedValue(new Error('404'));
		expect(await loadForYou([1])).toEqual([]);
	});
});
