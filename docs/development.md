# Development

## Current architecture

`apps/desktop` is an Electron-Vite application: Electron main and preload sources are TypeScript; the renderer is React + TypeScript.

## Completed components

- Electron shell
- React renderer
- Context-isolated preload bridge
- Static VisionFix dashboard
- Repository Selector with native folder picker and read-only Git inspection

## Known limitations

- Repository selection, screenshots, and agent workflow are placeholders.
- No model/API calls are made.

## Commands

```sh
export PATH="/Users/amankhan/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/amankhan/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/fallback:$PATH"
pnpm install
pnpm dev
pnpm typecheck
pnpm test
pnpm build
```

## Next milestone

Repository Selector: native directory picker, read-only validation, branch, and Git status.
