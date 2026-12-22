---
name: testing
description: "Govern tests and verification in Hebilicious/reproduire. Use when writing, updating, or diagnosing unit or bundle integration tests."
---

# Testing

Retain one proof per user-visible behavior at the cheapest public seam that observes it completely.

## Seams

- **Unit (`test/action.test.ts`):** Core decision rules in `src/action.ts` and `src/utils.ts` (PR skipping, empty issue body skipping, label matching, custom workspace template lookup, error reporting via `setFailed`).
- **Consumer bundle integration (`test/bundle.integration.test.ts`):** Spawns the actual committed `action/index.mjs` bundle in a Node subprocess against a local HTTP mock of `GITHUB_API_URL` with real GitHub Actions environment variables (`GITHUB_EVENT_PATH`, `GITHUB_WORKSPACE`, `INPUT_LABEL`, `INPUT_REPO-TOKEN`). This proves bundling, ESM resolution, and runtime execution end-to-end.

## Reliability rules

- Never add retries (`retry: 0` in `vitest.config.ts`) or arbitrary `sleep` calls.
- Never assert wall-clock durations; timeouts exist only as hang guards.
- Never mock what can be executed directly — the bundle test runs the real `action/index.mjs` artifact.
- Delete temporary workspaces created during tests in `finally` blocks.

## Commands

- Focused test run: `pnpm exec vitest run test/action.test.ts`
- Full test suite (tests the committed bundle, so run `moon run app:build` first after changing `src/`): `moon run app:test`
- Full verification suite: `moon run app:verify`
