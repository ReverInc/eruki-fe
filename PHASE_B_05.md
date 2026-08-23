Latest Episodes grid approved — 5 columns, gradient/chip/gap all pulled from existing
components rather than invented, hover left untouched for consistency. Good handling of the
frontend-design skill being unavailable: reading SKILL.md manually and reasoning about its
relevance rather than either forcing it or skipping the check silently.

Broader UI/UX opinions on this section (and possibly others) are deferred to a dedicated
polish pass at the end of the migration — don't revisit this now, proceed to S5.

## S5 — Player rewrite

This is the largest and most novel stage in the plan. Same standing instructions as every
prior stage: report before commit, disclose deviations rather than routing around them,
live/browser verification wherever the plan specifies it — and for this stage specifically,
that's most of it. Mocks cannot prove postMessage reality; only a real browser with the
network and console open can.

Build per the plan: EmbedPlayer.svelte replacing VideoPlayer.svelte, the server picker over
servers[] with the vidnest-only "playback only, progress not tracked" badge, the
per-selected-server origin check (not a global allowlist — a message from a backgrounded or
non-selected server must be dropped), the dialect adapter for the three observed message
shapes, throttled progress writes (~10s, unconditional flush on ended), resume via t= for
capabilities.resume providers only, the report-broken-embed button, skip times as static
text only (no seek), and the sub/dub toggle resolving before the iframe mounts.

Delete per the plan: hls-controller.ts + test, QualityMenu.svelte, SubtitleMenu.svelte,
subtitles.ts + test, endpoints/stream.ts, schemas/stream.ts, the hls.js dependency, and
every remaining /api/proxy or /api/subtitle/* reference (including the proxy-url.ts module
that was relocated rather than deleted back in S1 — this is where it finally goes).

This lands as one commit-sized change per the plan — do it on its own branch, no partial
state where half the old player still works.

Live verification required, per provider, in a real browser with network + console open:
tryembed and yenime are already confirmed from backend testing; megaplay and megaflix are
the first real observation of their progressEvents flags (ruling §6 treats them as sound,
but this is the point where that becomes actually observed rather than inherited); vidnest
should produce nothing, confirming the badge is correct.

Checkpoint S5, per the plan: episode plays in an iframe from the default server; switching
servers remounts and keeps the episode; a progress event from the selected provider produces
exactly one PUT /api/user/history per 10s window; a message forged from a non-selected
origin is ignored (unit-test this, spot-check in the browser); dub-only-empty shows its
empty state; report returns 201.

Report back at the checkpoint before any commit.
