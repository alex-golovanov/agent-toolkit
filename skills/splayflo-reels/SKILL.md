---
name: splayflo-reels
description:
  Maintain SplayFlo's Reels catalog, source records and retained media after creating or revising
  reel content in a Codex or BB session. Use for SplayFlo Reels content updates and catalog
  refreshes, not unrelated video projects.
---

# SplayFlo Reels

Keep a work session's actual outputs discoverable in the existing Reels app. Use the current
SplayFlo checkout; do not create a project or worktree for this workflow. Repository instructions
and the user's current scope take precedence.

Read the repository's `AGENTS.md`, `reels/AGENTS.md`, `apps/reels/AGENTS.md` and
`docs/reels-app/agent-workflow.md`. Read `content/AGENTS.md` when story or piece records are
involved. The repository owns the current schema and commands; do not preserve a second copy of its
catalog in this skill.

## Update the sources

- For rendered directions, extend `reels/catalog/short-clips.json` using the current
  collection/entry shape. Keep stable IDs and earlier versions. Record exact Markdown prompts,
  native outputs, WebP previews, hashes and provenance in the collection. Update the existing entry
  when revising its selected media; keep the superseded native output and revision record.
- For reels and publication pieces, use the existing story/piece records and board discovery. The
  original records own publication states. A new unstructured folder or loose image is discovered as
  a file; it is not automatically a pitch, selected edit or finished reel. Add the appropriate
  source record explicitly.
- For a new method or legacy production mapping, follow the app's existing adapter/metadata
  conventions. This is an application-code change when its registration changes code; use the normal
  scoped checks and local update.

Preserve `apps/reels/library-state.json` and existing archive/removal decisions. Do not restore
removed ideas through a rebuild. Keep missing media explicit. Retained ignored assets stay ignored;
preserve their primary-checkout copies before cleanup. Do not infer approval from model output,
critic preference or positive collection feedback. This skill grants no generation, spending,
upload, publication, installation or remote-access authorization.

## Refresh and show the result

From the active Reels checkout, run:

```bash
bun run reels:refresh
```

This reads current source data through the local API, validates the adapter boundary and reports
active IDs, files and missing references. It does not rebuild or replace the UI and does not write
visibility state. A source-checkout mismatch is a handoff to resolve, not permission to overwrite or
merge another checkout.

Check that the intended stable IDs, selected version, category, prompt and actual media appear in
Reels. Use the project's existing isolated local headless browser workflow when visual checking is
needed; no personal browser or direct sandboxed Chrome launch. If a static collection gallery was
requested, use the existing catalog builder and Preview Library workflow as well.

Use `bun run reels:update` only for UI/API code changes or an intentional local runtime/source
handoff. Preserve current visibility decisions first. Read the repository runbook before changing a
service or address; do not turn a routine content refresh into a deployment. Before a merged
worktree is removed, update from the merged primary checkout and verify retained media and current
visibility.

Report the refreshed URL, intended IDs/revisions, missing media and checks that actually ran. Never
claim a visual result from source text or an HTTP status alone.
