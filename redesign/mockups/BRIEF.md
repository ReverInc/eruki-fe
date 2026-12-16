# Brief for direction agents (phase 2 of the Eruki redesign)

Goal: give the owner 2-3 distinct visual directions to pick from, each mocked up as static HTML for the home, title info and watch pages. The owner says the current UI is "very rigid and heavily AI-generated" and not fully responsive. Desktop first (owner's laptop is 1920x1032), phone must still work.

## Read first
- /home/claude/eruki-fe/redesign/goals.md and /home/claude/eruki-fe/redesign/audit.md (what is broken and the six goals).
- /home/claude/eruki-fe/redesign/live/owner-home-1920.jpg and owner-seasonal-1920.jpg (the current look, to move away from).
- /home/claude/google-labs-code/stitch-skills/plugins/stitch-utilities/skills/taste-design/SKILL.md (anti-generic rules; apply with judgement, the owner likes shadcn/ui, HeroUI and MagicUI: modern, minimal).
- The two reference DESIGN.md files named in your direction, under /home/claude/voltagent/awesome-design-md/design-md/<name>/. Take ideas, never copy a brand.

## Files you own
Only write inside /home/claude/eruki-fe/redesign/mockups/<your-dir>/. Do not edit shared/, vendor/, other directions, or anything else in the repo. Do not git commit or push. Do not call any mcp__hearthbot__ tool.

Make home.html, info.html, watch.html and README.md. Each page loads:
- ../vendor/tailwindcss-browser-4.3.5.js (Tailwind v4 in the browser; define tokens in a `<style type="text/tailwindcss">@theme { ... }</style>` block so they become utilities like bg-surface-2, not `[var(--x)]` wrappers).
- ../vendor/phosphor-2.1.2/regular/style.css (and fill/ or bold/ if needed). Icons are `<i class="ph ph-play"></i>`, `ph-fill ph-play`, `ph-bold ...`.
- ../shared/fallback.css and ../shared/data.js (window.ERUKI: trending, detail, history, schedule, img(src, alt, color, cls), esc). Render lists from this data with template strings; use ERUKI.img for every cover/banner/character image so failures show tinted fallback art (you may restyle .eruki-img). Escape text with ERUKI.esc.
- Fonts from fonts.googleapis.com only. No other network hosts work here (jsdelivr, unpkg and AniList are blocked).
Put shared CSS/JS for your three pages in your folder (e.g. style.css, app.js) to avoid repeating it.

## What each page must show
- Shell: header or sidebar per your direction; search box (show the instant-suggestion dropdown open in one desktop state is a plus: poster, title, year, format, score); on phones a bottom nav bar with Home, Search, Schedule, History (44px targets, active state). No login, no profile, no favorites. A skip link. One h1 per page.
- home.html: a hero that does NOT eat the screen (the current one ends ~600px down at 1920x1032; content must start above the fold), "Continue watching" right under it from ERUKI.history (progress bar, "Ep 9 · 6 min left", remove button), latest episodes (episode cards link to watch), popular this season (poster cards link to info.html), a small "airing next" schedule strip from ERUKI.schedule. Times in WIB (UTC+7), e.g. 1797602400 = Fri 18 Dec, 21:00.
- info.html for ERUKI.detail (The Apothecary Diaries Season 3): banner, English title as h1 with romaji/native, score/studio/season/status/genres, synopsis, primary action "Continue Ep 9" (from history) plus "Ep 1" secondary, the episode list (episode 12 is unaired: not a link, shows "Airs Fri 18 Dec"), characters with voice actors, relations (prequel/sequel), recommendations.
- watch.html for episode 9 of the same title: the player (a dark 16:9 frame with drawn controls; no real video) must fit the 1920x1032 and 1440x900 viewport with its controls visible; episode list beside it on desktop, under it on mobile, scrolled to the current episode; a control row (prev, next, auto-next, auto-skip intro) and a compact sub/dub + server picker; next-episode note ("Ep 12 airs Fri 18 Dec, 21:00 WIB"), not "in now". Title info block below.
- Motion: real but restrained CSS (hover/press states, a staggered entrance for rails, smooth progress). Respect prefers-reduced-motion. Animate only transform and opacity.
- Accessibility: visible focus, AA contrast, 44px touch targets on phones, no horizontal scroll at 390px.

## Verify, then iterate
Run `python3 -I /home/claude/eruki-fe/redesign/mockups/shared/shoot.py /home/claude/eruki-fe/redesign/mockups/<your-dir>`. It writes shots/<page>-<desktop|laptop|mobile>[-full].png and prints JS errors and horizontal overflow. Covers always show the fallback art here (AniList is blocked); that is expected. Look at every screenshot with the Read tool, fix what looks generic, broken or cramped, and re-run until it is something a good product studio would ship. At least two rounds.

## README.md (in your folder, under 40 lines)
Lead with the direction's idea in two sentences. Then: how it fixes the audit's top problems (rigid look, half-screen hero, flat type, no motion, posters skipping info, watch page not fitting), the tokens (color roles with hex, fonts, type scale, radii, shadows, motion durations/easing), and what you'd still change. Plain sentences.

## Report back
PASS / ISSUES / BLOCKED, the screenshot paths, and anything you could not do. Keep it short.
