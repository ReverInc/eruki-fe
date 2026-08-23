S5 report reviewed in full, including the resent sections. Both are clear — the loading-flag
fix and the throttle instrumentation discipline (measure before "fixing," confirmed no bug
existed) are both approved as described.

## Sandbox — approved, and the disclosure matters more than the fix

sandbox="allow-scripts allow-same-origin" verified correct across all five providers, with
the allow-same-origin reasoning (keeps event.origin resolving to the real provider domain
rather than "null," which is load-bearing for the origin check) properly understood, not
just copied from the instruction.

The transparency here — naming the undocumented implicit decision as the actual root cause,
rather than just reporting the fix — is exactly the standard this project has held
throughout. Appreciated.

## Ruling — drop vidnest, but at the backend, not with a frontend filter

Agreed: keep the sandbox, do not carve out an exception for vidnest. It contributes zero
progress tracking, actively opened a malicious popup the moment it had the access it wanted,
and refuses to play at all once properly sandboxed. There's nothing to trade for.

Correction to how this gets implemented, though: don't filter vidnest out in the frontend.
The backend's provider registry (src/config/providers.ts) was specifically designed to be
edited server-side without a frontend redeploy — this is exactly the case it exists for.
I'll dispatch a separate instruction to the backend session to disable vidnest there. Once
that lands, /api/embeds stops returning it entirely and this frontend needs no special-case
logic at all — the picker and empty-state handling you already built work unchanged with a
four-server response.

For now: leave the frontend as-is (no vidnest-specific removal code), and confirm once the
backend change ships that a live /api/embeds call returns four servers, not five, with no
frontend changes required to reflect it.

## Backlog priority — elevate the One Piece finding

The Jikan rate-limit cascade during episode top-up isn't a One Piece-specific curiosity —
it's a direct consequence of Checkpoint 3's Ruling 2 (top up short episode lists to the
aired count) and will affect every long-running series, not just one. Flag this at higher
priority in eruki-be's backlog than a routine item — it likely needs a bound on how many
pages get fetched per top-up, or backoff/retry, rather than being left as-is. I'll raise
this specifically when I write the backend instruction for the vidnest change.

The duplicate /api/skip fetch logged as probably browser/dev-tool behavior rather than
application code — fine as a low-priority backlog note, no further action needed now.

## Next

S5 is otherwise fully approved. Hold here — don't start S6 yet. Once the backend vidnest
change ships and you've confirmed the four-server response live, report back and S6 can
start.
