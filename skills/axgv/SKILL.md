---
name: axgv
description: Route AXGV workflow requests, including fresh image generation from a composition sketch with separate character, object, material, and style references.
---

# AXGV workflows

Use the branch matching the requested outcome. If asked which AXGV workflows are available, list the branches below. If the user names AXGV alone and the current assignment identifies a branch, continue with that branch. Otherwise ask what they want to make.

- **Trace an image** — use the standalone [Trace skill](../trace/SKILL.md) for a coloring page or a registered line drawing.
- **Sketch-led images** — use the standalone [Sketch-led Images skill](../sketch-led-images/SKILL.md) for fresh renders from a sketch. Its entrypoint contains the process graph and checkpoint instructions. Resume existing AXGV checkpoints there. To make or reuse an appearance reference across views, follow its [reference card guide](../sketch-led-images/references/reference-cards.md).

- **Motion Series** — use [Motion Series](../motion-series/SKILL.md) for ordered keyframes, shot transitions, or emotion studies that require continuity across stills.

## Image generator selection

Use Codex's built-in Image Gen by default for image generation, including reference sketches and finished renders. “ImageGen,” “Image Gen,” “imagegen,” “Imagen,” and “internal” all select that tool. An explicitly named alternative selects that specific generator for the requested step. The origin of a reference image does not select the generator. If the selected tool cannot perform the requested operation, explain the limitation and get the user's direction before switching.

## Utility generation and image editing

A utility generation uses a source as visual reference and produces a separate intermediate asset, such as a composition sketch. An instruction to trace a reference authorizes that utility step within the existing generation permissions. Supply the actual reference and save the result separately. No additional edit permission is needed.

An image edit targets the final image or frame itself, for example to repair a propeller or remove a blemish. Saving a retouched frame under another filename still makes it an edit. Apply the project’s edit rules when the frame is the target.
