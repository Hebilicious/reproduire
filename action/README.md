# Reproduire Action

GitHub Actions must be bundled into a single committed file (`action/index.mjs`) to run directly from a repository tag.
Run `moon run app:build` (or `pnpm build`) after changing `src/` or runtime dependencies and commit the updated bundle.
