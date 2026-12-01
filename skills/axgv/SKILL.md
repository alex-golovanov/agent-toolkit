---
name: axgv
description: Route AXGV workflow requests, including fresh image generation from a composition sketch with separate character, object, material, and style references.
---

# AXGV workflows

Use the branch matching the requested outcome. If asked which AXGV workflows are available, list the branches below. If the user names AXGV alone and the current assignment identifies a branch, continue with that branch. Otherwise ask what they want to make.

Begin production branches with the [spec and review loop](references/spec-and-review.md). For a sketch-led render, gather the user's appearance references, written descriptions, or both at intake. Settle the intended style for each requested variant as part of the brief before preparing the sketch. Preparing new production inputs, generating candidates, and commissioning reviews require a settled spec. On resume, recover the agreed revision and remaining permissions before continuing.

- **Trace an image** — use the standalone `trace` skill for a finished black-on-white coloring page or a registered composition drawing. The sketch-led branch also includes the trace recipe for an intermediate drawing.
- **Sketch-led images** — [Follow the image workflow](references/sketch-led-images.md) when a sketch sets the composition of a fresh render. Use it to restyle one scene or to render a sequence of compositions with shared characters and art direction. A saved scene, posed render, blockout, or panel layout can supply the sketch.

## Image generator selection

Use Codex's built-in Image Gen by default for image generation, including reference sketches and finished renders. “ImageGen,” “Image Gen,” “imagegen,” “Imagen,” and “internal” all select that tool. An explicitly named alternative selects that specific generator for the requested step. The origin of a reference image does not select the generator. If the selected tool cannot perform the requested operation, explain the limitation and get the user's direction before switching.

## Utility generation and image editing

A utility generation uses a source as visual reference and produces a separate intermediate asset, such as a composition sketch. An instruction to trace a reference authorizes that utility step within the existing generation permissions. Supply the actual reference and save the result separately. No additional edit permission is needed.

An image edit targets the final image or frame itself, for example to repair a propeller or remove a blemish. Saving a retouched frame under another filename still makes it an edit. Apply the project’s edit rules when the frame is the target.

## Workflow map and resume point

```text
Gather brief and appearance sources
                |
                v
          Settle spec and style -- open --> Ask user --+
                ^                                     |
                +-------------------------------------+
                |
          settled or delegated
                v
          Prepare inputs <-----------------------------+
           | sketch = composition                      |
           | apply agreed images or written direction  |
           v                                           |
          Inspect sketch -- redraw from source --------+
           | passes                                    |
           v                                           |
          Verify attachments -- wrong inputs ----------+
           | verified                                  |
           v                                           |
          Generate --> Inspect candidate               |
                            |                          |
                            +-- trace misses form -----+
                            +-- revise appearance -----+
                            |
                            +-- all checks pass --> Deliver
                            |
                            +-- unresolved / limit --> Report blocker
```

At the start of an assignment, keep one **AXGV checkpoint** in the owning project's task record. Use the map's step names. Identify the deliverable (including when the sketch itself is the requested result), active step, spec revision, selected sources and prompt, latest output or pending submission ID, last verified evidence, remaining authorization, and next action. Update it at each transition, immediately before dispatch, and as soon as submission or delivery is observed. Keep live task state in the project.

After compaction or handoff, open that checkpoint first. Reconcile any pending send against the provider receipt, tool result, or retained output before considering another call. Resume the recorded step. If the state is ambiguous, record the uncertainty and keep the original attempt pending until reconciled.
