S1 reviewed and approved. Checkpoint verification (test counts, live parses, dev render
check, final greps) is sufficient sign-off on its own — no separate progress ledger needed
for a single-implementer stage like this one.

Good catch adding the source: mixed / filler: null live verification beyond what the
checkpoint asked for — that's exactly the case a jikan-only fixture can't produce.

## Deviations — five approved as reasoned, one ruled on

1. proxyUrl moved, not deleted — approved. Correct read of the checkpoint's intent given the
   still-live hls.js player.
2. getAnimeDetail/getEpisodes added but not wired — approved. Right call not to pull S4
   forward.
3. Home rails deleted early — approved. Forced by the getTrending signature narrowing;
   the alternative was shipping the exact §3.3 bug this stage exists to prevent.
5. Compile-forced mechanical touches — approved, no action needed.
6. autoView nullability fix, test-first — approved, correct TDD order.

## Ruling on #4 — search/browse filter model

Approved, with three things made explicit so there's no ambiguity going into later stages:

- status is removed from the UI entirely, not disabled. There's no path to it working again,
  so the control should disappear, not sit there looking functional while doing nothing.
- Search mode: sort and format active; season/year hidden or disabled.
- Browse/seasonal mode: season and year active, always sent together, never one without the
  other; sort and format hidden or disabled.

Same principle as everywhere else in this project: a capability the backend can't fulfill
gets removed visibly, never left present but silently inert.

## Note for S4

Since the home-rail deletion already happened in S1, don't re-report it as S4 work when that
stage lands — just note S4's starting point is "hero + continue + schedule" and describe
what's added from there.

## Next

Proceed to S2 (auth). Same standing instructions: report before commit, disclose any
deviation or plan defect rather than working around it quietly, live verification for the
error-dialect distinction as the plan specifies. Report back at the S2 checkpoint.
