The Eruki backend (eruki-be) has been rebuilt from scratch and is now live and stable —
26 tasks, 7 checkpoints, 35 commits, fully tested. This frontend (this repo) was built
against the OLD backend's contract and needs to be migrated to the new one. This is a
deliberate breaking change on the backend side, not an accident to work around.

## Source of truth

~/projects/work/eruki-be/docs/api.md — the new backend's complete API contract. Read this
in full before touching any frontend code.

~/projects/work/eruki-be/docs/backlog.md — known limitations on the new backend that affect
frontend behavior. Relevant ones to be aware of going in: three of the five embed providers
have unverified progress-tracking (research-inherited flags, not measured); watchlist and
favorites cap at 100 rows with no pagination; /api/anime/schedule does not validate
to > from server-side, so don't rely on the server to reject a malformed window.

## The single biggest change — video playback

The old backend resolved and proxied HLS streams server-side (/api/proxy,
/api/quality/resolve, /api/subtitle/id). All three are gone, with no replacement — this
was a deliberate architectural decision, not an oversight. If this frontend's player is
built around hls.js consuming a proxied stream, that entire approach is dead.

The new model: GET /api/embeds returns resolved iframe URLs for up to five third-party
providers, each with capability flags (resume support via a `t=` param, progress-event
support, dub availability). The frontend is expected to:
- embed an <iframe> pointed at the resolved URL
- listen for postMessage progress events (the dialect and origin-checking contract is
  documented in docs/api.md — read it carefully, providers differ)
- call the resume/progress endpoint itself based on those events
- degrade visibly when a provider doesn't support resume or progress (this is documented
  as inherent to the embed model, not a bug to work around)

If this frontend has a custom hls.js player component with subtitle styling, quality
selection, etc., expect to lose direct control over those — that trade-off was accepted
explicitly when the backend adopted the embed model.

## Phase A — Audit only, no code changes

Enumerate every file, API client function, store, or service in this frontend that talks
to the old backend. Pay particular attention to:
- the player component and anything related to streaming/proxy/quality/subtitles
- anime metadata fetching (list pages, detail pages, search)
- watchlist / favorites / history
- auth / session handling
- anything else that calls the backend at all

For each call site, diff against docs/api.md and classify it:
- **breaking** — the old endpoint is gone, no equivalent exists (the video proxy family)
- **shape-change** — an equivalent endpoint exists but the request/response shape differs
- **new-capability** — something the new backend offers that the old one didn't
  (skip-times, the embed registry with capability flags, the negative-cached AniList↔MAL
  map, etc.)
- **unchanged** — genuinely identical, if anything is

Produce a structured audit document (not code changes) covering every call site found.

STOP after this audit. Report back for review before any migration plan is drafted.
