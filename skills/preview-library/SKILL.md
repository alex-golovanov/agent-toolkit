---
name: preview-library
description: Publish HTML previews to one persistent local server.
---

# Preview library

Use this skill when an HTML artifact is ready for Alex to open and it needs a durable local HTTP
link. The service is a macOS LaunchAgent, independent of BB, Codex, and their terminals. This skill
publishes files; it does not create the HTML or install missing tools.

## Publish

Resolve `scripts/preview_library.py` relative to this `SKILL.md`. Run:

```sh
python3 <skill-directory>/scripts/preview_library.py publish <html-file-or-bundle-directory> --project <slug> --document <slug>
```

Slugs use lowercase letters, digits, and single hyphens. A file is published as `index.html`. A
directory must contain `index.html` at its root; relative assets are copied with it. The publisher
rejects symlinks and hidden bundle entries. It does not change the source. It prints a stable
`latest_url` and an immutable `version_url`.

## Verify and deliver

1. Check the exact `latest_url` and `version_url` return HTTP 200 and `Content-Type: text/html`.
   Check referenced assets when a bundle has them.
2. Render the exact delivered URL in an isolated headless browser. For an HTML report, also apply
   the report's own light/dark, mobile, and offline checks.
3. Give Alex the stable URL for ongoing work and the version URL when the exact historical result
   matters. Explain that the local service requires this Mac to be awake and logged in.

The injected watcher checks a small revision marker only at `latest` and reloads when a newer
version is published. A restrictive content security policy may block that optional inline script;
the page still works after a manual refresh. Never claim a page rendered because only `curl`
succeeded.

If the local server is down, use the recovery steps in this skill's `README.md` and verify it. Do
not replace it with a per-thread server or expose a new port. Do not publish a live worktree path
directly: the publisher must copy the artifact into the persistent library first.
