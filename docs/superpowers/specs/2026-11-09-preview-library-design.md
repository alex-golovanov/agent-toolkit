# Harness-independent preview library design

## Problem and decision

Interactive HTML documents currently depend on per-thread servers and temporary
paths. A link can stop resolving when its process ends or its worktree disappears.
Build one local publication workflow that BB, Codex Harness, and manual use can
invoke without owning the server. Published content remains available after the
source session closes.

## Scope

- One macOS user-level service serves static files on a fixed loopback port.
- The publisher accepts one self-contained HTML file or a directory containing
  `index.html` plus relative assets.
- Publication creates immutable version URLs and a stable `latest` URL.
- A page opened at `latest` checks a small revision marker and reloads when a
  newer publication arrives. Immutable version URLs never auto-reload.
- The service and skill use existing Python and Caddy installations. They do not
  install packages or expose the server to the network.
- Off-machine availability while the Mac sleeps or is off is outside this local
  design. An authenticated remote route or hosted mirror can be added separately.

## Components and boundaries

1. **Portable skill**: `skills/preview-library/SKILL.md` in Agent Toolkit explains
   when to publish, how to validate the result, and how to give the stable URL.
   It invokes repository-local scripts relative to the skill location. The same
   skill source is linked into BB and Codex user skill directories. It contains
   no personal path, account, credential, or host-specific assumption.
2. **Publisher**: a Python standard-library CLI takes `publish SOURCE --project
   SLUG --document SLUG`. It validates slugs, rejects symlinks in source bundles,
   copies content to a staging directory, inserts the revision watcher into the
   published `index.html`, then promotes the staged version atomically. It never
   edits the original file or directory.
3. **Library**: a dedicated local project directory contains only publishable
   snapshots and service configuration. The public subtree is rooted at
   `public/p/<project>/<document>/`. Versions live under `v/<revision>/`; a
   relative `latest` symlink points to the current version. A small
   `current.json` marker identifies that version. Publishing a new revision
   preserves all earlier revisions.
4. **Server**: an existing Caddy binary serves only the library's public subtree,
   bound to `127.0.0.1` on one fixed port. No directory browsing or API endpoints
   are needed. A user LaunchAgent starts it at login and restarts it after a
   process failure. It has no BB or Codex process dependency.
5. **Registration**: the repository remains the source of truth. Global user
   skill registrations point to that source for BB and Codex. Registration and
   LaunchAgent setup are explicit local setup actions; building the repository
   alone does not modify the user's runtime.

## URLs and browser behavior

The stable URL is `/p/<project>/<document>/latest/`. A version URL is
`/p/<project>/<document>/v/<revision>/`. The published HTML includes a small
inline script. It activates only at the `latest` path, polls `current.json`
with caching disabled, and navigates to the same stable path with a revision
query parameter when the marker changes. Fetch failure leaves the page usable.
Documents with a restrictive content security policy may prevent this optional
inline watcher; they still publish and work after manual refresh.

## Safety and failure behavior

- Bind only to loopback. Never serve the entire Projects tree or a live source
  worktree. The dedicated public subtree contains copies intended for viewing.
- Validate both slugs before constructing paths. Reject symlinks in bundles so
  publishing cannot copy files outside the selected source tree.
- Copy to a temporary directory on the same filesystem. On validation or copy
  failure, keep `latest`, the marker, and prior versions unchanged.
- Use a unique revision identifier and do not overwrite an existing version.
- Validate that the exact final URL returns `text/html`, loads in an isolated
  headless browser, and remains available after the source is removed. Verify
  desktop and mobile rendering, light and dark mode, live theme switching, and
  relative assets when present.
- A stopped Caddy process should restart via launchd. A sleeping or powered-off
  Mac does not serve local URLs.

## Completion criteria

The two harnesses can use the same skill source and publisher. A published
document resolves at stable and version URLs after its source session or
worktree is gone. Publishing a revision updates `latest`, preserves the older
URL, and refreshes an already-open `latest` page. The local server survives the
end of the setup turn and returns after a user login. No new package or remote
service is required.
