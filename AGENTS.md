# Reproduire Agent Guide

<!-- nestor:agents-core:start -->

This repository is a GitHub Action (`Hebilicious/reproduire`) bundled as a single Node 24 ESM entrypoint at `action/index.mjs`.

## Repository layout

- `src/index.ts` — Action entrypoint that executes `run()`.
- `src/action.ts` — Core event filtering and issue commenting workflow.
- `src/utils.ts` — Input resolution, Octokit client creation, and workspace message lookup (`.github/reproduire/needs-reproduction.md`).
- `src/message.ts` — Default Markdown comment template.
- `action.yaml` — GitHub Action manifest (`runs.using: node24`, `runs.main: action/index.mjs`).
- `action/index.mjs` — Committed standalone bundle built with `tsdown`.
- `test/` — Unit tests and consumer subprocess integration tests against `action/index.mjs`.
- `kazix.pkl` — Kazix release configuration.
- `.agents/skills/` — Project-local skills (`.claude/skills` symlinks to `../.agents/skills`).

## Development and verification

Toolchains are pinned in `.prototools` (`proto`, `moon`, `node`, `pnpm`, `kazix`).

- Install dependencies: `pnpm install --frozen-lockfile`
- Run all checks (format, lint, typecheck, tests, bundle freshness, Kazix check): `moon run app:verify`
- Format code: `moon run app:format`
- Lint code (Oxlint, type-aware): `moon run app:lint`
- Type-check (TypeScript 7): `moon run app:typecheck`
- Build the committed Action bundle: `moon run app:build`
- Run unit and bundle integration tests (Vitest): `moon run app:test`
- Validate Kazix release config: `moon run app:kazix-check`

Whenever `src/` or runtime dependencies change, run `moon run app:build` and commit the updated `action/index.mjs`. CI runs `moon run app:verify`, which fails if `action/index.mjs` is stale.

## Branches and pull requests

- Work on a dedicated branch or worktree off `main`, never commit directly to `main`.
- Use Conventional Commits for PR titles and squash merges.
- Link related issues/PRs and preserve `Co-authored-by` trailers for attributed external fixes.

## Releases

Releases are automated via Kazix (`kazix.pkl` + `.github/workflows/release.yml` using `kazix-app` OIDC).

- Add a release note when making a consumer-visible change: `kazix note add`
- Validate the branch note before pushing: `kazix check` (kazix-app enforces it on pull requests, except Renovate branches)
- Preview the next release: `kazix release plan`
- Pushing to `main` creates/updates the Kazix release PR; merging that PR tags `v{version}`, publishes the GitHub Release, and updates the floating major Action tag (`v{major}`).

<!-- nestor:agents-core:end -->

For maintenance, issue triage, PRs, modernization and releases, read the [Nestor skill](.agents/skills/nestor/SKILL.md).
