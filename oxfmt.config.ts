import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export default defineConfig({
  ...ultracite,
  ignorePatterns: [
    ...(ultracite.ignorePatterns ?? []),
    "action/**",
    "dist/**",
    "moon.yml",
    ".moon/**/*.yml",
    ".artifacts/**",
    ".tmp/**",
    ".worktrees/**",
    ".agents/skills/**",
    "CHANGELOG.md",
    "pnpm-lock.yaml",
  ],
});
