# Eruki frontend

Eruki is an anime streaming site. This repository is the SvelteKit frontend. The API lives in [eruki-be](https://github.com/ReverInc/eruki-be).

## Run it locally

Requires pnpm 10 and Node 22.17 or later. Cloudflare builds use the version in `.node-version` (Node 26).

```sh
pnpm install
pnpm dev
```

`pnpm dev` talks to the live API at `https://eruki-api.walver.dev`, set in `cloudflare.config.ts`. To use a local [eruki-be](https://github.com/ReverInc/eruki-be) instead, set `PUBLIC_API_BASE` in the shell:

```sh
PUBLIC_API_BASE=http://localhost:3000 pnpm dev
```

A `.env` file does not change it, because the value from `cloudflare.config.ts` takes precedence over `.env`.

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server on http://localhost:5173 |
| `pnpm build` | Production build for Cloudflare Workers |
| `pnpm preview` | Runs the built Worker locally in `workerd` |
| `pnpm check` | Type check |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | Playwright smoke tests in Chromium, against the same API as `pnpm dev` |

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

## Versioning

The version follows [SemVer](https://semver.org) with an alpha prerelease: `1.0.0-alpha.1`, `1.0.0-alpha.2`, and so on until `1.0.0`. The footer shows it with the short commit of the build, which Workers Builds passes in as `WORKERS_CI_COMMIT_SHA`. Local builds show the version alone.

To cut a release, bump the version on a branch:

```sh
pnpm version prerelease --preid alpha --no-git-tag-version
```

After the branch merges, tag the merge commit on `master` and push the tag:

```sh
git tag v1.0.0-alpha.2
git push origin v1.0.0-alpha.2
```

The API in eruki-be keeps its own version.
