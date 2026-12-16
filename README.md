# Eruki frontend

Eruki is an anime streaming site. This repository is the SvelteKit frontend. The API lives in [eruki-be](https://github.com/ReverInc/eruki-be).

## Run it locally

Requires pnpm 10 and Node 22.17 or later. Cloudflare builds use the version in `.node-version` (Node 26).

```sh
pnpm install
cp .env.example .env   # point PUBLIC_API_BASE at an API
pnpm dev
```

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server on http://localhost:5173 |
| `pnpm build` | Production build for Cloudflare Workers |
| `pnpm preview` | Runs the built Worker locally in `workerd` |
| `pnpm check` | Type check |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | Playwright smoke test |

## Deploy on Cloudflare Workers

The site deploys as the Worker `eruki-web`, configured in `cloudflare.config.ts`. `PUBLIC_API_BASE` is set there, so the Worker needs no dashboard variables.

Deploys run through [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/), connected to this repository:

| Setting | Value |
|---|---|
| Production branch | `master` |
| Build command | `pnpm build` |
| Deploy command | `npx cf deploy` |
| Preview builds | On, for every other branch |
| Preview command | `npx cf previews deploy` |

Each push to a branch other than `master` gets a preview URL. The API answers browsers only from origins listed in its `CORS_ORIGIN`, so add a preview's origin there before testing it in a browser.

## Design

Read [DESIGN.md](DESIGN.md) before changing the UI. Tokens live in `src/app.css`.
