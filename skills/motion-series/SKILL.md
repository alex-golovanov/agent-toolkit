---
name: motion-series
description: Plan, stage, and review an ordered series of still keyframes for segmented video, a longer shot with intermediate beats, or a progression of expressions and poses.
---

# Motion Series

Use Motion Series when the relationship between successive frames matters. The deliverable is an ordered set of stills and a map of how they connect. For alternate styles of a single composition, use [Sketch-led Images](../sketch-led-images/SKILL.md) directly.

## Agree on the sequence before production

Gather the starting scene, destination, meaningful changes in between, and what must carry across them. Resolve appearance from the user's descriptions, supplied images, and named project cards. Establish framing, sketch method, success criteria, and operating limits at intake. Use existing decisions and delegated choices. Show the brief and resolve consequential gaps before preparing new assets.

Give each keyframe a stable ID. In the project's existing task record, keep one row per frame with its beat, shot or segment, camera and subject state, intended change from the preceding frame, and sketch and render versions. Include timestamps or durations when specified. Add a frame where an endpoint pair would leave a consequential action, expression, camera change, or cut ambiguous.

For example, an emotion study might progress from recognition to a guarded smile. The middle frame can carry the beat where the eyes recognize the subject before the mouth changes. Hold the camera, character, eyeline target, and lighting as directed. Review whether the intended order reads when the frames are shown together.

Settle the delivery scale and exact pixel dimensions at intake. Record orientation and aspect ratio with the requested 2K or 4K designation.

## Stage the keyframes

- **Concept triptychs.** Separate the panels and retain the original. For a continuous shot, use the opening panel to derive the opening sketch and render a new master. Develop all subsequent poses from that setup. Later concept panels can explain an action or material. Render every production frame fresh; a concept-panel crop is a reference.
- **Blender or another named 3D workflow.** Reuse the scene or reconstruct the relevant environment and subject staging from the supplied references. Match the first camera view against the reference before deriving more views. Preserve the base scene. In that same scene, key or save each beat's camera, lens, pose, and moving objects. Record the scene version and frame or camera for each sketch. Export a neutral composition guide at delivery framing for every distinct shot state. If recomposition exposes an unseen area whose appearance matters, resolve it before rendering that view.
- **Other sketch sources.** Use supplied storyboard panels, pose drawings, or the user's chosen project workflow. When a sketch must be made and the method is open, default to Trace from a reference depicting that beat. A trace of the opening view supplies that view's geometry. For a new viewpoint or pose with no matching source, resolve how to stage it before spending an attempt.
- Show the ordered sketch strip in chat. Check each silhouette, crop, and relative scale, then inspect adjacent frames for camera direction, subject position, eyelines, and intended changes. Mark deliberate cuts and reversals in the sequence map. Correct a staging miss at its source.

## Render, review, and hand off

Use [Sketch-led Images](../sketch-led-images/SKILL.md) for each required still. Give it the frame's sketch, the shared identity and appearance sources, its intended change, and the details already accepted. Save each fresh render separately. Show candidates as they arrive. Compare each to its sketch and the shared references, then read the sequence in order. A good individual image can still fail if a prop swaps hands, a reaction arrives too early, or a camera move reverses.

Before a retry, show the failed check, the specific correction, and the details to preserve. Keep accepted frames. After changing a frame, recheck both adjacent transitions and any segment using it. For a continuous boundary, use the same accepted image as the end of one segment and the start of the next. At a cut, record the outgoing and incoming frames separately.

Finish the reviewed sequence by upscaling all selected frames to the settled dimensions using the same crop, method, and settings. Preserve native renders and export the scaled copies separately. Check actual dimensions and inspect edges and fine detail across the set. Record the scaling method and distinguish resampling from model-based detail synthesis. Use the same scaled boundary file for neighboring segments.

Deliver the numbered stills, an ordered preview, and a segment map listing start, intermediate, and end frame IDs with the intended movement or cut. Prepare and review every required visual state before animation. Video generation is a subsequent assignment with its own supported controls and authorization.

## Process and checkpoint

```text
Brief + sources --> Settle style, beats, sketch method, and limits
                         |
                         v
                 Map frames and segments
                         |
                         v
[A] Stage each beat --> Show and review sketch strip
                         +-- staging or progression off --> [A]
                         |
                         v
[B] Render stills --> Show candidates --> Review sequence in order
                                            +-- staging miss --> [A]
                                            +-- render miss --> [B]
                                            +-- unclear or limit reached
                                            |   --> Report best set and gap
                                            +-- passes --> Upscale and verify
                                                           |
                                                           v
                                                   Deliver stills and map
```

Record the active step, frame and segment IDs, approved sources, links to attempts, review decisions, pending jobs, and remaining allowance in the project checkpoint. Check chat before submissions. On redirection, revise the affected beats and retain prior versions. On pause or stop, halt further submissions and identify work already in flight. Resume from the saved state after reconciling pending jobs. Apply the project's provider, spending, retry, and file-format rules throughout.
