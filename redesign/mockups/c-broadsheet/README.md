# Direction C: Broadsheet

Eruki reads like a weekly anime magazine set on a dark product canvas: type, numerals and hairline rules carry the layout, and boxed cards are gone. The current season is the story, so "Airing next" is a full time-ordered column beside the lead, not a strip at the bottom.

## How it fixes the audit

- **Rigid, generated look.** The pages use an asymmetric 12-column grid with a lead feature, a ranked chart (No. 01 set large, 02 to 09 as rows) and typographic indexes in place of equal card rails. Surfaces are separated by rules and space, not by borders around every card.
- **Half-screen hero.** The lead story is about 430 px tall at 1920x1032. Continue watching sits right under it, fully above the fold at 1920x1032 and 1440x900, and on a 390 px phone its row starts above the bottom nav.
- **Flat type.** The type has a real scale. Instrument Serif sets display titles and large numerals (episode numbers, air times, scores), Geist sets the UI, Geist Mono sets kickers and dates, and Zen Kaku Gothic New sets native titles as a quiet texture, written vertically beside the lead.
- **No motion.** Lists cascade in, progress hairlines fill, posters zoom slightly on hover, rows get a sliding wash, and buttons press in. Only transform and opacity animate, and everything turns off under `prefers-reduced-motion`.
- **Posters skip info.** Every poster and chart row opens `info.html`. Only episode cards and Continue watching go to `watch.html`. Unaired episode 12 is plain text that says "Airs Fri 18 Dec".
- **Watch page does not fit.** The player width is capped at `(100dvh - header - 150px) * 16/9`, so the player and its control row fit at 1920x1032 and 1440x900. The episode index beside it matches the player column's height and opens scrolled to episode 9 without moving the page. On phones it sits under the player in a 26rem scroll box.

## Tokens

Tokens are defined once in `theme.js` as a Tailwind `@theme` block, so they work as utilities such as `bg-ink-2` and `text-paper-3`.

- **Colour.** Ink canvas `#11100e`, raised surface `#181715`, hover `#211f1c`, `#2a2824`. Rules `#2e2b27` and a stronger `#48443d`. Text paper `#ede8df`, secondary `#bcb5a9`, tertiary `#8f897e`, which is at least 4.5:1 on every surface. The one accent is vermilion signal `#e8604a` (77% saturation), with hover `#f07a66`. Text on the accent is ink, at 5.6:1.
- **Fonts.** Instrument Serif (display and numerals), Geist (UI), Geist Mono (kickers and times), Zen Kaku Gothic New (Japanese).
- **Type scale.** Kicker 12/16 mono uppercase with +0.08em tracking. Body 15 to 17. `d3` 26. `d2` clamps from 28 to 40. `d1` clamps from 40 to 68. Numerals run 28 to 128 for air times, episode numbers and scores.
- **Radii.** 2px for buttons and inputs, 4px for images, 8px is held in reserve. Pills appear only on switches and the play button.
- **Shadows.** None on the page. A single `shadow-pop` (a deep tinted drop plus a 1px rule) is used on the search dropdown.
- **Motion.** One easing, `cubic-bezier(.22,1,.36,1)`. Press 140ms, hover 180 to 240ms, image zoom 500ms, entrance 480ms with a 32ms stagger capped at 9 steps, progress fill 900ms.

## Files

The pages are `home.html`, `info.html` and `watch.html`. They share `style.css`, `app.js` (the shell, search suggestions, WIB time helpers) and `theme.js`. Screenshots are in `shots/`, and `home-desktop-search.png` shows the suggestion dropdown open. Open `home.html#search` to see that state in a browser.

`shoot_each.py` takes the same shots as `../shared/shoot.py` with one browser launch per page. The shared script's single-process Chromium exits after its first context closes here.

## What I'd still change

- Check the vertical Japanese title and the lead's proportions against real banner art. The fallback art makes the lead image look flatter than it will.
- Add light and sepia themes if the owner wants one, since a paper-on-ink palette inverts cleanly.
- Turn the episode index's "Go to ep" field into real filtering with ranges of 100 for long shows such as One Piece.
- Measure the Instrument Serif and Zen Kaku font weight on a cold load, and subset the Japanese font.
