---
name: Eruki
description: A dark, chip-dense anime catalogue where the artwork is the only color and the interface is hairlines and readouts.
colors:
  periwinkle-signal: "#b5a8ff"
  periwinkle-signal-wash: "rgba(181, 168, 255, 0.1)"
  periwinkle-signal-hold: "rgba(181, 168, 255, 0.25)"
  on-signal: "#0a0d11"
  deep-slate: "#0a0d11"
  slate-surface: "#11151b"
  raised-slate: "#151b23"
  highest-slate: "#1e252e"
  slate-white: "#e9ecf1"
  slate-secondary: "#a8b0bc"
  slate-muted: "#7a8494"
  status-airing: "#7ddb84"
  status-finished: "#5ba8e8"
  status-upcoming: "#e8b45b"
  status-dropped: "#e86b6b"
typography:
  display:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, Noto Sans JP, sans-serif"
    fontSize: "clamp(1.25rem, 5vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, Noto Sans JP, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "normal"
  title:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, Noto Sans JP, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "normal"
  body:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, Noto Sans JP, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  label:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, Noto Sans JP, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "normal"
  meta:
    fontFamily: "Geist Variable, ui-sans-serif, system-ui, Noto Sans JP, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "normal"
  numeric:
    fontFamily: "Geist Mono Variable, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "normal"
rounded:
  sm: "6px"
  md: "8px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  2xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.periwinkle-signal}"
    textColor: "{colors.on-signal}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.slate-white}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
  button-icon:
    backgroundColor: "transparent"
    textColor: "{colors.slate-white}"
    rounded: "{rounded.md}"
    height: "36px"
    width: "36px"
  chip:
    backgroundColor: "{colors.raised-slate}"
    textColor: "{colors.slate-secondary}"
    typography: "{typography.meta}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
  chip-numeric:
    backgroundColor: "{colors.raised-slate}"
    textColor: "{colors.slate-secondary}"
    typography: "{typography.numeric}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
  input-text:
    backgroundColor: "{colors.raised-slate}"
    textColor: "{colors.slate-white}"
    typography: "{typography.title}"
    rounded: "{rounded.sm}"
    padding: "8px 10px"
  card-poster:
    backgroundColor: "{colors.raised-slate}"
    rounded: "{rounded.md}"
  card-row:
    backgroundColor: "{colors.slate-surface}"
    rounded: "{rounded.md}"
    padding: "8px"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.slate-white}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "44px"
  nav-item-active:
    backgroundColor: "{colors.periwinkle-signal-wash}"
    textColor: "{colors.periwinkle-signal}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "44px"
  episode-tile:
    backgroundColor: "{colors.raised-slate}"
    textColor: "{colors.slate-secondary}"
    typography: "{typography.numeric}"
    rounded: "{rounded.sm}"
  episode-tile-current:
    backgroundColor: "{colors.periwinkle-signal-hold}"
    textColor: "{colors.periwinkle-signal}"
    typography: "{typography.numeric}"
    rounded: "{rounded.sm}"
  toast:
    backgroundColor: "{colors.slate-surface}"
    textColor: "{colors.slate-white}"
    typography: "{typography.title}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
---

# Design System: Eruki

## Overview

**Creative North Star: "The Night Catalogue"**

Eruki is an encyclopedic index browsed at two in the morning. The room is dark and stays dark;
the only real color in the product is the artwork it is cataloguing. Everything the interface
itself contributes is structural: a four-step slate ramp that says how far forward a surface sits,
hairline rules that say where one thing ends and the next begins, and small dense metadata chips
that say what a title actually is. The tone is a reference work kept by an enthusiast — factual,
compressed, never breathless.

The system is deliberately quiet so that the covers can be loud. A poster grid at rest is a field
of artwork on near-black with almost no chrome between the images; the chrome appears the moment
you interact. This is why there is exactly one accent, why status is encoded as a 6px dot rather
than a colored badge, and why raw API enums are always humanized ("Airing", never `RELEASING`) —
the interface's job is to make a large catalogue legible at a glance, not to decorate it.

Density is the aesthetic, not a compromise. Chips, episode counts, scores, air times, and progress
fractions earn their space because they are what the visitor came to compare. The counterweight is
restraint everywhere else: one radius family, one shadow, one transition duration, one accent, and
no ornament that does not encode a fact.

**Key Characteristics:**
- Single dark theme. The slate ramp is the brand; there is no light mode and no theme switcher.
- One accent (Periwinkle Signal), used only for current-state, primary action, and progress.
- Hairline borders over shadows. Depth is tonal, not cast.
- Geist for everything, Geist Mono reserved strictly for numbers.
- Metadata rendered as chips; status rendered as a colored dot; nothing rendered as a raw enum.
- Artwork is the only saturated color on screen.

## Colors

A near-black slate ramp carrying a single cool lavender accent and four functional status hues;
nothing else in the palette is chromatic.

### Primary
- **Periwinkle Signal** (`#b5a8ff`): the only accent in the system. It marks the primary action
  (Watch now, Sign in), the current episode, the active nav item, the progress bar fill, and links
  inside empty states. It is never used as a large fill, never used decoratively, and never joined
  by a second accent.
- **Signal Wash** (`rgba(181,168,255,0.1)`): the low-intensity state tint — active nav row, watched
  episode tile, selected tab. Reads as "this has been touched" rather than "this is live now".
- **Signal Hold** (`rgba(181,168,255,0.25)`): the high-intensity state tint, reserved for the single
  current item in a list (the episode being watched). Exactly one element per view may wear it.
- **On Signal** (`#0a0d11`): text and glyph color on any Periwinkle Signal fill. The accent is light,
  so its foreground is the base slate, never white.

### Neutral
- **Deep Slate** (`#0a0d11`): the page. Also the sticky top bar at 90% opacity with a 12px backdrop
  blur, and the drawer panel.
- **Slate Surface** (`#11151b`): panels, cards that sit on the page, list rows, modals, toasts.
- **Raised Slate** (`#151b23`): chips, inputs, image wells, episode tiles, hover fills — the layer
  that sits on a surface.
- **Highest Slate** (`#1e252e`): the top of the ramp, used only for hover on an element already at
  Raised Slate. There is nothing above it.
- **Slate White** (`#e9ecf1`): primary text, titles, control glyphs.
- **Slate Secondary** (`#a8b0bc`): body copy, chip text, section labels, supporting metadata.
- **Slate Muted** (`#7a8494`): field labels, timestamps, placeholder text, empty-state copy, and the
  italic treatment for a value the product genuinely does not know.

### Tertiary
Status hues are functional signal, not palette. They appear only as a 6px dot, a 3px toast edge, or
a 3px error rule — never as a fill, a badge background, or text.
- **Airing Green** (`#7ddb84`): currently releasing; also the success toast edge.
- **Finished Blue** (`#5ba8e8`): completed run.
- **Upcoming Amber** (`#e8b45b`): not yet released.
- **Dropped Red** (`#e86b6b`): cancelled; also the error toast edge and the inline form-error rule.

### Named Rules

**The One Light Rule.** Periwinkle Signal is the only light in the room. If a second color appears
in the interface layer, it is either a status signal in its 6px dot form or it is a bug. Never
introduce a second accent, a gradient accent, or a per-title dynamic accent.

**The Artwork-Owns-Color Rule.** Saturation belongs to covers and banners. Any interface element
placed over artwork sits in a `rgba(0,0,0,0.5)` well over a bottom-up black gradient so the label
survives a bright poster; it does not tint itself to match the image.

**The Honest Muted Rule.** Slate Muted plus italic is the system's way of saying "unknown". A value
the product cannot resolve is rendered in that treatment, never replaced with a plausible string.

## Typography

**Display / Body Font:** Geist Variable (with `ui-sans-serif`, `system-ui`, Noto Sans JP, sans-serif)
**Numeric Font:** Geist Mono Variable (with `ui-monospace`, monospace)

**Character:** One neutral grotesque doing all the talking, with a monospace companion that appears
only where digits need to line up. Geist is chosen for being unremarkable at small sizes — this is a
catalogue, and the type should disappear into the data. Noto Sans JP stays in the stack so native
titles render without falling back to a mismatched face.

### Hierarchy
- **Display** (700, 20px mobile → 40px at `md`, line-height 1.05, tracking −0.02em): hero title only.
  The single place in the product where type is allowed to be large.
- **Headline** (700, 24px): page titles — `/history`, the `/info` title block.
- **Title** (600, 14px): card titles, control labels, button text, episode titles.
  Clamped to two lines on posters, one line in rows.
- **Body** (400, 14px, secondary color): synopses and descriptions, clamped to three lines with a
  `max-width` around 65ch (`max-w-2xl`).
- **Label** (600, 14px, sentence case, secondary color): section headers — `Episodes`, `Continue watching`,
  `Airing schedule`. These are functional panel labels, not decorative eyebrows.
- **Field Label** (400, 12px, sentence case, muted): the key half of a key/value pair in the info facts
  grid and above form controls.
- **Numeric** (500–700, 10–12px, Geist Mono): `EP 663`, `02:55 / 22:56`, `★ 84`, episode-grid tiles,
  schedule times, countdowns.

### Named Rules

**The Mono-Is-For-Digits Rule.** Geist Mono appears only where the content is numeric or a fixed-width
code (`EP 12`, a timestamp, a score, a progress fraction). Never set a word, a title, or a label in
mono for texture.

**The No-Enum Rule.** Nothing renders an upstream enum. `RELEASING` becomes "Airing", `TV_SHORT`
becomes "TV Short", `NOT_YET_RELEASED` becomes "Upcoming". A screaming-snake string reaching the DOM
is a defect.

## Layout

The shell is a fixed 64px sticky top bar over a single flowing main column with a hairline-separated
footer; there is no persistent side rail on any breakpoint. Navigation lives in a 280px left drawer
that overlays the page behind a 50% black scrim, and settings is a modal, not a route.

Page content runs at 16px side padding (`px-4`), stepping to 24px inside hero and large panels.
The dominant page shape is a **main column plus right sidebar** split that collapses to a single
stacked column below `lg` (1024px) — this asymmetry is the only asymmetry in the system; everything
inside either column is a regular grid.

Rhythm is a compressed 4/6/8/12/16/24px scale. Related items sit 4–6px apart, groups 8px, sections
12–16px, and page-level blocks 24px. Control heights are standardized: 24px for inline panel toggles,
36px for top-bar icon buttons, 40px for form submits, 44px for drawer nav rows.

Breakpoints are `sm` 640px, `md` 768px, `lg` 1024px. The meaningful transitions are: the command
palette collapses to a search icon below `md`; the hero drops its synopsis and steps display type
down below `md`; the sidebar unstacks at `lg`. Horizontal rails (Continue Watching, related, recs)
scroll with snap points rather than reflowing into grids.

**The Rails-Scroll-Grids-Reflow Rule.** A rail of episode-shaped cards scrolls horizontally with
`snap-start` at every width. A grid of posters reflows its column count. Never convert one into the
other at a breakpoint.

## Elevation & Depth

Depth is tonal, not cast. The four-step slate ramp *is* the elevation system: Deep Slate is the page,
Slate Surface is a panel on it, Raised Slate is a control on the panel, Highest Slate is that control
under the cursor. A hairline border (`1px solid rgba(245,247,250,0.08)`) draws the edge that a shadow
would otherwise imply, and a stronger hairline (`0.14` alpha) marks interactive stroke on inputs and
selects.

Exactly one shadow exists, and it is reserved for surfaces that genuinely float free of the document:
the auth/settings modal and the toast stack. If an element is part of the page, it does not get a
shadow — it gets a step up the ramp.

### Shadow Vocabulary
- **Card Shadow** (`box-shadow: 0 2px 10px rgba(0,0,0,0.5)`): modals and toasts only.

### Named Rules

**The Tonal-Depth Rule.** To raise something, move it up the slate ramp. Adding a shadow to an
in-page element is the wrong tool and reads as foreign to this system.

**The Hairline Rule.** Every boundary is a 1px hairline at 8% white, or nothing at all. There are no
2px borders, no dividers in a different color, and no double rules.

## Shapes

Two radii carry the entire product: **8px** (`--radius-md`) for anything the size of a card, panel,
modal, button, image well, or nav row, and **6px** (`--radius-sm`) for anything chip-sized — chips,
inputs, selects, episode tiles, thumbnails inside rows, and overlay wells. Fully round is reserved
for two things only: the 6px status dot, and circular avatar/close buttons.

Silhouettes are rectangular and predictable. Posters are a strict 2:3, episode and continue-watching
thumbs are 16:9, episode-grid tiles are 1:1, and the hero is a fixed 440px band. Nothing is clipped
into a non-rectangular shape, nothing is rotated, and there are no decorative dividers, blobs, or
angled sections.

**The Two-Radius Rule.** 8px for containers, 6px for controls and chips, `9999px` only for dots and
circular icon buttons. A third value does not get invented for a special case.

## Components

Components are **precise and unfussy** — instrument-grade rather than designed-looking. They are flat
and near-silent at rest, sized tightly, and they respond in a single 0.18s ease.

### Buttons
- **Shape:** 8px radius (`--radius-md`); icon-only buttons are 36×36px squares with the same radius,
  except circular avatar and close buttons.
- **Primary:** Periwinkle Signal fill with On Signal (`#0a0d11`) text, 14px/600, 16px horizontal and
  8px vertical padding; 40px fixed height when it is a form submit.
- **Hover / Focus:** primary drops to 90% opacity; ghost and icon buttons fill with Raised Slate.
  Focus is the global 2px Periwinkle Signal outline at 2px offset — never removed, never restyled
  per component.
- **Secondary / Ghost:** transparent fill, Slate White text, hairline border, same padding as primary.
  On artwork, the ghost hover is `rgba(255,255,255,0.1)` instead of a slate fill.
- **Disabled:** 50% opacity, no other change. Disabled is used literally — a control whose active
  route cannot honor it is disabled rather than left looking live.

### Chips
- **Style:** Raised Slate fill, Slate Secondary text, 12px, 6px radius, 6px×2px padding, no border.
  The `mono` variant swaps to Geist Mono for numeric content and changes nothing else.
- **State:** chips are read-only metadata. They are never filter toggles, never selected, and never
  clickable — the API cannot filter by genre, so a genre chip that looked interactive would be lying.
- **On artwork:** wrapped in a `rgba(0,0,0,0.5)` well with 2px padding, over a bottom black gradient.

### Cards / Containers
- **Poster card:** 2:3 cover in an 8px-radius Raised Slate well with a hairline border; a status dot
  and two-line title beneath, then a chip row (format, episode count, score). Hover lifts the whole
  card 4px, dims the cover to 55% brightness, and fades in a centered filled play glyph.
- **List row card:** Slate Surface, 8px radius, hairline border, 8px padding, with the title's banner
  (or a blurred, 110%-scaled cover as fallback) laid in at 30% opacity behind a left-to-right
  surface-to-transparent gradient. A 44×60px cover sits left of the dot, title, and chip row.
- **Continue card:** 16:9 thumb, `EP n` numeric chip top-left, remove ✕ top-right in a black well,
  progress fraction bottom-right, and a 2px Periwinkle Signal progress bar along the bottom edge.
- **Internal padding:** 8px in rows and dense panels, 12px in sidebars, 16–20px in modals, 24px in
  hero overlays.

### Inputs / Fields
- **Style:** Raised Slate fill, 6px radius, `--border-strong` hairline (14% white), 10px×8px padding,
  14px text. Labels sit above in 12px muted.
- **Focus:** the global 2px accent outline at 2px offset; the field itself does not change color.
- **Error:** the message sits below in a Raised Slate block with a 3px Dropped Red left rule — the
  input's own border does not turn red.
- **Search fields** invert the pattern: transparent input inside a Deep Slate well with a leading
  12px magnifier glyph and muted placeholder.

### Navigation
- **Top bar:** 64px sticky, `rgba(10,13,17,0.9)` with a 12px backdrop blur and a hairline bottom
  border. Left: hamburger plus the plain "Eruki" wordmark at 18px/700. Center: the command palette,
  capped at 448px, collapsing to a search icon below `md`. Right: shuffle and the account control —
  a Periwinkle Signal circle with the user's initial when signed in, a Raised Slate circle with a
  person glyph when not.
- **Drawer:** 280px, Deep Slate, hairline right border, over a 50% black scrim. 44px rows with a
  20px leading glyph; the active row is Signal Wash fill with Periwinkle Signal text and carries
  `aria-current`. Focus moves to the panel on open and returns to the trigger on close; Esc closes.
- **Footer:** hairline top rule, three text links, and the copyright line in 12px muted.

### Episode Panel (signature component)
The densest surface in the product and the clearest expression of the North Star. A Slate Surface
panel with a 14px `Episodes` label and a row of 24px icon toggles (spoiler eye, view mode),
a range `<select>` for 100-episode buckets, and a filter field. Below, a scrollable 420px region in
one of two modes: a 6–8 column grid of 1:1 mono-numeric tiles, or titled rows with 64×40 thumbnails.

State is encoded by tint alone: the current episode is Signal Hold with accent text, a watched episode
is Signal Wash with secondary text, an unwatched one is Raised Slate rising to Highest Slate on hover.
Spoiler protection blurs the thumbnail and the title together (`blur-sm`) while leaving the accessible
name intact. The panel auto-scrolls the current item into view on every mode or filter change.

**The One-Current Rule.** Exactly one element in a list may wear Signal Hold. Watched items wear
Signal Wash. Everything else is slate.

### Feedback (empty, loading, error)
- **Skeleton:** Raised Slate block at the target radius with `animate-pulse`; it must reserve the real
  layout so nothing shifts on load.
- **Empty state:** Slate Surface block, hairline border, 32px vertical padding, centered 14px muted
  message and an optional accent text link.
- **Toast:** bottom-right stack, Slate Surface, 8px radius, card shadow, hairline border, and a 3px
  left edge in the status color — accent for info, Airing Green for success, Dropped Red for error.
  Click anywhere to dismiss; auto-dismiss at 4s.

## Do's and Don'ts

### Do:
- **Do** encode state with the accent's two tints: Signal Wash (`rgba(181,168,255,0.1)`) for touched
  or watched, Signal Hold (`rgba(181,168,255,0.25)`) for the single current item.
- **Do** step surfaces up the slate ramp (`#0a0d11` → `#11151b` → `#151b23` → `#1e252e`) to create
  depth, and draw every edge with the 8% hairline.
- **Do** set every number in Geist Mono — episode numbers, scores, timestamps, progress fractions,
  countdowns.
- **Do** humanize every upstream value before it renders ("Airing", "TV Short", "Finished").
- **Do** give every data-backed section a designed skeleton, empty, and failed state; all three occur
  in normal use and the failed state must offer a retry rather than read as "nothing here".
- **Do** render an unknown value in muted italic and let it stay unknown.
- **Do** put a `rgba(0,0,0,0.5)` well and a bottom black gradient behind any label placed over artwork.
- **Do** keep the 2px Periwinkle Signal focus ring at 2px offset on every interactive element.
- **Do** disable a control the current route cannot honor, rather than letting it look live.

### Don't:
- **Don't** introduce a second accent, a gradient accent, or a per-title dynamic accent color.
- **Don't** add a light theme or a theme switcher; the dark ramp is the brand.
- **Don't** put a shadow on an in-page element — shadows belong to modals and toasts only.
- **Don't** invent a third radius; 8px for containers, 6px for chips and controls.
- **Don't** use a status color as a fill, a badge background, or text — it is a 6px dot or a 3px edge.
- **Don't** make chips look interactive; they are read-only metadata.
- **Don't** style a control to imply a capability the embed model cannot deliver (no seek buttons on
  skip times, no quality or subtitle menus, no fake resume indicator on a provider without it).
- **Don't** set words in Geist Mono for texture.
- **Don't** exceed one Signal Hold element per view.
- **Don't** let motion exceed the 0.18s ease vocabulary, and never animate through a
  `prefers-reduced-motion` preference.
