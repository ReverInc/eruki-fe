# Direction B: Shelf

Eruki as a calm desktop app: a persistent sidebar holds navigation and the shows you are mid-way through, and every page sits on one raised, rounded panel with a command palette for search. The cover art supplies the colour; the chrome stays quiet, layered and keyboard-first, in the spirit of Raycast, Linear and Spotify's sidebar.

Open `home.html`, `info.html`, `watch.html`. `home.html#search=bl` opens the palette with live suggestions (`#search` opens it empty, with recent and trending titles). Ctrl/Cmd+K toggles it anywhere and `/` focuses it. The sidebar button collapses it to an icon rail; it is a rail by default below 1360px and on the watch page.

## How it answers the audit
- **Rigid look.** Four surface steps (canvas, panel, card, raised) instead of one surface with hairlines, so depth comes from layering. The stage panel inset beside the sidebar is the signature shape.
- **Half-screen hero.** The hero is a 300-320px card sharing a row with "Airing next"; at 1920x1032 "Continue watching" starts about 490px down and "Latest episodes" about 685px.
- **Flat type.** Real sizes: 56px title page h1, 40px hero, 20px section heads, 15px body, 13px meta, mono for times and episode numbers.
- **No motion.** Rails rise in with a stagger, progress bars fill, cards lift on hover and press in, the palette scales in. Transform and opacity only; all off under `prefers-reduced-motion`.
- **Posters skip info.** Posters open `info.html` and carry score, format, episode count and genre; episode cards open `watch.html`. Resume lives in the sidebar, the home rail and the title page's primary button.
- **Watch page doesn't fit.** The player width is `min(100%, (100dvh - 224px) * 16/9)`, so at 1920x1032 and 1440x900 the scrubber, controls and the control row stay on screen. The episode list matches the player's height, opens centred on the current episode without moving the page, and stacks under the player on phones.

## Tokens (in `tokens.js` as a Tailwind v4 `@theme`, so they are plain utilities like `bg-surface-2`)
- **Colour:** canvas `#0b0c0e`, surface-1 `#111316` (stage), surface-2 `#171a1e` (cards), surface-3 `#1f2328` (hover/raised), surface-4 `#292e35` (selected); line `rgb(255 255 255 / .07)`, line-strong `/ .13`; ink `#eceef1`, ink-2 `#b4b9c1`, ink-3 `#8f949d` (5:1 or better on every surface).
- **Accent:** mint `#61d1b3` (HSL 164, 55%, 60%), text on it `#062019` (9:1). Mint is cool without drifting into the banned blue-purple, reads as "live/now" like a status light, and stays distinct from the warm oranges and pinks that dominate anime cover art, so it never fights a poster. It is used only for the primary action, active state, progress and focus.
- **Font:** Geist with Geist Mono. Geist is the shadcn default family the owner already likes, holds up at tight display tracking, has tabular figures for times and counts, and the mono sibling gives keycaps, timestamps and episode numbers a matched voice. Not Inter.
- **Type scale:** display 56/1.04/-0.035em, title 40/1.08/-0.03em, heading 20/1.3, body 15/1.6, meta 13/1.4, micro 11 uppercase.
- **Radii:** panel 20px, card 14px, control 10px, pills full.
- **Shadows:** raised `inset 0 1px 0 rgb(255 255 255/.04), 0 12px 32px -20px rgb(0 0 0/.9)`; float (palette, poster) `0 32px 80px -24px rgb(0 0 0/.85)` plus a 1px light ring.
- **Motion:** 120ms press, 200ms hover/colour, 260ms palette, 420-520ms entrances with 45ms stagger, 900ms progress fill; easing `cubic-bezier(.22, 1, .36, 1)`.

## What I'd still change
- The hero pager and the "Up next" card are static; in Svelte the pager should rotate on a timer that pauses on hover and focus.
- The sidebar "Continue" list repeats the home rail. Once History exists it could show the five most recent and link out, and hide on Home if the owner finds it redundant.
- Server names are placeholders (1, 2, 3); the real picker should show the source names the API returns and remember the choice per show.
- Seasonal, Schedule and History pages are not mocked; they would reuse the shelf grid and the airing list.
- Light theme is not designed; the token ladder would need its own values rather than inverted ones.
