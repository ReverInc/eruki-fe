Two things needed before S5 gets full sign-off.

## 1. Resend the corrupted sections of the report

Your last report had paste corruption in two places — the "flash of No servers available"
fix (cut off mid-sentence at "so loadin...") and the throttle-instrumentation explanation
(cut off at "showed one instance a..."). Please resend both sections in full so nothing
gets lost to a copy-paste artifact.

## 2. Security issue — vidnest opened an AliExpress popup on click

This isn't a progress-tracking gap, it's a trust/security issue: a third-party iframe
should never be able to trigger navigation or open a popup outside our control. The plan
said sandbox/allow attributes would be "decided explicitly" — the report didn't say what
value was actually used, and this incident suggests allow-popups (or an equivalent
permission) is present when it shouldn't be, or the sandbox isn't as restrictive as
intended.

Required before proceeding to S6:

- Report the exact `sandbox` attribute value currently set on the embed iframe.
- Remove `allow-popups` if present. Prefer something like
  `sandbox="allow-scripts allow-same-origin"` — no allow-popups, no allow-top-navigation —
  and accept that any provider feature depending on those permissions (e.g. a provider's own
  fullscreen or popup-based UI) may stop working. That trade-off is the right one; a
  provider losing a convenience feature is fine, a provider redirecting the user or opening
  ads is not.
- Re-verify live, specifically on vidnest since that's where this was observed: clicking
  anywhere inside the iframe does not open a new tab, does not navigate the top-level page,
  and does not trigger any popup. Check the other four providers too while you're at it,
  in case the same gap exists there and just hasn't been triggered yet.
- If tightening the sandbox breaks something a provider actually needs to function (not
  just a nice-to-have), report that specifically rather than loosening the sandbox back —
  come back for a ruling instead of trading security for functionality on your own.

## Also, for the backlog (not blocking)

Log both S5 findings that are backend-side, not frontend fixes, in eruki-be's
docs/backlog.md: the duplicate /api/skip fetch (cacheable GET observed twice per load) and
One Piece's episode list returning empty from /api/anime/:id/episodes despite 1100+
episodes existing — that one in particular sounds like a real edge case worth a backend
look, not just a curiosity.

## Everything else in the S5 report — approved

The five passing checkpoint conditions, the durationSeconds: 0 fix, the throttle
self-correction discipline (instrument before "fixing"), deviations 1 and 3, and the
honest disclosure that deviation 2's dub-empty verification was stubbed rather than
natural — all approved as reported, no changes needed there.

megaplay/megaflix being down at their own origin (410/521) is accepted as environmental,
not a frontend issue. Their progressEvents: true flags stay un-badged per ruling §6; worth
a retry when they're back up, not a blocker now.

Report back once the sandbox fix is verified and the corrupted sections are resent, then
we'll close out S5 properly before S6.
