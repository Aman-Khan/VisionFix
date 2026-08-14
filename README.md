# VisionFix

Local desktop assistant for investigating visual software bugs and verifying small fixes.

## Current milestone

Electron + React shell with a secure preload bridge and a static dashboard. AI, repository selection, and screenshot upload are deliberately not implemented yet.

## Run

The desktop environment supplies a bundled Node runtime. From this directory:

```sh
export PATH="/Users/amankhan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/amankhan/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/fallback:$PATH"
pnpm install
pnpm dev
```

## Validate

```sh
pnpm typecheck
pnpm test
```
