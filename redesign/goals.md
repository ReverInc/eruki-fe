# Eruki redesign goals

The redesign makes Eruki feel designed rather than generated, works at every screen width, and gets a viewer from a poster to the right episode in one or two clicks. It changes the frontend only. The backend and its API stay as they are.

The evidence for every goal is in [the audit](audit.md). Each finding there cites a file and line in this repository.

## Contents

- [The redesign has six goals](#the-redesign-has-six-goals)
- [The redesign leaves some things out](#the-redesign-leaves-some-things-out)
- [The stack stays on Svelte and adds shadcn-svelte](#the-stack-stays-on-svelte-and-adds-shadcn-svelte)
- [Login leaves the frontend and history stays in the browser](#login-leaves-the-frontend-and-history-stays-in-the-browser)
- [Each page is checked the same way before it ships](#each-page-is-checked-the-same-way-before-it-ships)
- [The five open decisions are settled](#the-five-open-decisions-are-settled)

## The redesign has six goals

1. **The main flow is short and never lies.** A poster opens the title page, or resumes the episode when local history has the title. Resume logic lives in one function that the home rail, the title page, the watch page and `/history` all call. An unaired episode is never a link. The seasonal page opens on the season that is airing. An API failure shows an error with a retry, not "No results". When the episode list fails, the watch page still offers previous and next from the known episode count, and a failed cover shows a fallback, not alt text.
2. **The watch page keeps the viewer watching.** The player fits the viewport on a 1080p laptop with its controls visible. The episode list sits beside the player on desktop and under it on mobile, and it opens on the current episode. The page offers the next episode when one ends, and it remembers the chosen server and audio for each show.
3. **Layouts are built for desktop first and still work on a phone.** Layouts are tuned at 1280, 1440 and 1920 pixels wide, and they reflow down to 360 pixels without horizontal scroll. Touch targets are at least 44 pixels on touch screens. One page container replaces the 11 copies that exist today.
4. **The look comes from a real design system.** A new `DESIGN.md` defines a type scale with display sizes, distinct surface levels, two or three radii and shadows, and a motion scale. Tokens are used as Tailwind utilities, not as `[var(--token)]` wrappers. Components come from one source (see [the stack](#the-stack-stays-on-svelte-and-adds-shadcn-svelte)), so a button looks the same on every page.
5. **The site is accessible by default.** Every page has one `h1`. Dialogs and drawers trap focus, close with Escape, and lock page scroll. Toasts are announced with `aria-live`. The site has a skip link. Every text and background pair meets WCAG AA.
6. **The site is fast on a cold load.** Public pages send `Cache-Control` headers that match the API's cache times. Hovering over a grid does not fetch episode lists. Each page meets the budget in [the checks section](#each-page-is-checked-the-same-way-before-it-ships).

## The redesign leaves some things out

- **Large backend changes.** `eruki-be` gets only the small fixes the frontend needs, such as smaller cover images. No new features or schema changes.
- **Accounts.** Sign-in, sign-up, profile and server favorites leave the frontend. The backend keeps its auth routes, unused.
- **A framework switch.** Svelte 5 is not the cause of the problems in the audit. The problems are layout, CSS and flow problems, so they would follow the code to Solid or React.
- **New social features.** Comments, ratings and lists are out of scope.

## The stack stays on Svelte and adds shadcn-svelte

- **Components: shadcn-svelte on bits-ui.** shadcn-svelte 1.8.2 and bits-ui 2.24.1 support Svelte 5 runes and Tailwind v4, and both released in the last three weeks. Components are copied into the repository, so the project owns the code. The main risk is that one person writes most of bits-ui.
- **Icons: keep Phosphor.** The shadcn-svelte CLI supports Phosphor as its icon library. Add `sveltePhosphorOptimize()` to `vite.config.ts` to fix slow compiles from root imports in 25 files.
- **Effects: a few MagicUI pieces, ported.** SikandarJODD/animations is the only maintained Svelte 5 port of MagicUI. Use its CSS-only pieces, such as shine border and marquee. Skip the pieces that need `motion-sv`, because nobody has measured their bundle cost.
- **HeroUI is a visual reference only.** It has no Svelte port.
- **Stitch is for exploring layouts, not final code.** Its screens are HTML and Tailwind, so a chosen layout is rebuilt by hand in Svelte with the components above.
- **Avoid the shadcn-svelte drawer.** It depends on `vaul-svelte`, which has had no stable release since 2024. Use the sheet component instead.

## Login leaves the frontend and history stays in the browser

The code already supports this plan. Every progress write goes to `localStorage` first, signed in or not, and the title and watch pages already resume from local data only.

The removal deletes 8 source files and changes 14 more. Four parts need new work, not only deletion:

- **The home "Continue watching" rail reads only the server today.** It must read local history, and its remove button must delete the stored entry.
- **Export and Clear history live only on `/profile`.** They move to `/history` or the settings dialog before `/profile` is deleted.
- **Favorites are stored only on the server.** They leave with login, and history covers the need for now. See [the decisions](#the-five-open-decisions-are-settled).
- **The local history store needs hardening.** Its reads and writes are not wrapped in `try`, and its writes skip the position checks that the server path applies.

The full file list is in [the audit](audit.md#removing-login-touches-22-files-and-7-test-files).

## Each page is checked the same way before it ships

Each rebuilt page passes these checks before it merges into `redesign/v2`:

- **Screenshots at 1920, 1440, 1280, 768 and 390 pixels wide,** taken with Playwright against real API data.
- **A Lighthouse run on mobile and desktop.** The budget is LCP under 2.5 s, CLS under 0.1, and an accessibility score of at least 95.
- **An axe scan** with no serious or critical issues.
- **`pnpm check` and `pnpm test` pass,** and every route in the Playwright smoke test passes.

## The five open decisions are settled

The owner answered these on 16 December 2026.

1. **Favorites are dropped for now.** History alone covers the need while Eruki has one user. Favorites can return with a future login, or as a local list if history turns out not to be enough. This waits on the owner's final confirmation.
2. **No accounts need migrating.** The owner is the only user, so no release copies server data into `localStorage`.
3. **Covers get a smaller size from the backend.** The owner approved the backend changes this needs. The API adds a medium cover next to the extra-large one, and thumbnails use the medium size.
4. **Phones get a bottom navigation bar.** It is designed in phase 2 with the mockups, and it follows common patterns so it needs no learning. Patterns worth taking from miruro.tv, from a study in another chat that this audit did not check:
   - Search suggestions appear while typing, with year, format and score.
   - History is stored on the device and can be searched and cleared.
   - The episode, audio and filters live in the URL, so they survive a refresh and can be shared.

   Its weak spots to avoid are a banner that fills the top of a phone screen, a player that leaves the screen on scroll, and episode buttons about 28 pixels tall.
5. **The frontend deploys on Cloudflare Pages.** The backend's deploy guide, which says Workers, is wrong. Nothing in the deploy has to change for the redesign:
   - `wrangler.jsonc` says Pages builds from the dashboard's own settings, which points to Pages git integration. Pages makes a preview deployment for each pushed branch by default, so `redesign/v2` may already have a preview URL. Check the project's Deployments tab, because branch previews can be turned off.
   - Cache headers come from `setHeaders` in each `load` function, which `adapter-cloudflare` passes through on Pages.
   - `wrangler.jsonc` uses the Workers format (`main` and `assets`), so Pages likely ignores it and it serves only `wrangler dev`. A Pages-format file with `pages_build_output_dir` would end the Pages-or-Workers confusion. That is an optional cleanup, not a blocker.
