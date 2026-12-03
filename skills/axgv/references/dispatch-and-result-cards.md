# Dispatch and result cards

Every AXGV branch shows its work in the same two cards: a **dispatch card** before a generation
call, and a **result card** for each returned image. Copy the templates below literally and fill the
placeholders. Do not improvise the layout, rename the fields, or replace a card with prose. Trace,
Sketch-led Images, and Motion Series all use these cards, so a reviewer sees one format across
generators, models, and sessions.

The cards are what the user sees in chat. The project's spec, attempt history, and workflow
checkpoint stay in the project record and keep their own contents.

## When each card is required

- **Dispatch card** — before every call that spends money or consumes an authorized attempt,
  including a utility trace and a send inside an already-approved allowance. Show it, then send.
- **Result card** — for every returned image, whether it is a candidate, a rejected attempt, an
  intermediate drawing, or the final deliverable. One card per attempt, using the same attempt ID as
  its dispatch card.
- **Delivery** — the same result card with `Next: deliver`, the final delivery dimensions, and the
  retained native file. Delivery is not a third layout.

## Rules that keep the cards identical

1. Keep the field order exactly as templated. Every field is always present. When a value is not
   established, write `unknown — not verified`; when it does not apply, write `n/a — <reason>`.
   Never drop a line because the answer is awkward.
2. Show the actual image inline in the card. A filename, a path, or an artifact registration alone
   does not show it. Use a direct image link only when the host cannot render images, and say so in
   the card.
3. Open the files that are actually going into the request and show each attachment inline, in
   attachment order, with its role and what it controls. Naming an attachment is not attaching it.
4. Put the exact submitted prompt in its own fenced `text` block inside the dispatch card, and save
   that exact version as project Markdown. A file link alone does not satisfy showing the prompt.
5. Label the kind in both headers: `fresh generation`, `image edit`, or `utility trace`. An edit is
   never presented as a fresh render. Image editing needs its own authorization, and built-in Image
   Gen is never used for an edit.
6. The paid scope field displays authorization; it never grants it. `requesting approval` means stop
   and wait for explicit approval of that exact service, model, inputs, purpose, submission count,
   retry policy, and cost ceiling. `already approved` states the remaining count. A retry outside
   the approved policy needs a new approval, and a delivery retry is not a new generation.
7. Keep the allowance arithmetic consistent between the dispatch card, the result card, and the
   checkpoint. Reconcile an ambiguous submission against the provider receipt before another send.
8. Give every must-pass check from the settled spec a verdict of `pass`, `fail`, or `uncertain`,
   with a measurement, visible landmark, or localized observation as its evidence. A preference
   score cannot override a failed or uncertain requirement.
9. `Miss` names the visible defect and the input or instruction responsible. `Next` is one action.
   Any rejection or retry recommendation carries its evidence and its reason in the same card, so
   the user can see why this attempt failed and why the next one is worth an attempt.
10. Short sentences may follow a card to answer a question. They never replace a field, and they
    never restate the whole card in a different shape.

## Dispatch card

````text
DISPATCH <attempt-id> — <fresh generation | image edit | utility trace>
Spec <revision> · This attempt changes: <one line>
Route: <provider and model, with the generation mode> · Output: <width×height px, aspect, format>
Inputs in attachment order — show each image inline here:
  1. <file + version> — <geometry | identity | material | style | scene/light> — <what it controls>
  2. <file + version> — <role> — <what it controls>
Prompt — exact text as submitted:
```text
<verbatim prompt>
```
Prompt record: <link to the versioned Markdown file>
Paid scope: <already approved | requesting approval> · <n submissions> · retry <policy> · ceiling <amount>
Allowance: <used>/<approved> · this send → <used after> · <n left>
````

Never invent a price or a limit. For a call that is not separately billed, write
`Paid scope: n/a — not separately billed` and keep the authorization that does cover it. When no
attempt limit was set, write `Allowance: n/a — no limit set`. A subscription tool still consumes an
authorized attempt, so its dispatch card is required.

## Result card

```text
RESULT <attempt-id> — <fresh generation | image edit | utility trace>
<show the returned image inline here>
File: <path + version> · <width×height px> · <format> · <native | upscaled>
Compared with: <sketch version> at the same size · <appearance source> for <surface>
| Must-pass check | Verdict | Evidence |
| --- | --- | --- |
| <check from the settled spec> | <pass, fail, or uncertain> | <measurement, landmark, or observation> |
Preserved: <details that still hold>
Miss: <visible defect + the input or instruction responsible>
Next: <deliver | retry changing X | back to sketch | ask | stop>
Allowance: <used>/<approved> · <n left>
```

Add one table row per must-pass check. When the sketch is not the geometry source, name the actual
composition reference in `Compared with`. When a check cannot be seen clearly at the inspected size,
its verdict is `uncertain` and the evidence says what was inspected.

## Series and handoff

For Motion Series, show one dispatch card per submission and one result card per frame. Keep the
ordered sketch strip, the ordered preview, and the segment map with those cards so the sequence
still reads in order. A frame that changes after its neighbors were accepted gets a new result card
and a recheck of both adjacent transitions.

For a playable proof or shot, the same fields carry resolution, duration, and format in `Output` and
`File`. Show the actual media inline, or a direct link when the host cannot play it, and take the
evidence from uninterrupted playback at the intended speed rather than from a cutaway or a still.

At handoff, keep the accepted cards in the project record with their attempt IDs. After compaction
or a restart, recover the last card pair and the remaining allowance from the checkpoint before
sending anything new.

## Worked example

A rear view of the portable radio from the
[reference card guide](../../sketch-led-images/references/reference-cards.md). The sketch and card
are settled; this attempt changes the viewpoint. Prices, limits, and measurements here are
illustrative. The image slots stand for the actual inline images, which a real card always shows.

````text
DISPATCH radio-a2 — fresh generation
Spec v2 · This attempt changes: rear three-quarter view, raised handle, hand contact
Route: Nano Banana Pro, fresh generation from two references · Output: 2048×1536 px, 4:3, WebP
Inputs in attachment order — show each image inline here:
  1. radio-rear-sketch-v2 — geometry — viewpoint, handle angle, hand contact, case size, crop
  2. radio-v1 — identity + material — ivory case, red tuning wheel, hinge end, two screw heads
Prompt — exact text as submitted:
```text
Render one fresh frame. Image 1 sets the rear three-quarter view, raised handle, hand contact, radio size, and crop. Use image 2 for the radio's ivory case, red tuning wheel, and hardware. Keep the antenna hinge at the tuning-wheel end and the two screw heads on the rear battery door. Light the case from the window in the sketched room.
```
Prompt record: radio-rear-a2.md
Paid scope: already approved · 1 submission · retry none without new approval · ceiling $0.12
Allowance: 1/3 · this send → 2/3 · 1 left
````

```text
RESULT radio-a2 — fresh generation
<the returned frame, shown inline>
File: radio-rear-a2.webp · 2048×1536 px · WebP · native
Compared with: radio-rear-sketch-v2 at the same size · radio-v1 for the case and hardware
| Must-pass check | Verdict | Evidence |
| --- | --- | --- |
| Hinge at the tuning-wheel end | pass | Hinge at the right end beside the red wheel |
| Two screw heads on the rear door | uncertain | One legible; the second falls below the crop at 100% |
| Case size within the frame | pass | 0.62 of canvas width against 0.60 in the sketch |
| Handle angle and hand contact | fail | Handle about 20° low; no hand at the grip |
Preserved: ivory case color, red wheel, grille absent in the rear view
Miss: handle angle and hand contact — the sketch is sound, so the prompt binding failed
Next: retry changing the first prompt sentence only; keep the sketch and card
Allowance: 2/3 · 1 left
```

The uncertain screw count stays uncertain in the next attempt's review; a passing hinge cannot
compensate for it. The retry spends the last approved attempt, so a further send needs new approval.
