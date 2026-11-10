# Square Tab Close Implementation Plan

**Goal:** Put square close buttons at the right of BB's panel tabs, retaining the left icon.

**Architecture:** One dependency-free frontend content script injects a scoped stylesheet and
removes it on disposal. BB owns every event handler. The server entry is inert.

**Tech stack:** JavaScript modules, CSS, BB's existing build command, Node's built-in tests, and the
already installed headless Browser Automation runtime.

**Workspace:** Repository root; paths below are relative to it. Execute inline in this session.

**External inputs:** The design is in
`docs/superpowers/specs/2026-11-10-square-tab-close-design.md`. Adapted upstream stylesheet
provenance and MIT notice will travel inside the plugin. The browser fixture reproduces the relevant
BB 0.49.0 tab markers and inherited rectangle sizing.

1. Create `plugins/bb-plugin-square-tab-close/` with `package.json`, `app.js`, `server.js`,
   `src/style.js`, and `src/mount.js`. Declare no package dependencies. Inject CSS using the current
   `definePluginApp` / `contentScripts.register` contract. Scope all selectors to the panel strip.
2. Add Node lifecycle tests under the plugin's `test/` folder, plus an isolated browser fixture and
   browser-check script. Assert 20 px desktop / 36 px touch squares, equal padding, centered icons,
   persistent left icons, stable labels, focus/hover visibility, cleanup, and unaffected controls.
3. Register the package in `.bb/plugins.json`; update README, changelog, provenance, plugin README,
   license, and overview. Extend repository validation to check optional frontend entries, with
   regression cases for missing or escaping entries. Run the relocated Node tests from Python.
4. Run `bb plugin build plugins/bb-plugin-square-tab-close` with the existing cached toolchain. Run
   the browser-check script in a fresh local headless session against the task-owned fixture.
   Inspect a screenshot, record exact evidence and limitations in the plugin's verification notes.
5. Run `make format`, `make check`, and `git diff --check`. If Python development tooling is
   missing, run `make test-stdlib` and `make validate`, plus available JavaScript formatting/linting
   checks. Commit only this task's changes. Request approval for the concrete install-and-replace
   operation.
