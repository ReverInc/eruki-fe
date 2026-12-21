import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const searchAnime = vi.fn();
vi.mock("#lib/api/endpoints/anime.ts", () => ({
  searchAnime: (...args: unknown[]) => searchAnime(...args),
  DEFAULT_SORT: "SEARCH_MATCH",
}));

const { queryChanged, search } = await import("./search.svelte.ts");

const titled = (id: number, name: string) => ({ id, title: { romaji: name } });

async function type(q: string) {
  search.query = q;
  queryChanged();
}

describe("header search", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("window", { fetch: vi.fn() });
    searchAnime.mockReset();
    search.query = "";
    queryChanged();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("reports a search as pending from the first keystroke", async () => {
    searchAnime.mockResolvedValue({ items: [titled(1, "Frieren")] });
    await type("fr");
    expect(search.loading).toBe(true);
    expect(searchAnime).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(250);
    expect(search.loading).toBe(false);
    expect(search.results).toHaveLength(1);
  });

  it("keeps titles while the query narrows and drops them for a new query", async () => {
    searchAnime.mockResolvedValue({ items: [titled(1, "Frieren")] });
    await type("frie");
    await vi.advanceTimersByTimeAsync(250);
    await type("frieren");
    expect(search.results).toHaveLength(1);
    await type("one piece");
    expect(search.results).toHaveLength(0);
    expect(search.loading).toBe(true);
  });
});
