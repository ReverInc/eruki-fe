import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { setEnv } from "../../test/env-stub.ts";
import { ApiError, apiGet, apiSend } from "./client";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function textResponse(body: string, status: number): Response {
  return new Response(body, { status });
}

const Schema = z.object({ ok: z.boolean() });

describe("apiGet", () => {
  it("joins base and path, parses success JSON", async () => {
    const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    const result = await apiGet(
      { fetch: fetchStub, base: "http://api.test" },
      "/api/anime/1",
      Schema,
    );
    expect(fetchStub).toHaveBeenCalledWith(
      "http://api.test/api/anime/1",
      undefined,
    );
    expect(result).toEqual({ ok: true });
  });

  it("falls back to http://localhost:3000 when no base given", async () => {
    const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    await apiGet({ fetch: fetchStub }, "/api/anime/1", Schema);
    expect(fetchStub).toHaveBeenCalledWith(
      "http://localhost:3000/api/anime/1",
      undefined,
    );
  });

  it("passes init through untouched", async () => {
    const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    await apiGet(
      { fetch: fetchStub, base: "http://api.test" },
      "/api/anime/trending",
      Schema,
      {
        init: { headers: { "x-test": "1" } },
      },
    );
    expect(fetchStub).toHaveBeenCalledWith(
      "http://api.test/api/anime/trending",
      {
        headers: { "x-test": "1" },
      },
    );
  });

  it("throws ApiError carrying the envelope code on 404", async () => {
    const fetchStub = vi
      .fn()
      .mockResolvedValue(
        jsonResponse(
          { error: { code: "NOT_FOUND", message: "anime 999 not found" } },
          404,
        ),
      );
    await expect(
      apiGet(
        { fetch: fetchStub, base: "http://api.test" },
        "/api/anime/999",
        Schema,
      ),
    ).rejects.toMatchObject({
      status: 404,
      code: "NOT_FOUND",
      body: { error: { code: "NOT_FOUND", message: "anime 999 not found" } },
    });
  });

  it("leaves code null for a body whose code is not enveloped", async () => {
    const fetchStub = vi
      .fn()
      .mockResolvedValue(
        jsonResponse(
          { message: "Too many requests", code: "RATE_LIMITED" },
          429,
        ),
      );
    try {
      await apiGet(
        { fetch: fetchStub, base: "http://api.test" },
        "/api/anime/1",
        Schema,
      );
      throw new Error("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).code).toBeNull();
      expect((err as ApiError).status).toBe(429);
    }
  });

  it("throws ApiError as instanceof ApiError for a non-JSON body", async () => {
    const fetchStub = vi
      .fn()
      .mockResolvedValue(textResponse("Bad Gateway", 502));
    try {
      await apiGet(
        { fetch: fetchStub, base: "http://api.test" },
        "/api/anime/trending",
        Schema,
      );
      throw new Error("should have thrown");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).status).toBe(502);
      expect((err as ApiError).body).toBe("Bad Gateway");
      expect((err as ApiError).code).toBeNull();
    }
  });
});

describe("fetch binding", () => {
  it("calls ctx.fetch without ctx as `this`, so window.fetch does not throw", async () => {
    setEnv({ PUBLIC_API_BASE: "https://api.test" });
    const seen: unknown[] = [];
    const fetch = vi.fn(function (this: unknown) {
      seen.push(this);
      return Promise.resolve(new Response('{"ok":true}'));
    });
    const ctx = { fetch: fetch as unknown as typeof globalThis.fetch };
    await apiGet(ctx, "/x", z.object({ ok: z.boolean() }));
    expect(seen[0]).not.toBe(ctx);
    setEnv({});
  });
});

describe("resolveBase", () => {
  // The suite stubs $app/env with dev = true, which is the dev path.
  it("falls back to localhost in dev when PUBLIC_API_BASE is unset", async () => {
    const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    await apiGet({ fetch: fetchStub }, "/api/anime/1", Schema);
    expect(fetchStub).toHaveBeenCalledWith(
      "http://localhost:3000/api/anime/1",
      undefined,
    );
  });

  it("prefers an explicit ctx.base over everything else", async () => {
    const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    await apiGet(
      { fetch: fetchStub, base: "https://eruki-api.walver.dev" },
      "/api/anime/1",
      Schema,
    );
    expect(fetchStub).toHaveBeenCalledWith(
      "https://eruki-api.walver.dev/api/anime/1",
      undefined,
    );
  });

  it("uses PUBLIC_API_BASE when it is set", async () => {
    setEnv({ PUBLIC_API_BASE: "https://eruki-api.walver.dev" });
    const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    try {
      await apiGet({ fetch: fetchStub }, "/api/anime/1", Schema);
      expect(fetchStub).toHaveBeenCalledWith(
        "https://eruki-api.walver.dev/api/anime/1",
        undefined,
      );
    } finally {
      setEnv({});
    }
  });
});

describe("apiSend", () => {
  // Nothing the client sends needs a cookie, so none is sent.
  it("sends a JSON body without credentials", async () => {
    const fetchStub = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    await apiSend(
      { fetch: fetchStub, base: "http://api.test" },
      "/api/report",
      Schema,
      {
        method: "POST",
        body: { animeId: 1, episode: 2 },
      },
    );
    expect(fetchStub).toHaveBeenCalledWith("http://api.test/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ animeId: 1, episode: 2 }),
    });
  });

  it("throws ApiError with the envelope code on non-2xx", async () => {
    const fetchStub = vi
      .fn()
      .mockResolvedValue(
        jsonResponse(
          { error: { code: "RATE_LIMITED", message: "Too many requests" } },
          429,
        ),
      );
    await expect(
      apiSend(
        { fetch: fetchStub, base: "http://api.test" },
        "/api/report",
        Schema,
        {
          method: "POST",
          body: {},
        },
      ),
    ).rejects.toMatchObject({ status: 429, code: "RATE_LIMITED" });
  });
});
