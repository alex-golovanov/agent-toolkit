# Preview Library Implementation Plan

> **For agentic workers:** Execute tasks in order in this repository. Keep the publisher independent
> of BB and Codex. The owner has approved the local service design; runtime activation is performed
> after repository checks.

**Goal:** Publish durable, versioned HTML previews through one macOS service and one skill source
usable by BB and Codex Harness.

**Architecture:** A Python standard-library publisher copies a source file or bundle into immutable
revisions, moves a `latest` symlink, and writes a revision marker. Caddy serves only the public
library tree from a fixed loopback port. The skill tells either harness when and how to publish and
verify a preview.

**Tech Stack:** Python 3.11+, existing Caddy 2, macOS launchd, Markdown skill.

**Workspace:** Agent Toolkit repository — all repository paths below are relative to its root.

**External inputs (materialized at plan time):** None. The accepted design is
`docs/superpowers/specs/2026-11-09-preview-library-design.md`.

## Task 1: Publisher core

**Files:**

- Create: `skills/preview-library/scripts/preview_library.py`
- Create: `tests/test_preview_library.py`

- [x] Add tests using temporary directories for slug validation, standalone file publication, bundle
      publication, relative assets, unique version IDs, immutable old versions, atomic `latest`
      switching, and rejection of source symlinks. Tests must assert content and filesystem state,
      not mirror helpers.
- [x] Run `python3 -m unittest tests.test_preview_library -v` and confirm the missing publisher
      makes the suite fail.
- [x] Implement a `publish(source, project, document, library_root)` function and an argparse CLI
      with `publish SOURCE --project SLUG --document SLUG [--root PATH] [--port PORT]`. Default root
      is the user project library path; an explicit root permits isolated tests. Validate slugs with
      `[a-z0-9]+(?:-[a-z0-9]+)*`. Reject links anywhere inside a bundle. Stage copies below the
      target document directory and use atomic replacements for the `latest` link and
      `current.json`. Return stable and revision URLs.
- [x] Run focused tests and commit only these files.

## Task 2: Latest-page refresh

**Files:**

- Modify: `skills/preview-library/scripts/preview_library.py`
- Modify: `tests/test_preview_library.py`

- [x] Test that a published `index.html` contains a watcher that activates only at `/latest/`, polls
      `../current.json` without cache, ignores fetch failures, and reloads with a revision query
      after a new publication. Verify source HTML bytes are unchanged. Test HTML without a closing
      body tag.
- [x] Implement the inline watcher in the published copy, with the current revision embedded as a
      JSON string. Leave version URLs inert.
- [x] Run focused tests and commit only these files.

## Task 3: Service setup and documentation

**Files:**

- Create: `skills/preview-library/scripts/setup_service.py`
- Create: `skills/preview-library/SKILL.md`
- Create: `skills/preview-library/README.md`
- Modify: `README.md`
- Create: `tests/test_preview_service.py`

- [x] Test config generation in a temporary root: Caddy binds only to `127.0.0.1`, serves only the
      public subtree, disables directory browsing, and creates a LaunchAgent with `RunAtLoad` and
      `KeepAlive`. Confirm it uses the supplied Caddy path and does not touch real user directories
      in tests.
- [x] Implement config generation and an explicit `setup` CLI action. Discover Caddy from PATH; fail
      clearly when absent. Write the Caddyfile inside the library root and the plist only when
      explicitly invoked. Document how to start, verify, stop, and recover the user service.
- [x] Write a portable skill with an accurate trigger, publish commands that resolve scripts
      relative to the skill, exact URL verification, and a clear distinction between the local
      service and any harness. No personal paths or credentials belong in the repository.
- [x] Update the root README with the new skill and local setup boundary. Run focused tests and
      repository validation, then commit only these files.

## Task 4: Repository gate and local activation

- [x] Run `make format` and `make check` using already installed tools. If a required tool is
      unavailable, run the repository's documented fallback checks without installing anything. Fix
      only current-task failures.
- [x] Inspect the diff and commit any formatting or documentation correction.
- [x] Activate the local service using the existing Caddy binary. Register the same repository skill
      source in BB and Codex user skill roots, without adding a package or copying divergent skill
      versions.
- [x] Publish a generated self-contained HTML fixture as a smoke test. Verify the exact stable and
      version URLs return `text/html`; publish a revised fixture and verify the old URL remains
      intact and the open latest page refreshes.
- [x] Stop the old draft server only after the new URL works. Record service recovery and lifetime,
      and report local, unpushed commits.

## Completion note

Implemented and activated locally on 9 November 2026. The publisher, live latest-page refresh,
version preservation, and loopback-only Caddy service were verified. Both global skill links were
created; BB discovery and the Codex skill path were checked. The isolated browser check covered
light, dark, mobile, live theme changes, and an offline copy. `make format` and `make check` could
not complete because Ruff is not installed; the repository fallback tests, metadata validation,
Oxfmt check, and Markdown lint passed. A future login restart is configured by launchd but was not
observed by logging out.
