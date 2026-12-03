# Project Roadmap

Project Roadmap puts the current milestone and stage progress under the configured project in BB’s
sidebar. Open the bar to see the work queue, open a linked BB thread or a draft, record evidence,
and advance after the milestone’s checks pass.

## Configuration

Use BB 0.49.0 or later with Plugin SDK 0.6.132 through 0.6.x. Organize the bundled Thread list by
project to see the milestone bar. The bar depends on BB’s project-header markup and may need an
update if that markup changes. The dashboard is also available from **Project Roadmap** in
navigation.

Set **Project**, **Local checkout environment ID**, and **Roadmap Markdown path** in the plugin’s
settings. Choose a ready checkout of the same project on the primary BB machine. The Markdown path
is relative to the checkout. Use a persistent checkout for the long-lived roadmap.

To show a second roadmap for the same project, also set **Additional roadmap environment ID** and
**Additional roadmap Markdown path**. Select either bar under the project header, or switch roadmaps
in the dashboard. Each roadmap opens its own stages and saves results to its own document.

To show a roadmap under a different project header, set **Another roadmap project**, **Other
project's local checkout environment ID**, and **Other project's roadmap Markdown path**. Choose a
ready checkout belonging to that project. The extra entry has its own dashboard route and uses the
same source links and evidence workflow.

## Roadmap document

Put one fenced `json` block between the following marker lines in a Git-tracked Markdown document.
Record task outcomes in BB or edit the block in the checkout. **Refresh** reads changes made outside
the dashboard.

````markdown
<!-- bb-project-roadmap:start -->

```json
{
  "schemaVersion": 1,
  "title": "Migration",
  "current": "1.1",
  "updatedAt": "2026-11-18",
  "stages": [
    {
      "id": "1",
      "title": "Storage",
      "milestones": [
        {
          "id": "1.1",
          "title": "Restore rehearsal",
          "activity": "Verification",
          "summary": "Verify that a restored copy loads.",
          "tasks": [
            {
              "id": "restore",
              "title": "Open the restored copy",
              "acceptance": "Open the copy and compare the required records.",
              "environment": "Local fixture",
              "sources": [{ "label": "Restore checklist", "path": "docs/restore.md" }]
            }
          ]
        }
      ]
    }
  ]
}
```

<!-- bb-project-roadmap:end -->
````

Stage, milestone, and task IDs are ordered and unique within each type. `current` identifies a
milestone, or is `null` for a complete roadmap. A task can include a BB `threadId`. A source can
include a one-based `line` and an immutable Git `ref`. Reads and saves use the configured checkout.
BB guards saves with the file revision and keeps the surrounding Markdown and history intact.

An optional `overview` with `title`, `summary`, and `sources` appears above the stage track. Use
`kind: "decision"` on a stage for a decision task without a work launcher. A stage with
`kind: "proposal"` is inspectable without work launch or result recording. Move the chosen stage
into the planned order and remove its proposal kind before advancing into it.

## Build and verify

From this plugin directory, use the installed BB and Bun runtimes.

```sh
bun run test ./test/roadmap.test.ts
bb plugin build .
```

Installing the local path and setting the project changes the live BB setup. The plugin uses BB’s
supplied runtime and has no package dependencies.
