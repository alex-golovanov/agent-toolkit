---
name: sketch-led-images
description: Render a scene from a composition sketch or trace, transfer appearance from reference images or written direction, and review shape and style across revisions.
---

# Sketch-led images

Use this workflow for a finished image or a series of style variants that share a composition. For a line drawing alone, the companion Trace skill provides the standalone tracing workflow. The trace prompts needed for this workflow are included here.

1. Follow the [spec and review loop](references/spec-and-review.md) to settle the brief, appearance sources, and success criteria before making a sketch. Resolve named project styles and characters during intake.
2. Follow the [image workflow](references/sketch-led-images.md) to prepare or reuse a sketch, verify the inputs, render, and review. The sketch controls geometry. Reference images, written direction, or both supply the appearance.
3. Use a fresh render for each revision. Honor the user's provider choice, project rules, and remaining attempt and spending limits. In Codex, default to built-in Image Gen for fresh generation from references.

## Process graph

```text
Collect brief, reference images, and written direction
   |
   v
Settle composition, style, and acceptance criteria
   +-- material choice open --> Clarify --> Revisit brief
   |
   v
[A] Prepare sketch: use supplied sketch or trace source
   |
   v
Inspect sketch against brief and source
   +-- shape, scale, or crop off --> Return to [A]
   |
   v
[B] Verify sketch, appearance inputs, and prompt
   +-- wrong file or role --> Correct inputs --> Repeat [B]
   |
   v
Generate fresh image --> Review against agreed criteria
                           |
                           +-- passes --> Deliver
                           +-- flawed sketch --> [A]
                           +-- sound sketch, render misses
                           |   form or finish --> Revise prompt
                           |   or references --> [B]
                           +-- uncertain or out of attempts
                               --> Report evidence and best version
```

At the start of an assignment, keep one workflow checkpoint in the owning project's task record. Use the map's step names. Identify the deliverable (including when the sketch itself is the requested result), active step, spec revision, selected sources and prompt, latest output or pending submission ID, last verified evidence, remaining authorization, and next action. Update it at each transition, immediately before dispatch, and as soon as submission or delivery is observed. Keep live task state in the project.

After compaction or handoff, open that checkpoint first. Reconcile any pending send against the provider receipt, tool result, or retained output before considering another call. Resume the recorded step. If the state is ambiguous, record the uncertainty and keep the original attempt pending until reconciled.
