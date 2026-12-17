# Eruki frontend

Eruki is an anime streaming site at [eruki.walver.dev](https://eruki.walver.dev). This repository is its SvelteKit frontend, deployed as a Cloudflare Worker. The API lives in [eruki-be](https://github.com/ReverInc/eruki-be).

Eruki hosts no video. Episodes play in third-party players embedded in an iframe.

Want to help? Read [CONTRIBUTING.md](CONTRIBUTING.md).

## Run it locally in two commands

You need Node 22.17 or later and pnpm 10. Cloudflare builds use the version in `.node-version` (Node 26), so match it if you can.

```sh
pnpm install
pnpm dev
```

The dev server runs on http://localhost:5173 and talks to the live API at `https://eruki-api.walver.dev`. You need no API key and no `.env` file.

To use a local [eruki-be](https://github.com/ReverInc/eruki-be) instead, set `PUBLIC_API_BASE` in the shell. A `.env` file does not work for this, because `cloudflare.config.ts` sets the value and takes precedence over `.env`.

```sh
PUBLIC_API_BASE=http://localhost:3000 pnpm dev
```

## Every change passes the same checks

| Command | What it does |
|---|---|
| `pnpm check` | Type check with `svelte-check` |
| `pnpm test` | Unit tests with Vitest |
| `pnpm run "/^check:(?!watch)/"` | All nine design checks, one per system in [DESIGN.md](DESIGN.md) |
| `pnpm test:e2e` | Playwright smoke tests in Chromium, against the same API as `pnpm dev` |
| `pnpm build` | Production build for Cloudflare Workers |
| `pnpm preview` | Runs the built Worker locally in `workerd` |

Each design check, such as `pnpm check:spacing`, fails when code uses a value outside that system's tokens. The scripts live in `scripts/`.

## Where the code lives

| Path | What it holds |
|---|---|
| `src/routes/` | Pages, one folder per URL |
| `src/lib/api/` | API client, endpoints and Zod schemas for API responses |
| `src/lib/domain/` | Plain logic with no UI, such as airing times, episodes and slugs |
| `src/lib/features/` | Components and state for one feature, such as the player or watch history |
| `src/lib/ui/` and `src/lib/components/ui/` | Shared components |
| `src/app.css` | Design tokens |
| `e2e/` | Playwright smoke tests |

Watch history and saved titles stay in the browser. There are no accounts.

## Design rules live in DESIGN.md

Read [DESIGN.md](DESIGN.md) before you change the UI. It sets the colours, type, spacing and other tokens, and the design checks enforce them.

## Deploys run on Cloudflare Workers Builds

This section is for the maintainer. Workers Builds is connected to this repository and deploys the Worker `eruki-web`, configured in `cloudflare.config.ts`.

| Setting | Value |
|---|---|
| Production branch | `master` |
| Build command | `pnpm build` |
| Deploy command | `npx cf deploy` |
| Preview builds | On, for every other branch |
| Preview command | `npx cf previews deploy` |

A preview needs its origin added to the API's `CORS_ORIGIN` before it works in a browser.

## Versions follow SemVer with an alpha prerelease

The version runs `1.0.0-alpha.1`, `1.0.0-alpha.2` and so on until `1.0.0`. The footer shows it with the short commit of the build, which Workers Builds passes in as `WORKERS_CI_COMMIT_SHA`.

To cut a release, bump the version on a branch, then tag the merge commit on `master`:

```sh
pnpm version prerelease --preid alpha --no-git-tag-version
# after the branch merges
git tag v1.0.0-alpha.2
git push origin v1.0.0-alpha.2
```

The API in eruki-be keeps its own version.

## License

[MIT](LICENSE)
