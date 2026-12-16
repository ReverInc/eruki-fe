# Eruki frontend audit, December 2026

The current frontend has a sound data layer under a thin design system and a main flow with real bugs. The rigid, generated look comes from one text size, one surface style and no motion on every page. The responsive problems come from layouts tuned for one width. Login can leave the frontend without a backend change, but four parts need new work.

This audit is the evidence for [the redesign goals](goals.md). It reviews commit `2b94cd4` on `master`, and the live site at eruki.walver.dev on 16 December 2026.

## Contents

- [The audit read code, then checked the live site](#the-audit-read-code-then-checked-the-live-site)
- [The live site confirms the main bugs and shows five more](#the-live-site-confirms-the-main-bugs-and-shows-five-more)
- [The main flow has bugs that a redesign must fix](#the-main-flow-has-bugs-that-a-redesign-must-fix)
- [The watch page breaks on smaller screens](#the-watch-page-breaks-on-smaller-screens)
- [The design system exists but the code bypasses it](#the-design-system-exists-but-the-code-bypasses-it)
- [Layouts are tuned for one width](#layouts-are-tuned-for-one-width)
- [Overlays are not accessible dialogs](#overlays-are-not-accessible-dialogs)
- [Performance problems come from preloading and caching](#performance-problems-come-from-preloading-and-caching)
- [Removing login touches 22 files and 7 test files](#removing-login-touches-22-files-and-7-test-files)
- [Several parts are worth keeping](#several-parts-are-worth-keeping)
- [Reference: Svelte UI libraries](#reference-svelte-ui-libraries)
- [Reference: patterns from miruro.tv](#reference-patterns-from-mirurotv)

## The audit read code, then checked the live site

Five agents each audited one slice in parallel: discover pages, title flow, shell and design system, login removal, and outside references. A sixth agent then checked 17 of the main claims against the code. It confirmed 13, found 3 partly right, and found 1 wrong. This document keeps only the claims that held, and it states the limits of the partly right ones.

A second pass opened the live site in a browser at 1440 by 900 and 500 by 900 pixels, without signing in. It also called the public API with plain GET requests. The owner then added three screenshots from their own laptop, at 1920 pixels wide in UTC+7. All screenshots are in [`live/`](live/), and the owner's start with `owner-`.

The audit has four limits:

- **Cover images did not load in the audit browser.** AniList's image CDN refused that browser, so its screenshots show alt text where a cover should be. The owner's screenshots show covers and banners loading normally.
- **The audit browser ran in UTC.** The owner's schedule screenshot covers UTC+7, but only for a visit after 07:00 local time, when the time zone bug does not show.
- **No Lighthouse run.** The audit browser has no DevTools or Lighthouse tool. Performance findings come from load functions and markup, not from measurements.
- **No live view of miruro.tv.** Its pages need JavaScript. Its patterns come from its 2024 open-source code.

## The live site confirms the main bugs and shows five more

The live site confirmed four code findings:

- **"Continue watching" ignores local history.** After one episode was opened, `/history` listed it at 1:10 of 23:40, but the home rail still showed only a sign-in prompt ([mobile home](live/mobile-home.jpg)).
- **The mobile watch page opens scrolled past the player.** At 500 pixels wide, the top of the player loads under the header ([mobile watch](live/mobile-watch.jpg)).
- **Search does not fill the header box.** `/search?q=frieren` shows results, but the header search box is empty ([desktop search](live/desktop-search.jpg)).
- **Posters skip the title page.** Search results, seasonal covers and the home rails link to `/watch`. For the "Latest episodes" rail that is the right target, because each card is one episode ([owner home](live/owner-home-1920.jpg)). For titles, it is not.

It also showed five problems the code reading missed:

- **The seasonal page opens on a season that has not started.** In December, `currentSeason()` returns next year's winter (`src/lib/domain/season.ts:8`). Every card on the default page reads "Upcoming", and the home "Popular this season" rail lists the same unaired titles ([owner seasonal](live/owner-seasonal-1920.jpg)). The fall shows that are airing are one click away.
- **Unaired episodes look playable.** The API lists future episodes when its source knows them: `/api/anime/152677/episodes` returned episodes 11 to 13 with air dates up to 30 December. The watch page offers "Ep 11" as the next button, and both episode lists link to all three. This corrects the earlier claim that the backend lists only aired episodes. That holds for some sources only.
- **The episode list fails for some titles and the page has no fallback.** `/api/anime/207329/episodes` returned a 502 from the API host, twice, while `/health` returned `ok`. The watch page then showed "Couldn't load episodes" and disabled both "Ep" buttons, although the title's episode count was already on the page ([desktop watch](live/desktop-watch.jpg)).
- **The countdown reads "Episode 11 in now".** `NextEpCountdown` prints "in" before `formatCountdown()`, which returns "now" for any time in the past (`src/lib/features/watch/NextEpCountdown.svelte:30`, `src/lib/domain/airing.ts:20`). On the live page it showed this under a date from the previous day.
- **Broken images break the layout.** No `<img>` in the source has an error handler. When a cover fails, its alt text spills over the card and the episode badge, as every screenshot shows. A redesign needs a fallback cover.

The live pages also showed smaller layout problems:

- **The mobile schedule cuts off the selected day.** The day names scroll sideways with a visible scrollbar, and "Wednesday" is cut at the edge ([mobile schedule](live/mobile-schedule.jpg)).
- **Seasonal cards leave gaps.** Cards in one row stretch to the longest synopsis, so short ones end in empty space above their tags ([owner seasonal](live/owner-seasonal-1920.jpg)).
- **The home hero takes half a laptop screen.** At 1920 by 1032 pixels, the banner ends about 600 pixels down, and the first episode row starts near the fold ([owner home](live/owner-home-1920.jpg)).
- **The home "Continue watching" panel loads after the rest of the page.** It appeared between two screenshots and pushed the rails down. This was seen, not measured, so the layout shift score is unknown.
- **`/history` has no empty state.** With no entries, it shows only the sign-in banner.

## The main flow has bugs that a redesign must fix

- **The schedule fetches its week in the server's time zone.** Times and day columns use the browser's time zone, so a viewer in UTC+7 sees correct local times ([owner schedule](live/owner-schedule-1920.jpg)). But the week window and the default day come from the server's `new Date()` (`src/routes/schedule/+page.server.ts:24,38-43`), which is UTC on Cloudflare. For a viewer in UTC+7 this has two narrow effects. Airings on Sunday between 00:00 and 07:00 local time are missing from the week. A visit between 00:00 and 07:00 local time opens on yesterday. The fix is small: send the viewer's offset or compute the window in the browser.
- **Links to upcoming episodes can play the wrong episode.** Schedule rows link to `/watch?ep=N` for an episode that has not aired (`src/lib/features/schedule/ScheduleRows.svelte:54`). When the episode source lists only aired episodes, the watch page falls back to the first listed episode and keeps `?ep=N` in the URL (`src/routes/watch/[id]/[[slug]]/+page.svelte:46-48`). When the source lists future episodes too, the page offers an episode that cannot play yet. See [the live findings](#the-live-site-confirms-the-main-bugs-and-shows-five-more).
- **API failures look like empty results.** All four discover loaders turn an error into `[]` (`src/routes/search/+page.server.ts:71-73`, `seasonal/+page.server.ts:32-34`, `schedule/+page.server.ts:45-47`, `+page.server.ts:16-18`). Users see "No results" when the API is down.
- **Search ignores relevance.** The sort allowlist leaves out `SEARCH_MATCH` and defaults to popularity (`src/routes/search/+page.server.ts:20,30-32`). The API supports a genre filter, but the UI does not offer one.
- **Posters skip the title page.** `PosterCard` links to `/watch` by default, and every caller keeps that default (`src/lib/ui/PosterCard.svelte:36`). The title page is reachable only from the hero's details button and seasonal card titles.
- **Resume logic is written three times.** The title page, the watch page and `watchHref` each decide the resume episode differently (`src/lib/domain/progress.ts:37-40,61-70`, `src/routes/info/[id]/[[slug]]/+page.svelte:99-118`). A finished show can link back to its last episode, which then starts at 0.
- **The player never offers the next episode.** The `ended` message only writes a final progress row (`src/lib/features/player/progress-writer.ts:40-46`). The chosen server resets to the first server on every episode change (`src/routes/watch/[id]/[[slug]]/+page.svelte:72-77`), so a viewer re-picks the server for each episode when the first one is dead.
- **The home "Continue watching" rail ignores local history.** Signed-out viewers see only a sign-in prompt, and the remove button hides the card until the next reload (`src/lib/features/home/ContinueRail.svelte:13-17,35-37,40-69`).

## The watch page breaks on smaller screens

- **The player height follows its width only.** It uses `aspect-video` with no viewport limit, so on a 1080p laptop the controls sit below the fold (`src/lib/features/player/EmbedPlayer.svelte:106-119`).
- **Theater mode does nothing visible.** The player sets `body[data-theater]`, and no CSS reads it (`EmbedPlayer.svelte:118,160`). The theater layout is a `fixed inset-0` box with no backdrop, so the page stays visible and scrollable behind it (`EmbedPlayer.svelte:173`).
- **The previous and next overlays never appear on hover.** They use `group-hover` with no `group` parent, so they show only on keyboard focus (`EmbedPlayer.svelte:257,267`).
- **The episode panel moves the page below the `lg` breakpoint.** Its `scrollIntoView` effect runs on load and on each filter keystroke (`src/lib/features/watch/EpisodePanel.svelte:84-89`). On mobile the panel sits under the player, so the page jumps. On desktop it moves only the inner list.
- **Two episode lists behave differently.** The title page list and the watch page panel differ in default view, filter matching and range logic (`src/lib/features/info/EpisodeList.svelte:29,44-51`, `src/lib/features/watch/EpisodePanel.svelte:26-35`). The title page list always opens on episodes 1 to 100.
- **Touch targets are 24 to 28 pixels** across the player and episode controls (`EmbedPlayer.svelte:292,323`, `EpisodePanel.svelte:101`).

## The design system exists but the code bypasses it

- **Tokens are wrapped instead of used.** The source has 757 arbitrary Tailwind values, and 643 of them are `[var(--token)]` wrappers. The generated color and radius utilities are never used. There are also 73 inline `style=` attributes and about 30 hard-coded colors. Count them with `rg -o --no-filename '[a-z0-9-]+-\[[^\]\s]+\]' src -g '*.svelte' -g '*.ts' -g '*.css' | wc -l`.
- **The inline border beats the hover border.** `PosterCard` sets `style="border: var(--border-hairline)"`, so its `group-hover:border-*` class never applies (`src/lib/ui/PosterCard.svelte:44`).
- **The main transition token is invalid.** `--transition-fast: 0.18s ease` is used 56 times as `duration-[var(--transition-fast)]`. A duration cannot hold a timing function, so the value falls back to 0 s and those hovers snap (`src/app.css:36`). This is reasoned from the CSS spec, not observed in a browser.
- **Nothing animates in or out.** The source has no Svelte transitions. The drawer, dialogs, search sheet and toasts appear and disappear instantly.
- **Type and surfaces are flat.** 92 percent of text size classes are `text-xs` or `text-sm`. Section headings share one small grey style. The surface colors differ by a contrast ratio of 1.06 to 1.12, so every card needs a hairline border to stand out.
- **No shared button exists.** The source has 63 hand-styled `<button>` elements and no `cn()` helper.

## Layouts are tuned for one width

- **Breakpoints thin out above 1024 pixels.** The source uses `sm:` 28 times, `md:` 24, `lg:` 40, `xl:` 2 and `2xl:` 0, but the page container grows to 1760 pixels.
- **The page container is copied 11 times and has drifted.** The watch page drops `lg:px-8`, so it has a 16 pixel gutter on desktop (`src/routes/watch/[id]/[[slug]]/+page.svelte:180`). The footer edge sits 8 pixels off the content edge (`src/lib/ui/Footer.svelte:40`).
- **Mobile has no persistent navigation.** Navigation lives only in a drawer, and the nav list is defined 4 times with different active-route rules (`src/lib/ui/TopBar.svelte:34`, `src/lib/ui/Drawer.svelte:32`).
- **The desktop search palette forgets the query.** On `/search` the palette is not filled from `?q`, so refining a search means retyping it (`src/lib/features/search/search.svelte.ts:21`).

## Overlays are not accessible dialogs

- **The drawer is a plain `<nav>`.** It has no `aria-modal`, no inert background and no scroll lock (`src/lib/ui/Drawer.svelte:112-120`).
- **The search sheet and settings dialog do not trap focus.** The search sheet has no dialog role (`src/lib/features/search/SearchSheet.svelte:74-87`). The settings dialog has two unlabelled selects (`src/lib/features/settings/SettingsModal.svelte:98,134`).
- **Nothing is announced.** The source has no `aria-live` region and no skip link. Toasts render under dialog backdrops (`src/routes/+layout.svelte:55-57`).
- **Home and `/schedule` have no `h1`.**
- **Contrast mostly passes.** Every text token meets AA on the main backgrounds. Muted text fails on the highest surface (4.09:1) and on the accent wash (4.46:1).

## Performance problems come from preloading and caching

- **Hovering a grid fetches title data and episode lists.** `app.html` preloads on hover, and posters link to `/watch`, whose loader fetches the title and its episodes (`src/app.html:9`, `src/routes/watch/[id]/[[slug]]/+page.server.ts:19-20`). A mouse sweep across the home page fires many of these requests.
- **No page sets cache headers.** The source has no `setHeaders` or `Cache-Control`. The API already caches for 300 to 3600 seconds (`eruki-be` `src/routes/anime.ts:10-14`), so pages can match that.
- **Thumbnails download large covers.** The API returns only the extra-large cover image, so a 40 pixel thumbnail downloads an image of about 460 pixels.

## Removing login touches 22 files and 7 test files

The backend needs no change. Session checks run only on `/api/user/*` and `/api/report`, rate limits are per IP, and `/api/report` accepts anonymous reports.

| Action | Files |
|---|---|
| Delete | `features/auth/session.svelte.ts`, `AuthModal.svelte`, `FavoriteButton.svelte`, `api/endpoints/auth.ts`, `api/endpoints/user.ts`, `api/schemas/user.ts`, `routes/profile/+page.svelte`, `hooks.server.ts` |
| Rewrite | `features/home/ContinueRail.svelte` (read local history), `features/history/history-service.ts` (local only) |
| Simplify | `api/client.ts`, `routes/+layout.svelte`, `ui/TopBar.svelte`, `ui/Drawer.svelte`, `ui/Footer.svelte`, `routes/history/+page.svelte`, `features/history/local-history.ts`, `domain/progress.ts`, `features/watch/InfoBlock.svelte`, `routes/info/[id]/[[slug]]/+page.svelte`, `app.d.ts`, `domain/activity.ts` |
| Update tests | `hooks.server.test.ts`, `api/client.test.ts`, `endpoints.test.ts`, `schemas.test.ts`, `history-service.test.ts`, `progress.test.ts`, `e2e/smoke.spec.ts` |

Do these steps before the deletes:

1. Move Export and Clear history from `/profile` to `/history` or the settings dialog.
2. Move `sanitizePosition` and `sanitizeDuration` from `api/endpoints/user.ts` into `domain/progress.ts`, and apply them to local writes.
3. Wrap the `localStorage` reads and writes in `local-history.ts` in `try`, as `watch/prefs.ts` does.
4. Decide what happens to favorites.

Viewers lose cross-device history and all favorites in the UI. The data stays in Postgres.

## Several parts are worth keeping

- **The API layer.** Endpoints are typed, responses are parsed with zod, and every discover filter lives in the URL.
- **The embed protocol.** `messages.ts`, `progress-writer.ts` and `skip.ts` check message origins, throttle writes, and flush progress on episode change. Tests cover all three.
- **Streaming episodes.** The title page renders before the slow episode source answers, with separate loading and failed states and a retry (`src/lib/features/watch/load-episodes.ts`).
- **The search store.** `search.svelte.ts` is debounced, guards against races, and keeps recent searches. It can sit behind a shadcn-svelte Command component.
- **Honest data.** Filler and recap flags stay unknown instead of "no", and aired and planned episode counts are shown apart.
- **`Seo.svelte`, the error page and the focus ring.**

## Reference: Svelte UI libraries

Versions and dates come from the npm registry on 2026-12-16. Star counts come from cached GitHub pages and are approximate.

| Library | Latest | Svelte 5 | Tailwind v4 | Verdict |
|---|---|---|---|---|
| shadcn-svelte | 1.8.2 (2026-11-25) | Yes | Yes | Use. Copied into the repo, MIT. |
| bits-ui | 2.24.1 (2026-12-11) | Yes | Headless | Use, under shadcn-svelte. One main maintainer. |
| SikandarJODD/animations (MagicUI port) | Registry only | Yes | Yes | Use the CSS-only pieces. One maintainer. |
| phosphor-svelte | 3.1.1 (2026-10-09) | Yes | n/a | Keep, with `sveltePhosphorOptimize()`. |
| @lucide/svelte | 1.92.0 (2026-12-15) | Yes | n/a | Not needed, since shadcn-svelte supports Phosphor. |
| Skeleton | 5.0.7 (2026-12-01) | Yes | Yes | Skip. Healthy, but a different look, installed as a dependency. |
| Melt UI | 0.86.6 (2025-03-28) | Stores API | n/a | Skip. No commits since 2025-09. |
| Flowbite-Svelte | 1.33.1 (2026-04-07) | Yes | Yes | Skip. No commits since 2026-06. |
| HeroUI | 3.2.9, React only | No | Yes | Visual reference only. |

## Reference: patterns from miruro.tv

These patterns come from miruro.tv's 2024 open-source code. Its license forbids commercial use, so borrow patterns and never copy code.

1. **Long episode lists use ranges of 100 that open on the current episode.** The list has search by number or title, and a list, grid or thumbnail view that is remembered per show.
2. **The player and episode list sit side by side on desktop with matched heights.** They stack below about 1000 pixels.
3. **One control row sits under the player.** It holds autoplay, auto-skip, previous, next and auto-next, remembers its settings, and has keyboard shortcuts.
4. **Sub, dub and server are picked from one small table.** It shows the current episode and a countdown to the next one, and it is remembered per show.
5. **"Continue watching" sits right under the hero.** Each card has a progress bar and a remove button.
6. **Search is keyboard first.** `/` focuses it, arrow keys and Enter move through results, and the dropdown shows the key hints.
