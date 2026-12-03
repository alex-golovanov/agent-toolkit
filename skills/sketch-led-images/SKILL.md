---
name: sketch-led-images
description: Render a scene from a composition sketch or trace, create or reuse visual reference cards, and review shape and appearance against images or written direction across revisions.
---

# Sketch-led images

Use this workflow for a finished image or a series of style variants that share a composition. For a
line drawing alone, the companion Trace skill provides the standalone tracing workflow. The trace
prompts needed for this workflow are included here.

**NEVER USE A PROCEDURAL APPROXIMATION WITHOUT THE USER’S EXPLICIT APPROVAL FOR THAT METHOD.**

If the agreed method cannot produce the required sketch or motion, explain the gap before making a
substitute. Describe what the proposed approximation would invent and wait for the user’s decision.
A request to try again, or approval to use a tool such as Blender, does not authorize inventing
substitute geometry or motion.

1. Follow the [spec and review loop](references/spec-and-review.md) to settle the sketch method,
   appearance sources, and success criteria during intake. Reuse an existing sketch when requested.
   To create a sketch, follow the method specified by the user or their chosen workflow. Use Trace
   from the composition reference by default when the method is open. Resolve named project styles
   and characters during intake.
2. Follow the [image workflow](references/sketch-led-images.md) to prepare or reuse a sketch, verify
   the inputs, render, and review. The sketch controls geometry. Reference images, written
   direction, or both supply the appearance. When a visual detail must carry across views or
   revisions, use the [reference card guide](references/reference-cards.md) to choose, make, attach,
   and check its reference.
3. Use a fresh render for each revision. Honor the user's provider choice, project rules, and
   remaining attempt and spending limits. In Codex, default to built-in Image Gen for fresh
   generation from references.

Agree on final pixel dimensions and orientation at intake for a 2K or 4K deliverable. At handoff,
upscale the selected render to that size if needed, keep the native file, and verify the exported
dimensions and fine detail.

## Show the work in chat

Post short updates as decisions happen, early enough for the user to redirect the next attempt.
Continue within the settled brief and existing authorization while the user is away. Present inputs
and results in the shared
[dispatch and result cards](../axgv/references/dispatch-and-result-cards.md), never in a free-form
layout.

- Open the job with a fenced ASCII workflow graph in chat. Connect the selected composition source,
  sketch method, and appearance inputs to the render and its visible review criteria. Use the actual
  inputs for this job. A graph already shown at AXGV intake carries through here.
- When the sketch is ready, show the actual drawing and, for a trace, link the overlay. Point out
  any meaningful drift. Before dispatch, show the dispatch card: sketch version, ordered cards,
  written direction, the exact prompt, the paid scope, and what this attempt changes.
- Show each returned candidate in a result card with the image inline, every must-pass verdict and
  its evidence, and the next action. A direct image link replaces the inline image only when the
  host cannot render it. Before another submission, the card states what passed, what missed, and
  which input or instruction will change. During a long wait, report the last known submission state
  and which step is pending.
- Check for user steering before each submission. On a stop or pause, halt further submissions and
  record any in-flight job. On redirection, apply the new instruction before continuing. Report
  cancellation only when confirmed. Keep the latest attempt and decision in the checkpoint so this
  survives handoff.

## Process graph

```text
[1] Intake
     +-- Composition: identify the sketch method and its source
     +-- Appearance: supplied images, named project cards, or text
     |   Resolve named cards and apply any written modifiers.
     v
[2] Settle the brief BEFORE production
     |   Define framing, exact delivery size, style, must-pass checks,
     |   preferences, review method, and attempt limits.
     +--> CHAT: show sources, roles, and acceptance criteria
     +-- Consequential choice open --> Ask --> Return to [2]
     v   Brief settled by the user or under delegated authority
[3] Prepare the composition
     +-- Supplied sketch --> Reuse it --------------------------+
     +-- Named method --> Derive sketch (e.g., 3D scene view) --+
     +-- Method unspecified --> Trace composition reference ----+
                                                               |
     +---------------------------------------------------------+
     v
[4] Inspect the sketch against the brief and source
     +--> CHAT: show sketch and, for a trace, same-size overlay
     +-- Shape, scale, crop, or landmarks off --> Return to [3]
     v   Sketch passes
[5] Verify the actual generation inputs
     |   Sketch controls geometry. Cards and text control
     |   identity, style, or material in their assigned regions.
     +--> CHAT: dispatch card with inputs, exact prompt, paid scope
     +-- Wrong file, role, or wording --> Correct --> Repeat [5]
     v
[6] Generate one fresh image within the remaining allowance
     +-- Pending --> Show status; reconcile receipt before retry
     v   Result received
[7] Review the candidate against the settled brief
     |   Compare geometry to sketch and appearance to its sources.
     |   Mark each must-pass check as pass, fail, or uncertain.
     +--> CHAT: result card with image, verdicts, evidence, next action
     |
     +-- All required checks pass --> Finish at delivery size --> Deliver
     +-- Error already in sketch --> Return to [3]
     +-- Sound sketch, render misses form, identity, or finish
     |   --> Keep sketch; revise prompt or references --> [5]
     +-- Evidence unclear --> Inspect or clarify --> [2] or [7]
     +-- Attempts exhausted or no justified fix
         --> Show best version and the unresolved requirement

Across [1]-[7]
     +-- Each transition --> Save step, inputs, attempts, verdict
     |   and remaining allowance --> Resume here after handoff
     +-- User redirects --> Update brief --> Resume affected step
     +-- User pauses or stops --> Halt new submissions;
         identify any job already in flight
```

At the start of an assignment, keep one workflow checkpoint in the owning project's task record. Use
the map's step names. Identify the deliverable (including when the sketch itself is the requested
result), active step, spec revision, sketch method, selected sources and prompt, latest output or
pending submission ID, last verified evidence, remaining authorization, and next action. Update it
at each transition, immediately before dispatch, and as soon as submission or delivery is observed.
Keep live task state in the project.

After compaction or handoff, open that checkpoint first. Reconcile any pending send against the
provider receipt, tool result, or retained output before considering another call. Resume the
recorded step. If the state is ambiguous, record the uncertainty and keep the original attempt
pending until reconciled.
