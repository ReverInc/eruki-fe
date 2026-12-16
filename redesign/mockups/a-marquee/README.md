# Direction A: Marquee

> **Picked on 2026-12-16.** The mockup now uses the final DESIGN.md: Catppuccin Mocha with a blue accent, Figtree headlines, clamped cover tints, no button glow or uppercase labels, pills only for chips and segments, a hero that changes only when you pick another title, and first-visit states (`?fresh`). The colour and font notes below describe the first draft.

Eruki as a premium streaming service: a quiet warm-graphite stage where the artwork supplies the colour and one vermilion accent marks the action to take. Each title's `coverColor` tints its hero, its card wash on hover and the ambience of its title and watch pages, so the interface changes mood with the show instead of wearing a fixed theme.

## How it answers the audit
- **Rigid, generated look.** Three real surface levels instead of hairline boxes, pill buttons with a press state, numbered episode rows, and colour that comes from the show rather than a purple brand.
- **Half-screen hero.** The hero is 440px at 1920x1032 (380px on phones). "Continue watching" starts at about 430px and the "Latest episodes" heading is above the fold. One primary action per slide, four titles crossfading every 7s with a pause button and a progress pager.
- **Flat type.** A display scale (68px hero title, 56px page title, 36px section heads) in Bricolage Grotesque over Instrument Sans for UI and long romaji titles.
- **No motion.** Hero crossfade with a slow image settle, pager fill, card lift plus tinted wash, a staggered entrance for the rails in the first viewport, smooth progress fills and a playing indicator. Only transform and opacity animate; `prefers-reduced-motion` turns it all off and stops the rotation.
- **Posters skipping info.** Poster cards open `info.html`; episode and continue cards open `watch.html`. Unaired episode 12 is never a link.
- **Watch page not fitting.** The player column is capped at `(100dvh - 172px) * 16/9`, so the frame, its controls and the control row fit 1920x1032 and 1440x900. The episode column matches the player height and opens centred on the current episode by scrolling only itself. On phones the player is sticky under the header.

## Tokens (theme.js, `@theme static`, used as utilities like `bg-surface-2`)
- **Canvas** `#13110f`, **surface-1** `#1c1916` (panels), **surface-2** `#26221e` (inputs, rows), **surface-3** `#342f29` (hover, selected). Lines `rgb(255 236 214 / .09)`.
- **Ink** `#f3ede6`, **ink-2** `#bfb5aa`, **ink-3** `#a79e94` (5.0:1 on surface-3, 7.1:1 on canvas).
- **Accent** vermilion `#c8432a` (65% saturation, white text 4.9:1), hover `#b93d26` and press `#a8361f` (darker, so white text stays above 4.5:1); **accent-ink** `#f2896b` for accent text and focus rings. **Live** `#8fcf9a` for the "updating" dot only.
- **Fonts**: Bricolage Grotesque (display, 500-800), Instrument Sans (UI and body), Noto Sans JP (native titles).
- **Type scale**: display-xl clamp(36-68px)/0.96/-0.035em, display clamp(32-56px), title clamp(24-36px), heading 20px, body 16px/1.55, small 14px, label 12px uppercase.
- **Radii**: 10px cards and thumbnails, 16px panels and player, full pills for buttons, chips and inputs.
- **Shadows**: lift `0 14px 30px -12px rgb(6 4 2 / .7)` for cards, float `0 28px 70px -16px rgb(6 4 2 / .85)` plus a 1px line for the player, poster and dropdown. No glows.
- **Motion**: 160ms (hover, press), 280ms (wash, toggles), 700ms (hero crossfade), 7s slide interval; easing `cubic-bezier(.22,1,.36,1)` out and `(.65,0,.35,1)` in-out.

## Files
`theme.js` (tokens), `style.css` (components, fallback art restyle), `app.js` (header that turns solid on scroll, search suggestions, tab bar, WIB time helpers). `home.html?q=apo` opens the search dropdown; `shots/home-desktop-search.png` shows it.

## What I would still change
- Check the hero and cards with real banners: some key art will be busy behind the left-aligned title, so the left scrim may need to be stronger per title.
- The trending payload has no `format`, so suggestions print "TV"; the real component should read the API's format field.
- Below-the-fold sections do not animate in. I chose that over hiding content until it scrolls into view; a scroll-driven entrance can come back once it is tested.
- Seasonal, schedule and history pages are not mocked; the airing strip and episode rows are the pieces they would reuse.
