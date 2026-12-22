---
name: pr
description: "Use when writing a pull request title and body for Hebilicious/reproduire."
---

# Pull Request Guide

Use a Conventional Commit PR title (`feat:`, `fix:`, `chore:`, `docs:`) because squash merges become commits on `main`.

## Template

```markdown
## Summary

<One or two sentences explaining why the change exists and what changed.>

## Evidence

- **Before:** <failing command, vulnerable dependency, or missing check>
- **After:** <passing command and result, e.g. `moon run app:verify`>

## Merge Danger

**Door:** <one-way or two-way>
**Blast Radius:** <low | medium | high>

## Scope

- <What this PR covers and any intentionally deferred follow-up.>
```

## Rules

- Keep the body concise and grounded in verified commands and diffs.
- Link closed or superseded issues and PRs (`Closes #N`, `Supersedes #N`).
- When reimplementing an outside contributor's fix independently, link the original PR and include their verified `Co-authored-by: Name <email>` trailer in both the commit and the squash merge message.
