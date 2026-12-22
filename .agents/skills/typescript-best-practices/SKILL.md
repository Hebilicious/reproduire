---
name: typescript-best-practices
description: "TypeScript best practices for Hebilicious/reproduire. Use when reading or editing .ts files."
paths: ["**/*.ts"]
---

# TypeScript Best Practices

- Keep `strict: true`, `noUncheckedIndexedAccess: true`, and `verbatimModuleSyntax: true` clean under TypeScript 7 (`moon run app:typecheck`).
- Use `unknown` instead of `any` for external payloads and caught errors; narrow with explicit checks before use.
- Avoid `as` type assertions unless justified at a verified boundary; prefer `satisfies` or structural narrowing.
- Keep `src/action.ts` decoupled via typed dependency injection (`RunDeps`) so behavior can be tested without module mocking, while `src/index.ts` stays a thin entrypoint for `action/index.mjs`.
- Use Oxlint (`moon run app:lint`) and Oxfmt (`moon run app:format`) — never reintroduce ESLint or Prettier.
- Avoid `console.log` in shipped action code; log through `coreLog` (`@actions/core` `info`).
