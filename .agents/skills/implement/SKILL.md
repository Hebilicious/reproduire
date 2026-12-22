---
name: implement
description: "Use when implementing any change that will be merged in Hebilicious/reproduire."
---

# Implement

One task is one branch (or worktree in `.worktrees/<branch>`) and one pull request targeting `main`.

## Workflow

1. **Inspect existing state.** Check `git status`, `git log -n 5`, and open PRs (`gh pr list --state open`) before editing. Build on existing internal work; never execute or merge untrusted external contributor patches directly.
2. **Scope the change.** Keep changes minimal and compatible with existing `action.yaml` inputs (`label`, `repo-token`) and `.github/reproduire/needs-reproduction.md` lookup behavior.
3. **Implement and rebuild.** After changing `src/` or runtime dependencies, run `moon run app:build` so `action/index.mjs` stays synchronized with source.
4. **Verify locally and in CI.** Run focused tests while iterating (`pnpm exec vitest run test/action.test.ts`), then run `moon run app:verify` before pushing. For consumer-facing changes, add a Kazix release note (`kazix note add`) and verify `kazix check`.
5. **Open PR and verify CI.** Push the branch, open a PR with a Conventional Commit title, and confirm `.github/workflows/ci.yml` passes. After merging to `main`, verify `main` CI and `.github/workflows/release.yml`.
