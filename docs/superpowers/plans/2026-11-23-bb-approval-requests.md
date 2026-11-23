# BB Approval Requests Implementation Plan

**Goal** — Give the user one-click decisions on specific actions in the BB thread.

**Architecture** — Register `request_approval` through the BB agent SDK. Open a thread interaction
with `bb.ui.requestInput` so the user’s click resolves the waiting tool call and appears in the
timeline. Render the content inside BB’s interaction shell and use the small default and ghost
buttons, with Deny immediately to the left of Approve at the right edge.

**Workspace** — Agent Toolkit. The feature uses the installed BB toolchain and Bun.

- [x] Define the scope and decision contract in
      `plugins/bb-plugin-approval-requests/src/request.js`. Validate the display text and paid
      fields before opening a request.
- [x] Register the tool in `plugins/bb-plugin-approval-requests/server.js` and the interaction in
      `plugins/bb-plugin-approval-requests/app.tsx`. Return an explicit unresolved result for
      cancellation and malformed responses.
- [x] Add the dependency-free package to `.bb/plugins.json`. Run the plugin’s Bun regression tests
      and build the BB bundle.
- [x] Commit the plugin source.
- [ ] Enable it in BB after the user explicitly approves that change.
