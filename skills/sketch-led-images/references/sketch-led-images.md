# Sketch-led images

The sketch is the composition. At handoff, the rendered image should keep the intended staging and
identity, with only the stylistic decisions left open by the brief.

Apply the [spec and review loop](spec-and-review.md) first. Use the checks below to turn the brief
into observable acceptance criteria and to review the actual inputs and results.

## Settle composition and appearance at intake

- Read the user's brief and inspect the supplied images. Record the intended composition and the
  chosen look for each variant before preparing a sketch. Appearance can come entirely from a
  reference image, entirely from the user's description, or from both. For mixed direction, record
  how they combine, such as using an image for a character's likeness and the user's words for a
  glossy coat. Keep a scale-only diagram neutral when appearance comes from another source.
- A project style name is sufficient to look up its card. Use the supplied file or location
  directly, or search the named or current project's card index, asset directories, and linked
  sources. Inspect the matching image and any applicable version or usage notes. Record the resolved
  file and attach the image for generation. Resolve character cards the same way: accept a direct
  attachment, a path, or a character identified in a project. Use the brief to select the relevant
  costume or state. Ask only if a required card remains missing or materially different matches
  remain plausible after lookup.
- Treat a named base style plus a written modifier as settled direction when both are clear. For
  “the project’s watercolor style with a touch of photorealism,” use the project's watercolor card
  as the primary style input and carry “a touch of photorealism” into the prompt as a subordinate
  adjustment. This combination is sufficient to render. Create a separate blended card only if the
  assignment calls for one.
- Settle how to obtain the sketch before production. A supplied composition sketch goes directly to
  inspection. If the user names a method or chooses a workflow with an established sketch step, use
  that method. For a 3D scene, derive the sketch from its camera view, pose, and framing at the
  destination aspect ratio. Other methods can supply the same composition input. When the method is
  unspecified, default to Trace. Resolve the composition reference from the brief or project; if it
  is missing, ask which image to trace. When two sources conflict, resolve their roles from the
  brief. Ask one focused question only if the choice would materially change the picture and the
  existing direction cannot resolve it.
- For one scene in multiple styles, hold the sketch and identity cards fixed and vary the style
  input. For several shots in one style, change the sketch for each shot and reuse the continuity
  cards. Keep each variant's brief and input list distinct.

## When the selected method derives a sketch from an image

Supply the actual source image. For precise geometry, use **trace** and the
[contour-tracing system prompt](composition-sketch-trace-v1.md). Simplify by omitting lines. Each
retained line follows the corresponding source contour in place. Check registration with a same-size
overlay, including distinctive landmarks and negative space. If the brief calls for a loose
compositional thumbnail, use the [thumbnail system prompt](composition-sketch-system-v1.md). Use the
chosen fixed prompt verbatim and add image-specific cues in a separate block. Keep each shared
prompt version stable across subjects.

Use separate system and user fields when supported. With a single prompt field, join the two exact
blocks in order with a blank line and record that transport. Retain the composition reference,
system prompt version, and exact image-specific text with the attempt.

### Replay a Codex reference trace

1. Identify and visually inspect the exact source image. Keep the original file.
2. Combine the fixed contour-tracing prompt and the short subject-specific prompt with one blank
   line. Save the exact text.
3. For this reference-conditioned utility call, invoke built-in Image Gen directly with the source
   file in `referenced_image_paths`, the combined text in `prompt`, and
   `transparent_background: false` for the white-paper sketch. The supplied source is the
   composition reference. The output is a separate drawing.
4. Keep the native output. Inspect a same-size overlay without translating or warping either image.
   Record which contours register, any deviations, and the input, exact prompt, and output for
   replay. A generator may vary across runs.

When the user finds a shape off, inspect the source, trace, and any render at the same coordinates.
If the discrepancy is already in the trace, return to the original source for a new trace within the
remaining scope. Keep the fixed prompt and revise the landmark cues for the specific discrepancy.
Preserve the earlier drawing and repeat the overlay. Look for invented interior lines as well as
missing contours: a renderer can interpret a line across a smooth surface as a physical seam. Record
the version the user selects, including any tradeoff they accept.

## Inspect the composition before spending an attempt

Look at the actual sketch at delivery size. Compare it with the brief and the intended framing
reference. A generator can follow a bad layout accurately. Check the dominant subject's size
**within the frame** as well as **relative to other subjects**. For scale-sensitive shots, measure a
recognizable feature as a fraction of canvas width or height and compare the same feature across
sources. Use the user's target or derive it from their reference. Record an estimate as an estimate.

Check positions, overlaps, weight or contact points, and the extent of every feature the brief
requires in frame. A correct size ratio can still leave both subjects too small. When adding
clearance, check that the main subject still reads at the intended size. If an agent-prepared guide
fails, return to its chosen method and source. For a 3D-derived sketch, correct the scene layout or
camera view and derive the sketch again. Record a change of method in the brief if the user
redirects the work. If a user-supplied sketch conflicts with an explicit requirement, resolve the
conflict before submission.

## Generate from the visual inputs

Use **transfer** for the rendering step. Name the appearance property, its agreed image or written
description, and the subject or region receiving it. For example, a material card can supply
translucency to a figure while the sketch fixes its pose, size, and location. Verify the transferred
appearance against that source and the composition against the sketch.

For a fresh render from an accepted trace, start with the geometry instruction below. Append
scene-specific landmarks, then the appearance direction. An adequate written appearance description
can supply the style on its own. Attach separate style, material, or identity cards when the brief
calls for them. For a requested reconstruction from a trace and text alone, reserve the original for
comparison.

```text
Generate a fresh finished frame from the attached registration drawing. Trace the visible geometry into the render at the same canvas coordinates. Treat each outer contour as the boundary between the object and its surroundings, and each structural inner contour as the boundary between two parts. Follow each curve through its turns and endpoints. Preserve the width of rims and shafts, the angle and thickness of projecting parts, the junctions where parts meet, and the shape of the empty space between them. Transfer the requested materials and light onto those forms. Let changes of material, shading, or depth carry the drawn edges in the finished image. Keep the drawing's viewpoint, framing, and relative scale throughout.
```

For a finish-only revision, keep the selected trace, landmark instructions, and other appearance
directions. Change the material description for the named surface. Describe a visible result: for
polished enamel, specify its smoothness, the source of the reflection, and where that reflection
wraps across the form. Review both the finish and the previously accepted shapes.

Use a fresh-generation route that actually accepts the required visual references within the user's
permissions. Map the verified attachments to their roles in the prompt. Verify the sketch, card
versions, order, model, and aspect ratio in the actual request or composer before sending. If the
route cannot carry the sketch in the permitted mode, surface that limitation before spending an
attempt. A description of an attachment cannot deliver its geometry.

Follow the project's prompt and media rules. Save the exact submitted prompt as versioned Markdown
and show it in a fenced `text` block inside the
[dispatch card](../../axgv/references/dispatch-and-result-cards.md) before every submission. A
project rule may add to that display; it never removes it. Preserve sources and native results. Use
the project's preferred delivery format when supported. A reference supplies guidance to a fresh
render. Image editing requires its own authorization, and built-in Image Gen must never be used for
edits in this workflow.

## Inspect, correct, and hand off

1. Compare the downloaded result with the sketch side by side at the same framing and display size.
   Repeat the scale and placement measurements that mattered before submission. Trace critical
   contours to their ends at native resolution. If an edge or contact cannot be seen clearly, record
   the uncertainty.
2. Compare each subject and finish with the images or written criteria assigned to them in the
   settled brief. Identify visible evidence for each must-pass requirement. Consider user
   preferences separately. Record what already works so the next attempt protects it.
3. For a clear failure, identify its cause before another submission. If the output follows a flawed
   guide, correct the working guide within scope. If it departs from a sound guide, retain that
   guide and correct the binding or instruction that failed. If the evidence is inconclusive, make
   that explicit. Keep the best candidate and make a fresh attempt only when there is a specific
   change likely to help and the remaining authorization covers it.
4. Tie each decision to its attempt in the project's existing attempt history. Keep the prompt
   version, ordered references and roles, model and settings, output version, failed check,
   correction, and details to preserve. Follow the user's retention instructions. On the next
   result, check the original failure and look for regressions in the details that passed.
5. Present a near-final image in its result card once the visible must-pass requirements hold, with
   `Next: deliver`, the final delivery dimensions, and the retained native file. If progress stalls
   on the same defect, essential evidence is missing, or authorization runs out, report the specific
   blocker and the best available version's status in that card. Do not present an unresolved
   attempt as finished.

For billable generation or review, obtain approval for the exact service, model, inputs, purpose,
number of submissions, retry policy, and maximum cost. Show that scope in the dispatch card's paid
scope and allowance fields before the send; the card displays authorization and never grants it. Use
the remaining approved scope across the loop. A delivery retry and a new generation are different
actions. An ambiguous submission needs reconciliation before another send.
