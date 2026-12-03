---
name: trace
description: Trace a supplied image into registered black-on-white coloring-book line art when the user asks to trace an image or extract its contours.
---

# Trace

When someone supplies or identifies an image and says “trace this,” return a separate, uncolored
line drawing. Use the source as a composition reference for this utility generation. Keep the
original file. Use Codex built-in Image Gen by default and honor an explicitly named generator.

At the start of a tracing job, show a fenced ASCII graph in chat connecting the named source to the
trace, overlay review, and requested deliverable. When tracing is one step in a larger job, use the
graph already shown for that job.

1. Inspect the exact source at its native aspect ratio. Choose a few identifying landmarks,
   especially asymmetries, gaps, and frame crossings. If several candidate images exist, use the one
   the user identified.
2. Use the [fixed trace prompt](references/trace-v1.md) verbatim. Append one brief image-specific
   paragraph pointing out the critical landmarks. Keep the same thin black contours, white ground,
   and unfilled interiors across subjects. Observe the project's prompt-record and display rules.
3. Attach the actual source image. For a local file in Codex Image Gen, supply its path in
   `referenced_image_paths`, join the two text blocks with a blank line in `prompt`, and use
   `transparent_background: false`. Save the native output separately. A request to trace authorizes
   this utility step within the existing generation permissions. Before the call, show the
   [dispatch card](../axgv/references/dispatch-and-result-cards.md) labeled `utility trace`, with
   the source inline and the combined prompt in a fenced `text` block.
4. Inspect the result beside the source and as an overlay on the same canvas. Check contours,
   landmarks, and negative space without translating or warping the drawing to make it fit. Return
   the line art in a [result card](../axgv/references/dispatch-and-result-cards.md) with the drawing
   inline, the overlay evidence for each landmark check, and any material drift. Source colors,
   lighting, texture, and lettering stay off the coloring page.

If the user requests a closer trace, start again from the original within the remaining
authorization. Keep the shared prompt and focus the landmark paragraph on the missed edges. Inspect
the new version for both displaced outlines and added lines that could read as structural features.
Save each drawing separately and give each attempt its own dispatch and result card.

A reconstruction or style-transfer request is a separate task. For a requested reconstruction check,
render from the trace and the original style description, hold the original image aside for
comparison, and record any appearance references provided. For another style, keep the same trace
and change the appearance direction. If that later render needs a visual appearance reference, use
the [reference card guide](../sketch-led-images/references/reference-cards.md).

When the requested deliverable is a finished frame with the same shape and a new material, the
checked trace is an intermediate. Carry that actual drawing into the render using
[AXGV's same-shape workflow](../axgv/SKILL.md#same-shape-new-finish).
