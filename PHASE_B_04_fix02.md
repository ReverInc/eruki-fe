Two follow-ups on the Latest Episodes grid before moving to S5.

## 1. Column count — 5, not 6

6 columns makes the cards feel cramped and the titles clip too aggressively. Switch to 5
columns at the desktop breakpoint (lg:grid-cols-5 or equivalent), keep the existing
mobile/tablet steps unless 5 changes what looks right there too — check and adjust if so.

## 2. Visual polish — current version reads as too plain

The grid works functionally but looks like an unstyled image grid rather than a finished
UI. Before touching anything, consult whatever frontend design skill/guide is available in
this environment (design tokens, spacing scale, existing conventions this project already
uses elsewhere) rather than improvising from scratch — the goal is consistency with the
rest of the app, not a new visual language for one section.

Things worth considering, but let the design skill and existing patterns in this codebase
guide the actual execution rather than treating this as a fixed spec:
- A gradient overlay (transparent to dark) at the bottom of each poster so the time overlay
  and title have reliable contrast regardless of the underlying image
- A hover state (subtle scale or border treatment) consistent with how other cards in this
  app handle hover (check PosterCard's existing hover-play-icon behavior and stay
  consistent with it rather than inventing a different interaction)
- Comfortable spacing between cards — check against the gap values already used elsewhere
  in the grid system

## cat=sub question — confirmed, no change needed

Keep ?ep={n} without cat=sub, as implemented. Preserving the viewer's persisted category
preference is the right call — good catch flagging that rather than following the doc
literally.

Verify at the same three widths as before (desktop/tablet/mobile), confirm no horizontal
overflow, and take viewport-scoped screenshots (not full-page) to avoid the sticky-header
artifact from last time.

Report back, then proceed to S5.
