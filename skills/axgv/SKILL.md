---
name: axgv
description: Reproduce a selected image's shape, pose, and framing in fresh renders with different materials or styles. Route AXGV tracing, reference-card, and motion-series work.
---

# AXGV workflows

Start each job by showing its workflow in chat as a fenced ASCII graph. Name the actual inputs, what
each controls, the intended method, and the result the user will review. Reuse that graph when
entering a companion skill. If the assignment changes, redraw the affected path before acting.

Use the branch matching the requested outcome. If asked which AXGV workflows are available, list the
branches below. If the user names AXGV alone and the current assignment identifies a branch,
continue with that branch. Otherwise ask what they want to make.

- **Trace an image** — use the standalone [Trace skill](../trace/SKILL.md) for a coloring page or a
  registered line drawing.
- **Sketch-led images** — use [Sketch-led Images](../sketch-led-images/SKILL.md) when the user wants
  the same subject in the same pose with a new finish, including when the starting point is a
  photograph. To make or reuse an appearance reference, follow its
  [reference card guide](../sketch-led-images/references/reference-cards.md).
- **Motion Series** — use [Motion Series](../motion-series/SKILL.md) for ordered keyframes, shot
  transitions, or emotion studies that require continuity across stills.

On an existing project, resume from its selected frame and latest checkpoint. A change of generator,
resolution, or finish carries forward the visual decisions the user kept. If a companion link or
reference file is missing in an installed copy of AXGV, open the same path from the Agent Toolkit
checkout's `skills/axgv/` directory.

## One format for inputs and results

Present every generation call and every returned image with the shared
[dispatch and result cards](references/dispatch-and-result-cards.md). The dispatch card goes in chat
before the send, with the actual attachments shown inline and the exact prompt in a fenced `text`
block. The result card carries the returned image, each must-pass verdict with its evidence, and the
next action. Use these cards in every branch, for a utility trace as well as a paid render or an
authorized edit, and never substitute a free-form layout.

## Same shape, new finish

For a finish change that keeps the scene lighting, the opening graph can look like this. Replace the
labels with the user's selected frame and references.

```text
Selected frame --> Trace --> Check overlay --> Sketch fixes shape --+
                     ^             |                                |
                     +--- drift ---+                                |
Original frame supplies scene and light ----------------------------+--> Fresh render
Material card supplies finish on the named surface -----------------+         |
                                                                             v
                                                                  Review outline and finish
```

1. Open the exact selected frame. Reuse its accepted composition sketch if available. When only the
   frame exists and the sketch method is open, use Trace on that frame. Compare the drawing to the
   original at the same size, including the outer contour, contacts, and surrounding gaps. Correct a
   displaced outline at the sketch stage.
2. Before sending a fresh render, inspect the **actual image inputs to the generator**. Attach the
   checked sketch for geometry, the original when it supplies the setting or light, and the supplied
   appearance references for the surfaces they control. Identify each attachment by order or
   supported reference name. If an intended image is missing, correct the request before sending.
   Viewing an image in chat or describing its features in the prompt does not attach it. Show the
   dispatch card with those attachments inline and the exact prompt before sending.
3. Keep the same sketch across finish variants and show each returned image in its result card.
   Compare each result with the sketch for shape and placement, and with its appearance source for
   finish. If the first variant loses the shape, check its submitted images and the sketch overlay
   before repeating the attempt.

## Image generator selection

Use Codex's built-in Image Gen by default for image generation, including reference sketches and
finished renders. “ImageGen,” “Image Gen,” “imagegen,” “Imagen,” and “internal” all select that
tool. An explicitly named alternative selects that specific generator for the requested step. The
origin of a reference image does not select the generator. If the selected tool cannot perform the
requested operation, explain the limitation and get the user's direction before switching.

## Utility generation and image editing

A utility generation uses a source as visual reference and produces a separate intermediate asset,
such as a composition sketch. An instruction to trace a reference authorizes that utility step
within the existing generation permissions. Supply the actual reference and save the result
separately. No additional edit permission is needed.

An image edit targets the final image or frame itself, for example to repair a propeller or remove a
blemish. Saving a retouched frame under another filename still makes it an edit. Apply the project’s
edit rules when the frame is the target.
