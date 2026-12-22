import { defineConfig } from "oxlint";
import core from "ultracite/oxlint/core";
import vitest from "ultracite/oxlint/vitest";

export default defineConfig({
  extends: [core, vitest],
  ignorePatterns: [
    ...(core.ignorePatterns ?? []),
    "action/**",
    "dist/**",
    ".artifacts/**",
    ".tmp/**",
    ".worktrees/**",
  ],
  rules: {
    "func-style": ["error", "declaration", { allowArrowFunctions: true }],
    "no-use-before-define": [
      "error",
      { classes: true, functions: false, variables: false },
    ],
  },
});
