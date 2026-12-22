---
name: Eruki
description: A cinematic anime streaming site. A calm Catppuccin Mocha stage, one soft blue accent, and each show's own cover colour setting the mood.
colors:
  canvas: "#11111b"
  surface-1: "#181825"
  surface-2: "#1e1e2e"
  surface-3: "#313244"
  line: "rgb(205 214 244 / 0.09)"
  line-strong: "rgb(205 214 244 / 0.16)"
  fill: "rgb(205 214 244 / 0.08)"
  fill-strong: "rgb(205 214 244 / 0.13)"
  scrim: "rgb(0 0 0 / 0.6)"
  ink: "#cdd6f4"
  ink-2: "#bac2de"
  ink-3: "#a6adc8"
  ink-4: "#9399b2"
  accent: "#89b4fa"
  accent-hover: "#7aa8f5"
  accent-press: "#6c9cf0"
  on-accent: "#1e1e2e"
  live: "#a6e3a1"
  warning: "#f9e2af"
  danger: "#f38ba8"
typography:
  display-xl:
    fontFamily: "Figtree Variable"
    fontSize: "clamp(2.25rem, 1.1rem + 3.1vw, 4.25rem)"
    fontWeight: 700
    lineHeight: 0.96
    letterSpacing: "-0.02em"
  display:
    fontFamily: "Figtree Variable"
    fontSize: "clamp(2rem, 1.2rem + 2.2vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Figtree Variable"
    fontSize: "clamp(1.5rem, 1.05rem + 1.1vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  heading:
    fontFamily: "Figtree Variable"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  figure-lg:
    fontFamily: "Figtree Variable"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  figure:
    fontFamily: "Figtree Variable"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  figure-sm:
    fontFamily: "Figtree Variable"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Instrument Sans Variable"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  card:
    fontFamily: "Instrument Sans Variable"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.3
  small:
    fontFamily: "Instrument Sans Variable"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Instrument Sans Variable"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.2
  caption:
    fontFamily: "Instrument Sans Variable"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.2
  native:
    fontFamily: "Noto Sans JP Variable"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 6px
  md: 10px
  lg: 16px
  full: 9999px
spacing:
  unit: 4px
  tight: 4px
  item: 8px
  inset: 12px
  group: 16px
  block: 24px
  section: 56px
  section-mobile: 40px
  page: 96px
  gutter: "clamp(16px, 3.4vw, 64px)"
  content-max: 1552px
states:
  focus-ring: 2px
  disabled-opacity: 0.4
  target-touch: 44px
  target-pointer: 24px
layers:
  raised: 10
  header: 50
  popover: 60
  overlay: 70
  toast: 80
  top: 100
---

# Eruki design system

**Eruki looks like a premium streaming service, not a dashboard.** The interface is a quiet Mocha stage. Colour comes from two places only: one blue accent that marks the action to take, and each title's own `coverColor`, which tints its hero, cards and pages.

Read this before building any screen. Tokens live in `src/app.css` (a Tailwind v4 `@theme` block). The built pages in `src/routes/` are the reference.

## Rules that matter most

1. **Use tokens as utilities.** `bg-surface-2`, `text-ink-3`, `rounded-md`. Never `bg-[var(--x)]`, never a raw hex in a component.
2. **One accent, one job.** Blue is for the main action, progress, focus rings, and what is current: the current episode, today and airing now on the schedule, a saved title, and the matched letters in search. Nothing else is blue, and hover never turns anything blue.
3. **The cover sets the mood.** Every surface that belongs to a title sets `--tint-raw` to its `coverColor`. The system clamps it, so pages never shout.
4. **Posters open the title page.** Only episode and Continue cards go straight to `/watch`.
5. **Unaired episodes are not links.** Show a lock and the air time in WIB. The home hero follows the same rule: with nothing out it opens the title page, and a title the viewer is up to date with leaves the hero.
6. **The watch page fits one screen** at 1440×900 and 1920×1032: player, controls and episode list, no page scroll.
7. **Works with nothing saved.** There is no account. History and settings live in the browser, and a first visit has none: hide empty sections, start at "Watch Ep 1", and never show login, avatar or account placeholders.
8. **Show what's needed, tuck the rest.** Secondary detail (other titles, tags, cast, playback options) sits behind a disclosure, not on the page.

## Theme

Dark only, based on Catppuccin Mocha with the blue accent. There is no light theme in this phase.

The mood is a cinema between screenings: dim, warm where the artwork is, with crisp type on top. Motion is slow and soft. Density is medium: rails of art, generous section gaps, no boxes around every element.

## Colour roles

| Role | Token | Value | Use |
|---|---|---|---|
| Page | `canvas` | #11111b (Crust) | Page background, behind everything |
| Panel | `surface-1` | #181825 (Mantle) | Episode list, player frame, header and tab bar on scroll |
| Control | `surface-2` | #1e1e2e (Base) | Inputs, rows, ghost buttons, dropdowns |
| Raised | `surface-3` | #313244 (Surface 0) | Hover, selected row, active segment |
| Text | `ink` | #cdd6f4 | Titles, body, primary labels |
| Secondary text | `ink-2` | #bac2de (Subtext 1) | Metadata, descriptions, text links at rest |
| Muted text | `ink-3` | #a6adc8 (Subtext 0) | Dates, counts, captions, placeholders |
| Faint text | `ink-4` | #9399b2 (Overlay 2) | Watched episode numbers only, on surface-1 or 2 |
| Edge | `line`, `line-strong` | ink at 9%, 16% | 1px edges, drawn with `ring ring-line` (outside) or `inset-ring inset-ring-line` (inside) |
| Fill | `fill`, `fill-strong` | ink at 8%, 13% | Hover wash on quiet and icon buttons, the ghost button's rest (`fill`) and hover (`fill-strong`) |
| Scrim | `scrim` | black at 60% | Controls laid over video |
| Accent | `accent` | #89b4fa | Primary button, progress, focus, and what is current (rule 2) |
| On accent | `on-accent` | #1e1e2e | Text and icons on the accent |
| Live | `live` | #a6e3a1 | The "airing now" dot only |
| Warning, danger | `warning`, `danger` | #f9e2af, #f38ba8 | Error and alert states only |

**Text steps down.** Each grey is one Catppuccin step below the last, so secondary and muted text read as quieter at a glance. Links rest at `ink-2` and brighten to `ink` on hover. Score stars are `ink`, not blue.

**Contrast (WCAG):** ink on canvas 13.0:1; ink-2 on canvas 10.6:1; ink-3 on canvas 8.4:1 and on surface-3 5.6:1; ink-4 on surface-1 6.2:1 and on surface-2 5.8:1 (keep it off surface-3, where it drops to 4.45:1); accent on surface-3 6.0:1; on-accent on accent 7.8:1, on accent-press 6.0:1. Every text pair passes AA.

**Role tokens only.** Components never use a hex, `rgb()`, `ink/N` alpha, `white` or `black`; raw values live in `app.css`. `pnpm check:colors` fails on any of those in a `.svelte` file, on a 1px edge hand-written as `shadow-[…var(--color-line)]`, and on the removed `accent-ink` token.

**Cover tint.** Set `--tint-raw` from `coverColor` on the element that owns the title. The system derives `--tint` from it:

```css
* { --tint: oklch(from var(--tint-raw, #45475a) 0.62 min(c, 0.11) h); }
```

Every tint lands at the same lightness with capped chroma, so a neon pink cover and a pale beige one sit at the same weight. A title with no `coverColor` falls back to a neutral grey (#45475a). Mix `--tint` into surfaces with `color-mix(in oklab, …)` at 12–14% for rows and washes, and up to 40% only in the hero gradient.

## Type

- **Figtree** for display: hero titles, page titles, section heads, episode numbers. Simple, open letterforms that stay friendly at hero size.
- **Instrument Sans** for everything else: UI, body, metadata.
- **Noto Sans JP** for native titles and Japanese episode names.
- All three load from `@fontsource-variable/*`. No Google Fonts request in production.

Every size is a role token (`text-heading`, `text-card`, `text-label`). The token sets the line height, and for headings, figures, cards and captions the weight too, so components never add `leading-*` or a weight to them. Tailwind's own sizes are cleared: `text-sm`, `text-lg` and `text-[15px]` don't compile. In CSS use `var(--text-*)`. `pnpm check:type` fails on anything off the scale.

| Role | Size | Weight | Use |
|---|---|---|---|
| `display-xl` | 36–68px fluid / 0.96 | 700 | Home hero title |
| `display` | 32–56px fluid / 1 | 700 | Title page heading |
| `title` | 24–36px fluid / 1.05 | 700 | Section heads ("Continue watching") |
| `heading` | 20px / 1.2 | 700 | Card group heads, dialog titles (Figtree) |
| `figure-lg` | 28px / 1 | 700 | Score on the title page, schedule date at md |
| `figure` | 22px / 1 | 700 | Air times, episode numbers in lists |
| `figure-sm` | 18px / 1 | 700 | The same figures on phones and in compact rows |
| `body` | 16px / 1.55 | 400 | Synopses and other reading text, max 65ch; text inputs |
| `card` | 15px / 1.3 | 600 | Titles on cards, rows and search results; buttons |
| `small` | 14px / 1.4 | 400 | Secondary lines, links, selects |
| `label` | 13px / 1.2 | 400 | Metadata, counts, notes, chips |
| `caption` | 12px / 1.2 | 600 | Episode badges, tab bar labels, kbd hints |

Figures use Figtree (`font-display`) with `tabular-nums`.

**Text tiers.** Hierarchy comes from size and weight first, colour second, so the three ink steps never carry it alone.

| Tier | Ink | Size | Weight |
|---|---|---|---|
| Primary | `ink` | `card`, `body` and up | 600+ for titles, 400 for reading text |
| Secondary | `ink-2` | `small` or `body` | 400 (600 for links and controls) |
| Tertiary | `ink-3`, `ink-4` | `label` or `caption` | 400 (`caption` is 600) |

Tertiary ink at `body`, `small` or `card` size fails `check:type`; placeholders are the exception. Icons are sized with `size-*` (16, 18, 20px), not with text sizes.

Labels are sentence case. No uppercase, no letter-spacing, no monospace labels. Numbers that update (times, counts, progress) use `font-variant-numeric: tabular-nums`.

## Components

Build on shadcn-svelte and bits-ui. Restyle with tokens; don't fork behaviour.

| Component | Base | Notes |
|---|---|---|
| Primary button | `Button` | `bg-accent text-on-accent`, 48px tall (44px compact), `rounded-md`, no glow, press darkens to `accent-press` |
| Ghost button | `Button variant="ghost"` | `bg-fill` with a 1px `line` inset, `fill-strong` on hover, same shape as primary |
| Icon button | `Button size="icon"` | 44×44 hit area, round, `ink-2` turning `ink` with a `fill` wash on hover |
| Search | `Command` in a `Popover` | 42px input, `rounded-md`, `/` focuses it, matches English, romaji and Japanese. Below 1024px, Browse has a field of its own |
| Filter select | native `<select>` (`Select.svelte`) | 44px, `rounded-md`, first option is the unfiltered one ("All genres"). Every filter lives in the address, and changing one starts again from page 1 |
| Chip | `Badge` | 30px, `rounded-full`, genres and filters only |
| Segmented control | `ToggleGroup` | `rounded-full` track, for Sub/Dub and similar two- or three-way choices |
| Toggle | `Switch` | Auto-next, skip intro; track turns `accent` when on; lives in the watch page's Playback panel |
| Poster card | custom | 2:3 art, `rounded-md`, lifts 4px on hover, title and meta below the art |
| Continue card | custom | 16:9 art (the title's banner, else its cover behind the tint), progress bar along the bottom edge, opens `/watch`; the line under the name says the time left, or what comes next: "Next episode", "New episode", "2 new episodes", "Next season"; the remove button shows on hover or focus with a mouse and is always visible on touch |
| Episode row | custom | Number in the display face, title, date; current row is `surface-3` with a 3px accent bar; unaired row has a lock and is not a link |
| Hero | custom | 440px desktop, 380px phone; up to 4 discovery slides, only titles with a banner (a cover stands in only when none has one), titles already in Continue watching go last; advances every 8s while the active pager segment fills, pauses on mouse hover, focus inside or a hidden tab, and stops once the viewer uses the pager, arrow keys or a swipe; reduced motion never rotates; 400ms crossfade |
| Title list | custom | Watch order and Related on the title page: rows of cover, name and a meta line, each opening a title page. In Watch order the current title is `surface-3` and not a link, a film or special that isn't on Eruki is an outlined row with no arrow, and a long series opens on the six titles around the current one |
| Disclosure | `Collapsible` | "Read more" on synopses over 4 lines, "More details", cast, playback options; caret turns on open |
| Episode jump | `Input` | Only for series over 24 episodes |
| Header | custom | Transparent over the hero, `surface-1` at 92% with blur after 24px of scroll |
| Tab bar (phone) | custom | Home, Browse, Schedule, Library, as in the header; 52px plus safe area; active item has an accent pill behind the icon |
| Dialog, sheet | `Dialog`, `Sheet` | Focus trapped, Escape closes, `surface-2` with the float shadow |

Icons are Phosphor (`phosphor-svelte`) in regular weight. Use fill weight only for play, star and the active tab.

## Shape

Four corner shapes. `pnpm check:radius` fails on any other: arbitrary `rounded-[…]`, plain `rounded`, Tailwind's other sizes (they are cleared in `app.css`), and raw `border-radius` values. CSS may also use `0`, `50%`, `999px` (full) and `inherit`.

| Token | Size | Use |
|---|---|---|
| `rounded-sm` | 6px | Thumbnails in rows and lists, `kbd`, the focus outline on square elements |
| `rounded-md` | 10px | Buttons, inputs, cards and poster art, rows, small boxes |
| `rounded-lg` | 16px | The player, the trailer, panels, popovers, dialogs |
| `rounded-full` | | Chips, segmented controls, switches, round icon buttons, thin bars |

- **Inputs are `rounded-md`.** That covers the header search, the search page field and the episode jump fields. Pills stay for chips and choices, so a field never reads as a tag.
- **Nested corners.** When a surface sits 8px or less inside another, the outer radius is the inner radius plus the gap, rounded to the nearest token: md rows in a panel padded 8px give lg, a full segment in a full track stays full. With more padding than that the corners don't read as one shape, so panels just use lg.
- **Thin bars are full.** Progress bars, the pager and the nav underline are rounded to their height.

## Layout

- Content is centred, max 1552px. Gutters grow with the window, from 16px on phones to 64px at 1920 (`.wrap`); the watch page's wider frame goes from 16px to 40px (`.wrap-wide`).
- Widths come from container tokens, each with one job: `content` 1552px (page), `wide` 1880px (watch frame), `detail` 1240px (watch details), `hero` 1080px (hero copy), `form` 720px (search field), `toast` 384px. Running text is `max-w-prose` (65ch). Tailwind's t-shirt widths (`max-w-sm`, `max-w-2xl`) are cleared, and `max-w-[…]` is not used.
- Breakpoints are Tailwind's: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536. Use the variants (`md:`, `max-lg:`) in markup and `@variant md { }` in app.css. Never write a pixel width in `@media`, and keep breakpoint rules out of component `<style>` blocks, which can't see the theme.
- Anything that bleeds to the screen edge, like a rail, uses `margin-inline: calc(-1 * var(--gutter))` and pads by `var(--gutter)`. It reads `--gutter` from the `.wrap` it sits in and never sets its own, so it lines up in both frames.
- A grid that holds rails or long text sets its column with `grid-cols-1` (`minmax(0, 1fr)`), so a wide child can't stretch it past the screen.
- Home order: hero, Continue watching (only with history), Latest episodes, Airing next, Popular this season. Continue watching starts above the fold at 1440×900.
- Title page: cover, title, one other title (romaji), score, studio and episodes, genres, one primary button (a later season adds which part it is and links the first one, for someone new to the series), synopsis (4 lines, then "Read more"), "More details" (Japanese title, season, length, tags). Then episodes, with the next air time in their heading, beside Watch order, the trailer and Related; cast is collapsed; recommendations last.
- Watch page: the player column is capped at `(100dvh − 172px) × 16/9`, with the episode list to its right at the same height, opened scrolled to the current episode. Under the player: previous and next episode, Sub/Dub and a Playback button that opens auto-next, skip intro and server. A "Not playing, or can't pause? Try another server" link opens the same panel, and the server picked there is remembered for later episodes. Details and recommendations sit below the fold.
- Skip intro and the next-episode prompt appear on the player only when the API gives intro or outro times; don't fake them.
- Sections are separated by space (`section`, 56px, 40px on phones), not borders or boxes.

## Spacing

**Space says what belongs together.** Spacing is named by the relationship it expresses, and each step is clearly larger than the one below, so related things always sit closer than unrelated ones. Use the tokens as utilities: `gap-item`, `p-inset`, `mb-group`, `gap-section`.

| Token | Value | Use it between |
|---|---|---|
| `tight` | 4px | Text lines that read as one: title and its meta line |
| `item` | 8px | Siblings in one group: an icon and its label, chips, buttons in a row, an eyebrow and its title, shows in one schedule slot |
| `inset` | 12px | The edge of a small surface and its content: cards, list rows, the media row (art plus text) |
| `group` | 16px | Groups inside a block; a heading and its content; the edge of a panel and its content |
| `block` | 24px | Blocks inside a section; a page header and the page's content; panel padding from `sm` up |
| `section` | 56px, 40px on phones | Sections, on every page |
| `page` | 96px | The last section and the footer |

Rules:

- Spacing between things uses a token. The plain 4px scale (`p-1`, `h-10`) is only for sizes inside one component, like a button's padding.
- Inside a surface, the padding is at least the largest gap in it. Controls never sit closer to a panel's edge than to each other.
- Inside a surface, gaps shrink as you go deeper: section, block, group, item, tight. A surface's own edge groups what it holds, so cards in a list may sit closer to each other than their contents do.
- A heading sits closer to its own content than to whatever is above it.
- Off the 4px grid only for 1px borders, line-height, and optical nudges of 2px (`mt-0.5`, `p-0.5`). Layout math built from `calc()`, `env()` or `var()` is fine as an arbitrary value.
- Section spacing steps at breakpoints; don't use `clamp()` for gaps.

`pnpm check:spacing` fails on arbitrary spacing like `p-[13px]` and half steps like `gap-1.5`.

## Depth

Three steps, from low to high: canvas, surface-1, surface-2 and 3. Use colour for depth before shadow. The steps are deliberately small (Crust, Mantle, Base, Surface 0), so any panel that sits on the canvas also gets a 1px `line` ring to keep its edge.

- `shadow-lift` (`0 14px 30px -12px rgb(8 8 16 / .7)`): cards and art on hover.
- `shadow-float` (`0 28px 70px -16px rgb(8 8 16 / .85)` plus a 1px `line` ring): player, poster, dropdowns, dialogs.
- `shadow-sheen` (a 1px white highlight at 10% along the top edge): the primary button and the selected segment.
- Blur on the sticky header and tab bar, and on small controls that sit over art (the remove buttons and the episode badge), where it keeps them readable.
- With Hide spoilers on and history for the title, episodes after the viewer's next one blur their title, still and summary (`.is-spoiler`). Hover or keyboard focus shows them. With no history nothing blurs.
- Each shadow is used whole. `shadow-float` already carries its ring, so nothing adds a second one.

## Motion

**Durations and easings are tokens, and layout never animates.** `pnpm check:motion` fails on raw times or curves in `duration-*`, `delay-*`, `ease-*` and `animate-*` utilities and in `transition` or `animation` declarations, and on transitions of layout properties or `all`.

| Token | Value | Use |
|---|---|---|
| `--duration-fast` | 160ms | Hover, press, colour changes. The default for a bare `transition` or `transition-colors`. |
| `--duration-base` | 240ms | Washes, toggles, popovers and toasts coming in. |
| `--duration-slow` | 400ms | The hero crossfade. |
| `--duration-slower` | 600ms | Art zooming on hover, hero copy arriving, progress bars filling. |
| `--duration-stagger` | 60ms | The step between items that arrive in sequence: `calc(var(--duration-stagger) * n)`. |
| `--ease-out` | `cubic-bezier(.22,1,.36,1)` | Everything that arrives or responds. The default easing. |
| `--ease-in-out` | `cubic-bezier(.65,0,.35,1)` | Crossfades between two states. |

- Spinners turn at `animate-spin` (800ms a turn); skeletons use `animate-pulse`.
- Animate `transform`, `opacity` and colours (`color`, `background-color`, `box-shadow`). Never `width`, `height`, `top`, `left`, margins or padding: scale or translate instead.
- A one-off that belongs to one component is named as a custom property where it's used, with a comment on why: the hero art settles over `--settle` (1.2s), and the navigation bar creeps over `--creep` (8s). That bar appears only once a navigation has been pending for 300ms, so fast ones never flash it.
- `prefers-reduced-motion` cuts every transition and animation to an instant change. Loading indicators stay visible without moving: spinners fade in and out instead of turning, and the hero never rotates.

## Media

**Art always has a shape token, and a loading list looks like the list it becomes.**

| Utility | Ratio | Use |
|---|---|---|
| `aspect-poster` | 2:3 (`--aspect-poster`) | Covers: poster cards, the title and watch page covers, and every list thumbnail (`aspect-poster w-11` in rows, `w-14` in Watch order and Related). |
| `aspect-video` | 16:9 | Banners and stills: episode and Continue cards, title page episode rows, the trailer, the player. |

- Size art by width and a shape token, never a fixed height and width, so a cover is never cropped out of shape. Art that fills a box sits `absolute inset-0`; cast photos are square (`size-14`).
- Title page episode rows get a still (`aspect-video w-40`, `w-28` on phones with the number on it) and a two-line summary. If any episode in the list has a still, every row gets one, so rows line up. The watch panel's compact rows stay text-only.
- From 25 episodes up, the title page has a List and Grid switch. It opens on the grid of episode numbers (`.ep-grid`, 56px cells) past 50 episodes or when most have no title, and keeps the viewer's pick in this browser. Cells carry the row's states, and a dot marks filler or recap.
- `Art` lazy-loads and decodes off the main thread unless it's the page's first image (`eager`), and a missing or broken image shows the title's tint and name, never a broken-image icon.
- A skeleton is the real list with its content left out: the same grid, art shape, radius, padding and text lines (a text line is a `&nbsp;` in the real type role, so it takes that role's height). Nothing moves when the content arrives.
- The list that holds a skeleton sets `aria-busy="true"` and an `aria-label` that says what is loading.
- A section built from this browser's data still holds its space on the edge-cached page. `app.html` marks unfinished history on `<html>` (`data-continue`, the entry count up to 8) before first paint, and the server's Continue watching skeleton shows only with that mark, one card per entry. The real rail replaces it after mount, or nothing does. For you, between Airing next and Popular this season, starts below the fold, so it holds none: it is drawn once four or more titles are known. Its posters name the watched or saved title they are close to in place of a score.
- An empty or failed page list uses `Notice`, with what happened and what to do next. Inside a panel, such as the episode lists, one line of `text-ink-2` is enough.
- `pnpm check:media` fails on an arbitrary ratio in brackets, a fixed height-and-width pair on `Art`, a raw `aspect-ratio` number in CSS, and a skeleton in a file with no `aria-busy`.

## Interaction states

**Every control shows hover, focus, press and disabled, and nothing sticks after a tap.**

| State | Rule |
|---|---|
| Hover | Tailwind's `hover:`, which only applies on devices that can hover. In CSS, `:hover` goes inside `@media (hover: hover)`, or a tapped card stays lifted on a phone. Hover is never the only way to reach something: the Continue card's remove button is always visible on touch. |
| Focus | The global 2px `accent` outline, 3px outside the element; elements with square corners get `rounded-sm` on it. Text fields and the select use a 2px `accent` ring inside their edge instead (`focus:ring-2 focus:ring-inset focus:ring-accent`), since an outline around a field reads as a second border. The player draws a 2px `accent` ring on its edge. |
| Press | Buttons scale to 0.97, round icon buttons and tab bar items to 0.92, cards to 0.985: the bigger the thing, the less it moves. The primary button also darkens to `accent-press`. |
| Disabled | 40% opacity, with no hover change. A control that can disable itself while focused, like a rail arrow at the end of its row, uses `aria-disabled="true"` and ignores the press instead of `disabled`, so keyboard focus stays on it. |

Targets are at least 44px on coarse pointers and 24px with a mouse. A control drawn smaller adds a touch size: `size-8 pointer-coarse:size-11`.

`pnpm check:states` fails on `:hover` outside `@media (hover: hover)`, on buttons and links sized under 44px by `size-*` or `h-*` with no `pointer-coarse:` size, and on a disabled or `aria-disabled` opacity other than 40%. Targets sized only by padding aren't measured, so check those by eye.

## Layers

**Stacking is named by role.** Page layers rank across the whole app; `raised` only ranks inside its own component. Use the tokens as utilities (`z-header`) or as `var(--z-index-header)` in CSS.

| Token | Value | Use it for |
|---|---|---|
| `raised` | 10 | Lifting a child over its siblings inside one component: hero copy, the player's close button, the sticky player on phones |
| `header` | 50 | The site header and the tab bar |
| `popover` | 60 | Dropdowns and popovers, portalled to `body` |
| `overlay` | 70 | Theater mode and dialogs, over the header and any popover |
| `toast` | 80 | Toasts, which stay readable over an overlay |
| `top` | 100 | The skip link and the navigation progress bar |

Rules:

- No other numbers. `0` and `-1` are fine; `-z-1` puts a backdrop behind its parent's content.
- A z-index only ranks inside its nearest stacking context. `position: fixed` or `sticky`, `isolate`, `transform`, `filter`, opacity below 1 and any z-index on a positioned element start a new one, so nothing inside the header can rise above a popover. Anything that must sit over the page is portalled to `body`, or lifts its whole context, like the watch stage in theater mode.

`pnpm check:z-index` fails on numeric z utilities like `z-50` or `z-[60]` and on raw numbers in CSS `z-index`.

## Copy

Interface words follow the same rules on every screen.

- Buttons name the action and the thing: "Report this server", "Clear history". Episode actions keep the short form: "Watch Ep 1".
- Errors say what failed, then what to do: "Couldn’t send the report. Try again in a moment." Never show a raw error message or status code as the message.
- Empty states say what goes there and link the next step.
- Loading and retrying labels end in an ellipsis: "Finding servers…", "Retrying…".
- Write sentence case with contractions and typographic apostrophes ("isn’t", "can’t"). No "please", no "Oops", no "Are you sure?".
- One word per thing: title (not show), catalogue (where the data comes from), episode, server, Sub and Dub, and Library with its History and Saved tabs.

## Do's and don'ts

**Do**
- Let cover art and its tint carry the colour.
- Show times in the viewer's zone (WIB for the owner) with the zone name.
- Give every image a designed fallback: the tinted gradient with the title in the display face.
- Keep one primary action per screen region, and name what it does: "Watch Ep 1", "Continue Ep 9".
- Design the empty state of every list: first visit, cleared history, nothing airing.

**Don't**
- Add a second accent, gradient text, glows or neon.
- Use uppercase or tracked labels, monospace eyebrows, or "01/02/03" section markers.
- Put borders around every card; use surfaces and space.
- Make buttons pill-shaped, or link a poster straight to `/watch`.
- Say "in now" or similar for anything that has already aired.
- Show login, avatars, notification bells or comments.

## Responsive

| Width | Changes |
|---|---|
| Under 768px, phone (`max-md`) | Bottom tab bar replaces the header nav; search opens full screen; on the watch page the player sticks under the header until the episode list has scrolled past; rails and Continue watching scroll sideways with snap; sections are 40px apart |
| 640px and up (`sm`) | Toolbars and notices sit in one row; search, library and cast grids add a column |
| 768px and up, tablet (`md`) | Header nav returns with a search button; Continue watching becomes a 2-column grid |
| 1024px and up, small laptop (`lg`) | The header search field replaces the button; the watch page goes two-column, list beside the player |
| 1280px and up, laptop (`xl`, 1440×900 target) | Continue watching shows 4 across; the title page puts the trailer and Related beside the episodes; rails show 4–5 posters |
| 1536px and up, desktop (`2xl`, 1920×1032 target) | Title page episodes go two-column when they have no stills; rows with stills stay one column so the title and summary have room. Rails show 6–7 posters |

Touch targets are at least 44px on coarse pointers. Nothing may scroll sideways at 360px. Check every screen at 1920, 1440, 1024, 768 and 375px wide, with and without history.

## Agent prompt guide

Paste this when asking an agent to build or change a screen:

> Build this in SvelteKit with Svelte 5 runes, Tailwind v4 and shadcn-svelte, following DESIGN.md. Use token utilities only (`bg-surface-2`, `text-ink-3`, `bg-accent text-on-accent`, `gap-section`, `p-inset`), never arbitrary values or hex. Space things by relationship: tight, item, inset, group, block, section. Dark Mocha stage, one blue accent for the main action, progress and focus. Set `--tint-raw` from the title's `coverColor` on any element that belongs to a title. Display type is Figtree, UI is Instrument Sans, Japanese is Noto Sans JP. Sentence-case labels, no uppercase, no glow, buttons `rounded-md`, pills only for chips, segments and switches. 44px touch targets, visible focus rings, `prefers-reduced-motion` respected. Hide empty sections and never show account UI. Check it at 1920, 1440, 1024, 768 and 375px wide, with and without history, with no horizontal scroll.

When a screen isn't covered here, copy the closest pattern from an existing page in `src/routes/` and say what you added.
