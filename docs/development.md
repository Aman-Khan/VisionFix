# Development

## Current architecture

`apps/desktop` is an Electron-Vite application: Electron main and preload sources are TypeScript; the renderer is React + TypeScript.

## Completed components

- Electron shell
- React renderer
- Context-isolated preload bridge
- Static VisionFix dashboard
- Repository Selector with native folder picker and read-only Git inspection
- Project Scanner for concise React/TypeScript metadata and common project files
- `test-project/demo-shop` React/TypeScript fixture for scanner testing
- Screenshot Input with local format validation, preview, dimensions, and removal

## Known limitations

- Agent workflow is not implemented yet.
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

Codex Integration Proof of Concept: a read-only repository analysis via the official Codex SDK.
