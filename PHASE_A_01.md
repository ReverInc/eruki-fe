Phase A audit reviewed and approved. Repo structure anomaly (src/ vs static/src/) has been
fixed on your end — confirm before starting that `pnpm build` / `pnpm dev` actually run
clean now; don't assume it from the audit's note.

All six open questions from §8 are resolved below. This is the ruling set for Phase B —
don't re-derive these, build against them.

## 1. Home page — redesigned, not a straight port of the old 6 rails

The old rail set (defined by server-side sort+status filters that no longer exist) is
replaced entirely with a simpler layout that needs no backend changes:

- **Hero** — `GET /api/anime/trending?perPage=10`, capped at 10.
- **Continue Watching** — `GET /api/user/continue`. Signed-in only; show a sign-in CTA in
  its place for anonymous visitors, don't just hide the section silently.
- **Latest/New Episodes** — built from `GET /api/anime/schedule` with a *backward-looking*
  window (e.g. `from = now - 7d, to = now`), sorted by `airingAt` descending client-side,
  sliced to the top 15. If 7 days doesn't yield 15 in a low-season period, widen to 14 days
  as a fixed fallback — don't build adaptive/expanding-window logic for this.
- **Weekly Schedule** — unchanged from what exists today: `GET /api/anime/schedule?from=now&to=now+7d`.
- **Right sidebar: "Popular this Season"** — `GET /api/anime/seasonal` (season/year computed
  same as the existing seasonal browse page). New section, no prior equivalent.

Nothing here requires a backend change. Verify the schedule response's 250-item cap doesn't
bind at either window width you use (it won't at 7-14 days, but confirm rather than assume).

## 2. History — hybrid, not server-authoritative

- **Continue Watching rail**: fully server-backed via `/api/user/continue` (see above).
- **Full history view** (if one exists in this frontend): keep `local-history.ts` as the
  source of truth for title/cover display on the current device. The server round-trip
  (`PUT /api/user/history`) still fires for cross-device continuity, but rendering does not
  depend on server hydration. A history row for an anime never opened on this device may
  show as unresolved/placeholder — that's an accepted, honest degradation, not a bug to
  route around.

## 3. Player — full rewrite around an iframe host, no in-player control survives

Confirmed: the `<video>` element lives inside the provider's iframe, on their origin. We
have zero DOM access to it. Everything that manipulated `hls.js` or a `<video>` element
directly is gone:

- Delete: `hls-controller.ts`, `QualityMenu.svelte`, `SubtitleMenu.svelte`, `subtitles.ts`
  and their tests, the `hls.js` dependency, `proxyUrl`, and all `/api/subtitle/*` /
  `/api/quality/resolve` call sites, per audit §2.1.
- Keyboard shortcuts that acted on the video element (space, arrows, m) are gone. Shortcuts
  that act on our own container (f = fullscreen, t = theater) still work — they never
  touched the video element.
- Rebuild around: iframe mount from `/api/embeds`, server picker with capability badges,
  a `message` listener with **per-selected-server origin checking** (not a global
  allowlist — api.md / research doc 03's dialect table is the source of truth), a dialect
  adapter for the three observed message shapes, throttled progress writes (~10s, plus an
  unconditional flush on `ended`), resume via the `t=` param (only for providers with
  `capabilities.resume`), and a report-broken-embed button wired to `POST /api/report`.
- Skip-times UI and autonext are **out of scope for this pass** — display skip intervals as
  static text if you want (e.g. "Intro: 0:04–2:33"), not as an actionable seek button, until
  there's a confirmed inbound-command contract with providers. Don't build seek-on-click
  against an assumption that hasn't been verified.
- Need a real empty-state for "zero servers available" — the old single-stream model never
  needed one.

## 4. Sub/dub — provider-selection layer, not in-player track switching

The toggle stays in the UI, but its job changes: selecting dub changes which `category` is
sent to `GET /api/embeds`, which changes both the provider list and the URLs returned —
some providers drop out entirely under `category=dub`. This selection must happen **before**
the iframe is mounted, since it determines which iframe gets mounted. If a category choice
empties the provider list, show an explicit empty state ("Dub not available for this
episode") — never silently fall back to sub without telling the user.

## 5. Watchlist — deferred, not part of this migration

Confirmed out of scope. Don't touch the `/api/user/watchlist*` routes in Phase B. Track it
as a follow-up after this migration ships.

## 6. Provider trust badge — vidnest specifically, not megaplay/megaflix

Only `vidnest` gets a "playback only, progress not tracked" badge in the server picker —
its `origin: null` is a structural, permanent condition (unverifiable by design, not
"not yet verified"). `megaplay` and `megaflix` have confirmed origins and
`progressEvents: true`; their live behavior wasn't exercised in backend testing only
because autoplay was blocked in that test environment, not because their capability flags
are in doubt. Do not badge them — that would misrepresent a config that's expected to work.
`tryembed` and `yenime` are fully confirmed via live measurement, no badge needed either.

## What Phase B actually is: a staged migration plan, not code yet

Given the scope here (~1,400 lines breaking or rewritten, touching ~35 files for
shape-changes alone, per audit §7), draft a staged plan — checkpoints, dependency order,
what's tested at each stage — the same way the backend's Phase 2 plan was structured.
Don't start implementing yet.

Suggested shape to consider (your call on the actual breakdown): schema/transport layer
first (list envelope, Anime object rename, error envelope — the mechanical, low-risk shape
changes that unblock everything else), then auth (drop social sign-in, fix error body
path), then the new home page layout, then user routes (favorites verb change, history
hybrid, continue-watching), and the player last, since it's the largest and most novel
piece and benefits from everything else already being stable.

For each stage, call out: what breaks first (so nothing is silently half-migrated), what
needs a test rewrite vs. new tests, and where runtime verification against the live
eruki-be backend is necessary rather than mocked — the two silent-failure findings from the
audit (§3.3's dropped filter params, §3.8's unhydrated history) are exactly the class of bug
that only shows up live, not in a mocked test.

STOP after the plan is drafted. Report back for review before any implementation starts.
