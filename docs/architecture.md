# Architecture

VisionFix follows Electron's secure process model:

```text
Electron main process → preload context bridge → React renderer
```

The renderer has no direct Node.js access. The bridge currently exposes only a versioned `app.getInfo()` read operation. Future filesystem, Git, process, and Codex access belongs in the main process and must be exposed as narrow validated IPC methods.

Future Codex integration will use the official TypeScript Codex SDK from the Electron main process. It programmatically controls local Codex threads; the renderer will receive only narrow IPC results, never direct agent or Node.js access.

The first integration uses a read-only Codex SDK thread rooted at the selected repository, with approvals, network access, and web search disabled.
