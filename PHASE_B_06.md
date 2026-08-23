Backend confirmed shipped and verified — 4 servers on sub, 3 on dub, vidnest gone, provisional
field present and correctly typed, airing field confirmed not leaking. All three commits
approved as landed.

## Two things to handle before/during S6

1. **provisional: true needs a UI state.** When present, the episode list is numbered
   placeholders from a transient upstream failure, not real data — it usually self-corrects
   within about a minute. Render this as "still loading" rather than a bare numbered episode
   list, consistent with how filler: null is already never coerced to a false state. Check
   both the info page and watch page's episode list rendering.

2. **Some episode requests will now 502 that previously silently returned placeholder rows.**
   This is the fix working as intended — a real, intermittent Jikan failure that used to get
   cached as fact for 12 hours now surfaces honestly and usually clears on retry shortly
   after. If the episode-fetch error handling doesn't already have a retry affordance
   ("Couldn't load episodes, try again"), this is a good time to add one rather than treating
   every episode-fetch failure as equally terminal.

Restart the dev server (or confirm it's already in watch mode) to pick up the backend
changes — the backend session verified independently on port 3100 to avoid touching whatever
is running on 3000 for this session.

## Next

Confirm live: GET /api/embeds now returns 4 servers for sub, 3 for dub in this frontend's
own requests too (not just the backend's own check). Then proceed to S6 (cleanup, e2e, live
sign-off) as planned — hls.js removal, e2e rewrite for the embed model, the /watch deep-link
scenario, and the full live walkthrough.

Report back at the S6 checkpoint.
