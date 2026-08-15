# Demo Video
[Link](https://drive.google.com/drive/folders/1plCDbfVNiPrMJOESbujU1mOWRnSFF8qa?usp=sharing)

# VisionFix

**VisionFix turns visual bug reports into verified code changes using an agentic Codex workflow.**

GitHub: [Aman-Khan/VisionFix](https://github.com/Aman-Khan/VisionFix)

Repository + screenshot → understand → investigate → test → fix → verify.

## The problem

Screenshots are excellent bug evidence, but turning them into a safe, verified fix usually requires finding the source, identifying the cause, writing a regression test, implementing a change, and checking the build. VisionFix coordinates those stages locally.

### Why this matters

In a normal UI-bug workflow, a designer or QA engineer reports a screenshot, an engineer manually searches an unfamiliar codebase, and the fix may be shipped without a regression test. The original visual context gets lost between the report and the code change.

VisionFix keeps the evidence and the engineering workflow together. It starts with the repository, screenshot, and user description; scans only concise project metadata; asks Codex to inspect only the relevant code; and makes every agent result visible to the developer before progressing.

The MVP is deliberately local and narrow:

- Local React + TypeScript repositories first.
- Screenshot-based visual and functional bug reports.
- Small, reviewable changes rather than broad refactors.
- No cloud deployment, user accounts, database, or unrestricted renderer access.

### End-to-end workflow

| Stage | What VisionFix does | Developer outcome |
| --- | --- | --- |
| Project scan | Detects framework, scripts, entry points, test directories, and Git state. | Concise repository context. |
| Screenshot input | Stores PNG/JPEG/WebP locally with preview and dimensions. | Visual evidence stays attached to the report. |
| Investigator | Reads source and screenshot context without modifying files. | Root cause, relevant files, confidence. |
| Test Agent | Recommends and, after approval, creates a regression test. | A failing test that proves the bug. |
| Fix Agent | Applies the smallest focused change after approval. | Clear agent summary of the change. |
| Verifier | Runs the declared test and build commands. | Explicit pass/fail result. |

## How Codex is used

VisionFix uses the official TypeScript [Codex SDK](https://learn.chatgpt.com/docs/codex-sdk) only from Electron's main process. The renderer has no direct filesystem, process, or Codex access.

- Repository analysis and Investigator use read-only Codex threads.
- Investigator combines the screenshot, description, and project metadata into a validated root-cause report.
- Test and Fix agents require explicit user confirmation before workspace-write access.
- Verifier independently runs the project's test and build commands after a fix.

Codex threads have network access and web search disabled.

### Agentic implementation details

1. **Project Scanner** supplies a small metadata object rather than uploading the whole repository. It includes package manager, scripts, entry points, test folders, and important files.
2. **Codex repository analysis** confirms the project structure in a read-only thread and displays the response in the desktop UI.
3. **Investigator Agent** attaches the selected local screenshot to a read-only Codex thread. It requests structured JSON with issue type, summary, root cause, relevant files, investigation path, and confidence. VisionFix validates the returned structure before displaying it.
4. **Test Agent** uses the Investigator finding to decide whether a normal regression test is appropriate. Visual-only layout bugs are flagged for visual/browser coverage instead of brittle unit tests.
5. **Fix Agent** receives only the confirmed finding and operates with workspace-write access after a developer confirmation. Its prompt limits scope to the smallest reasonable source fix and the existing project test command.
6. **Verifier** is deliberately independent from the Fix Agent. It runs the selected project's declared test and build commands and reports success only when both pass.

### Safety model

- Electron renderer: no Node.js integration and no unrestricted filesystem access.
- Electron main process: narrow preload/IPC methods for repository selection, screenshots, Codex, and verification.
- Read-only agent stages cannot write source files.
- Test creation and fixes require a confirmation click in the UI.
- Codex agents are instructed not to install packages, use the network, delete files, or make unrelated refactors.
- Verification displays failure details instead of claiming a fix is successful.

## Short product demonstration

`test-project/demo-shop` contains two deliberate bugs.

1. Run Demo Shop, click **Apply SAVE10**, and capture the coupon-service error.
2. Select `test-project/demo-shop` in VisionFix and upload that screenshot.
3. Run Investigator → Test Agent → create regression test → Fix Agent → Verify Fix.
4. For a visual demo, capture the cart-total panel overlapping product cards; the source is `.checkout-summary` in `src/styles.css`.

### Suggested 2–3 minute presentation script

**0:00 — Set context**

“VisionFix turns a screenshot and bug description into a verified, reviewable code change. It is a local Electron tool powered by an agentic Codex workflow.”

**0:15 — Show the broken application**

Open Demo Shop, click **Apply SAVE10**, and capture the coupon-service error. Explain that the cart-overlap issue is a second visual test case.

**0:35 — Provide evidence**

In VisionFix, select `test-project/demo-shop`, select the screenshot, enter “Applying SAVE10 shows a coupon service error,” and point out the Project → Screenshot timeline stages.

**0:55 — Investigate**

Click **Investigate Bug**. While the inline loading skeleton is visible, explain that Codex receives the screenshot plus concise project metadata in a read-only thread. Show the root cause: the coupon handler unconditionally shows an error.

**1:25 — Test**

Ask the Test Agent for a plan. It recommends a focused regression test and the project's existing `npm test` command. Confirm test creation and show the expected failing regression test.

**1:50 — Fix and verify**

Confirm the Fix Agent action. Show the focused result, then click **Verify Fix**. VisionFix runs test and build checks independently and completes the workflow timeline only on success.

**2:20 — Close**

“VisionFix turns visual bug reports into verified code changes using an agentic Codex workflow.”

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
pnpm build
```

## Run the Demo Shop

```sh
pnpm --dir test-project/demo-shop dev
```

## Architecture

```text
Electron main process (filesystem, Git, processes, Codex SDK)
  → preload context bridge
  → React renderer
```

Context isolation is enabled and Node integration is disabled in the renderer. All privileged operations use narrow IPC handlers.

## Current limitations

- React/TypeScript is the MVP target.
- Automated post-fix visual browser verification and a full diff viewer are future work.
- Persistent undo history is planned; the demo can be reset to its deliberate bugs.
