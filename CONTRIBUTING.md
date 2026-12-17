# Contributing to Eruki

Thanks for helping. This guide covers how to propose a change and what a pull request needs before it can merge. To set up the project, follow [Run it locally](README.md#run-it-locally-in-two-commands) in the README first.

## Contents

- [Open an issue before large changes](#open-an-issue-before-large-changes)
- [Work on a branch in your fork](#work-on-a-branch-in-your-fork)
- [Write commits as Conventional Commits](#write-commits-as-conventional-commits)
- [Follow DESIGN.md for every UI change](#follow-designmd-for-every-ui-change)
- [Run the checks before you open a pull request](#run-the-checks-before-you-open-a-pull-request)
- [The maintainer approves every merge](#the-maintainer-approves-every-merge)

## Open an issue before large changes

Small fixes, such as a typo or a one-file bug fix, can go straight to a pull request. For a new feature, a new page or a change to the design system, open an issue first and describe what you want to change. Agreeing on the idea first saves you from building something that won't merge.

Use the issue templates for bug reports and feature ideas.

## Work on a branch in your fork

1. Fork the repository and clone your fork.
2. Create a branch from `master`. Name it after the type of change and a short description, such as `fix/hero-autoplay` or `feat/episode-filter`.
3. Keep one change per pull request. A bug fix and an unrelated refactor go in separate pull requests.
4. Before you open the pull request, update your branch with the latest `master`.

## Write commits as Conventional Commits

Pull requests merge with a merge commit, so every commit in your branch lands on `master` as written. Each commit message starts with a type and an optional scope:

```text
fix(player): keep the pause hint visible on phones
feat(search): filter results by season
docs(readme): explain the local API setup
```

| Type | Use it for |
|---|---|
| `feat` | A new feature users can see |
| `fix` | A bug fix |
| `style` | Design tokens and visual polish with no new behaviour |
| `refactor` | Code changes that don't change behaviour |
| `test` | Tests only |
| `docs` | Documentation only |
| `build` | Build setup, deploy config or dependencies |
| `chore` | Repository upkeep, such as config files and cleanup |

Write the summary in the imperative mood, in lower case, with no full stop at the end. Give the pull request title the same format.

## Follow DESIGN.md for every UI change

[DESIGN.md](DESIGN.md) defines the design tokens for colour, type, spacing, radius, motion, layout, media, interaction states and layers. The tokens themselves live in `src/app.css`.

- Use the tokens. Don't use arbitrary values such as `p-[13px]` or a hex colour in a component.
- If no token fits, explain why in the pull request. A new token changes `src/app.css` and DESIGN.md in the same pull request.
- Design for desktop first, then check phone widths. Both matter.

## Run the checks before you open a pull request

Run these commands from the repository root. All of them must pass.

```sh
pnpm check
pnpm test
pnpm run "/^check:(?!watch)/"
```

The last command runs the nine design checks in `scripts/`. To run one alone, use its own script, such as `pnpm check:spacing`.

If you change a page's behaviour, also run `pnpm test:e2e`. It needs Playwright's Chromium, which `pnpm exec playwright install chromium` downloads.

For a UI change, add before and after screenshots to the pull request, at a desktop width and a phone width.

## The maintainer approves every merge

Every pull request needs the maintainer's approval before it can merge, and only the maintainer merges. A new commit after an approval needs a new approval.

Cloudflare may not build a preview for a pull request from a fork. In that case, the maintainer checks your branch locally or on a preview of their own.

By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).
