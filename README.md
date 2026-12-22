# Reproduire

GitHub Action that adds a custom message to incomplete issues. This action is intended for repositories where contributors need to submit issues with a reproduction. It posts an automated comment on issues that are missing a reproduction when a configured label is applied.

## Add a message when an issue is flagged as incomplete

Set up the Reproduire action with a workflow file in your repository (e.g. `.github/workflows/reproduire.yml`):

```yaml
name: Reproduire
on:
  issues:
    types: [labeled]

permissions:
  issues: write

jobs:
  reproduire:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: Hebilicious/reproduire@v0
        with:
          label: needs-reproduction # Optional, defaults to needs-reproduction
```

### Inputs

| Input | Required | Default | Description |
| --- | --- | --- | --- |
| `label` | No | `needs-reproduction` | Label that triggers Reproduire to post a comment. |
| `repo-token` | No | `${{ github.token }}` | Token used to authenticate issue comment creation. |

You can override the default comment by creating `.github/reproduire/needs-reproduction.md` in your repository.

## Automatically close incomplete issues

You can use another action to automatically close labeled issues after a certain amount of time. Set up the [stale](https://github.com/actions/stale) action in your repository (e.g. `.github/workflows/reproduire-close.yml`):

```yaml
name: Close incomplete issues
on:
  workflow_dispatch:
  schedule:
    - cron: "30 1 * * *" # run every day

permissions:
  issues: write

jobs:
  stale:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/stale@v11
        with:
          days-before-stale: -1 # Issues and PRs are never flagged stale automatically.
          stale-issue-label: needs-reproduction # Label that flags an issue as stale.
          only-labels: needs-reproduction # Only process these issues.
          days-before-issue-close: 7
          ignore-updates: true
          remove-stale-when-updated: false
          close-issue-message: This issue was closed because it was open for 7 days without a valid reproduction.
          close-issue-label: closed-by-reproduire
```

## Development

Requires Proto-managed toolchains pinned in `.prototools` (`node`, `pnpm`, `moon`, `kazix`):

```bash
pnpm install --frozen-lockfile
moon run app:verify
```

After editing `src/` or runtime dependencies, rebuild and commit `action/index.mjs`:

```bash
moon run app:build
```
