---
name: axgv
description: Route AXGV workflow requests, including fresh image generation from a composition sketch with separate character, object, material, and style references.
---

# AXGV workflows

Use the branch matching the requested outcome. If asked which AXGV workflows are available, list the branches below. If the user names AXGV alone and the current assignment identifies a branch, continue with that branch. Otherwise ask what they want to make.

Begin production branches with the [spec and review loop](references/spec-and-review.md). Intake may inspect existing materials. Preparing new production inputs, generating candidates, and commissioning reviews require a settled spec. On resume, recover the agreed revision and remaining permissions before continuing.

- **Sketch-led images** — [Follow the image workflow](references/sketch-led-images.md) when a sketch sets the composition of a fresh render. Use it to restyle one scene or to render a sequence of compositions with shared characters and art direction. A saved scene, posed render, blockout, or panel layout can supply the sketch.

## Image generator selection

Use Codex's built-in Image Gen by default for image generation, including reference sketches and finished renders. “ImageGen,” “Image Gen,” “imagegen,” “Imagen,” and “internal” all select that tool. An explicitly named alternative selects that specific generator for the requested step. The origin of a reference image does not select the generator. If the selected tool cannot perform the requested operation, explain the limitation and get the user's direction before switching.
