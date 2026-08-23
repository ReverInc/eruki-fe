Quick design fix before starting S5 — presentation only, no data/API changes.

## Latest Episodes section — switch from list to poster grid

Current implementation renders this section as a long vertical list (thumbnail-left,
title-middle, episode/time-right). Replace with a responsive poster-card grid instead,
consistent with the Hero carousel's existing card style, not a new visual language.

Layout: grid, ~6 columns desktop, degrading to 3-4 on tablet, 2 on mobile. Each card:
poster image as background (anime.coverImage — already in the data, no new fetch), episode
number badge top-left overlay, air time bottom-right overlay, title below the poster
(2-line clamp).

Before building anything new: check whether PosterCard.svelte (already used in the Hero
rail, with the same episode-badge/time-overlay pattern visible there) can be reused
directly for this grid instead of extending ListRowCard.svelte or building a third card
variant. If PosterCard already supports what's needed, this should be a small change —
swap component + grid wrapper — not new component work.

No data contract changes: the underlying getSchedule call and the 15-item
descending-sort logic from S4 stay exactly as they are. This is purely how those 15 items
are rendered.

Verify: renders correctly at desktop/tablet/mobile widths, links still resolve to
/watch/{id}/{slug}?ep={n}&cat=sub as before, no change to the data fetching or sort logic.

Report back, then proceed to S5 (player) as planned.
