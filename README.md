# Eruki frontend

Eruki is an anime streaming site at [eruki.walver.dev](https://eruki.walver.dev). This repository is its SvelteKit frontend, deployed as a Cloudflare Worker. Eruki hosts no video. Episodes play in third-party players embedded in an iframe.

Both the frontend and the backend are still in development, so expect breaking changes. The backend repository is private and may stay private. You can still work on the frontend, because it runs against the live API.

Want to help? Read [CONTRIBUTING.md](CONTRIBUTING.md).

## Run it locally in two commands

You need Node 22.17 or later and pnpm 10. Cloudflare builds use the version in `.node-version` (Node 26), so match it if you can.

```sh
pnpm install
pnpm dev
```

The dev server runs on http://localhost:5173 and talks to the live API at `https://eruki-api.walver.dev`. You need no API key and no `.env` file.

## Every change passes the same checks

| Command | What it does |
|---|---|
| `pnpm check` | Type check with `svelte-check` |
| `pnpm test` | Unit tests with Vitest |
| `pnpm run "/^check:(?!watch)/"` | All nine design checks, one per system in [DESIGN.md](DESIGN.md) |
| `pnpm test:e2e` | Playwright smoke tests in Chromium, against the live API |
| `pnpm build` | Production build for Cloudflare Workers |
| `pnpm preview` | Runs the built Worker locally in `workerd` |

Each design check, such as `pnpm check:spacing`, fails when code uses a value outside that system's tokens.

## Where the code lives

| Path | What it holds |
|---|---|
| `src/routes/` | Pages, one folder per URL |
| `src/lib/api/` | API client, endpoints and Zod schemas for API responses |
| `src/lib/domain/` | Plain logic with no UI, such as airing times, episodes and slugs |
| `src/lib/features/` | Components and state for one feature, such as the player or watch history |
| `src/lib/ui/` and `src/lib/components/ui/` | Shared components |
| `src/app.css` | Design tokens, which [DESIGN.md](DESIGN.md) explains |
| `e2e/` | Playwright smoke tests |

Watch history and saved titles stay in the browser. There are no accounts.

## Merges to master deploy the site

Cloudflare Workers Builds deploys `master` to eruki.walver.dev and builds a preview for other branches. The footer shows the version, `1.0.0-alpha.N` under [SemVer](https://semver.org), and the commit it was built from. [CHANGELOG.md](CHANGELOG.md) lists what each version changed.

## License

[MIT](LICENSE)
