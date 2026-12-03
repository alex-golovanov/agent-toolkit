---
name: motion-series
description: Plan, stage, and review an ordered series of still keyframes for segmented video, a longer shot with intermediate beats, or a progression of expressions and poses.
---

# Motion Series

Use Motion Series when the relationship between successive frames matters. The deliverable is an
ordered set of stills and a map of how they connect. For alternate styles of a single composition,
use [Sketch-led Images](../sketch-led-images/SKILL.md) directly.

Open each job with a fenced ASCII workflow graph in chat. Draw the route for the selected study and
requested beat, including its sources, staging method, and the stills or playable shot the user will
review. Carry forward a graph already shown for this job and update it when the requested outcome
changes. Present every generation call and every returned frame with the shared
[dispatch and result cards](../axgv/references/dispatch-and-result-cards.md): one dispatch card per
submission and one result card per frame.

**NEVER USE A PROCEDURAL APPROXIMATION WITHOUT THE USER’S EXPLICIT APPROVAL FOR THAT METHOD.**

If the agreed method cannot produce the required sketch or motion, explain the gap before making a
substitute. Describe what the proposed approximation would invent and wait for the user’s decision.
A request to try again, or approval to use a tool such as Blender, does not authorize inventing
substitute geometry or motion.

## Read the motion study as a whole

First ask: **What makes this motion study? What is this about?** Read the brief and inspect every
supplied reference before separating panels, assigning times, or proposing a rig. View the board
intact and play each clip. Tell the user what each source establishes for the requested beat. A
panel might fix composition and peak silhouette, a clip might show movement timing, and another view
might establish scale or appearance. Narrow a multi-source brief to one clip only at the user's
direction. If materially different readings remain after applying the user's stated priorities, ask
which to pursue before staging.

Give the user a short reading of what moves, how the parts move relative to one another, and the
visible cue that carries the action from opening through peak to aftermath. Turn that cue into an
observable check. For example, if the user approves the peak silhouette and a clip shows the leading
edge rising first, the order is visible evidence. A proposed hinge driving the rise is an
interpretation. Whether the staged shot preserves that order remains open until the shot shows it.

## Deliver the requested beat first

When the user points to a specific panel or corrects the scale of a movement, make that beat the
current deliverable. Identify the visible change in the references and the scale it reaches relative
to another subject, the setting, or the frame. Carry forward the approved subject, reference roles,
and framing constraints. Keep optional subjects, tool comparisons and other beats outside this pass
unless requested.

If the user asks to **see motion**, use the approved method to show a short, continuous, playable
shot through the change. Inspect the lead-in, peak and follow-through. For a request for a larger
movement, check that its physical excursion grew and that the difference reads from the viewing
camera. A tool setting, an old clip, a still comparison or a cut between unrelated tests cannot
establish that the revised movement works. If it misses, name the visible miss and correct that same
shot within the agreed method and limits.

Lead the handoff with the playable result. Record separately what the user liked, what they
accepted, and what still needs to be shown. A user can approve a framing change and still leave the
direction of the sequence open. Interest in a tool or a side study does not settle the original
motion brief.

## Agree on the sequence before production

Gather the starting scene, destination, meaningful changes in between, and what must carry across
them. Resolve appearance from the user's descriptions, supplied images, and named project cards.
When a new view exposes a defining detail, use the
[reference card guide](../sketch-led-images/references/reference-cards.md) to check coverage and
link the selected version to the frames that use it. Establish framing, sketch method, success
criteria, and operating limits at intake. Use existing decisions and delegated choices. Show the
brief and resolve consequential gaps before preparing new assets.

When the user asks for a story, settle the action and its payoff in the brief before making more
frames. Describe what the material's movement causes or reveals and how the viewer will recognize
that consequence in the closing beat.

Give each keyframe a stable ID. In the project's existing task record, keep one row per frame with
its beat, shot or segment, camera and subject state, intended change from the preceding frame, and
sketch and render versions. Include timestamps or durations when specified. Add a frame where an
endpoint pair would leave a consequential action, expression, camera change, or cut ambiguous.

For example, an emotion study might progress from recognition to a guarded smile. The middle frame
can carry the beat where the eyes recognize the subject before the mouth changes. Hold the camera,
character, eyeline target, and lighting as directed. Review whether the intended order reads when
the frames are shown together.

Settle the delivery scale and exact pixel dimensions at intake. Record orientation and aspect ratio
with the requested 2K or 4K designation.

## Stage the keyframes

- **Concept triptychs.** Separate the panels and retain the original. For a continuous shot, use the
  opening panel to derive the opening sketch and render a new master. Develop all subsequent poses
  from that setup. Later concept panels can explain an action or material. Render every production
  frame fresh; a concept-panel crop is a reference.
- **Continuous zooms.** For a straight-on zoom into a flat layout, align the focal landmark across
  the two views. Use its distance to one surrounding feature to estimate magnification, then check
  where that scale places a second feature. If it lands elsewhere, resolve the layout before using
  those views as endpoints. For a camera move through depth, check the landmarks from the intended
  viewpoints so the comparison accounts for parallax.
- **Blender or another named 3D workflow.** Reuse the scene or reconstruct the relevant environment
  and subject staging from the supplied references. Match the first camera view against the
  reference before deriving more views. Preserve the base scene. In that same scene, key or save
  each beat's camera, lens, pose, and moving objects. Record the scene version and frame or camera
  for each sketch. Export a neutral composition guide at delivery framing for every distinct shot
  state. If recomposition exposes an unseen area whose appearance matters, resolve it before
  rendering that view.
- **Other sketch sources.** Use supplied storyboard panels, pose drawings, or the user's chosen
  project workflow. When a sketch must be made and the method is open, default to Trace from a
  reference depicting that beat. A trace of the opening view supplies that view's geometry. For a
  new viewpoint or pose with no matching source, resolve how to stage it before spending an attempt.
- Show the ordered sketch strip in chat. Read it beside the intact study. Point to the cues that
  convey its defining motion at the peak and in the aftermath. If the guides have simplified those
  cues away, restage before rendering. Check each silhouette, crop, and relative scale, then inspect
  adjacent frames for camera direction, subject position, eyelines, and intended changes. Mark
  deliberate cuts and reversals in the sequence map. Correct a staging miss at its source.

## Render, review, and hand off

Use [Sketch-led Images](../sketch-led-images/SKILL.md) for each required still. Give it the frame's
sketch, the shared identity and appearance sources, its intended change, and the details already
accepted. Save each fresh render separately. Show each candidate in its result card as it arrives.
Compare each to its sketch and the shared references, then read the sequence in order beside the
original study. Verify the defining action again before upscaling. A good individual image can still
fail if a prop swaps hands, a reaction arrives too early, or a camera move reverses.

Before a retry, show the failed check, the specific correction, and the details to preserve in the
result card, then a new dispatch card for the corrected send. Keep accepted frames. After changing a
frame, recheck both adjacent transitions and any segment using it. For a continuous boundary, use
the same accepted image as the end of one segment and the start of the next. At a cut, record the
outgoing and incoming frames separately.

Finish the reviewed sequence by upscaling all selected frames to the settled dimensions using the
same crop, method, and settings. Preserve native renders and export the scaled copies separately.
Check actual dimensions and inspect edges and fine detail across the set. Record the scaling method
and distinguish resampling from model-based detail synthesis. Use the same scaled boundary file for
neighboring segments.

Deliver the numbered stills in their result cards with `Next: deliver`, an ordered preview, and a
segment map listing start, intermediate, and end frame IDs with the intended movement or cut.
Prepare and review every required visual state before animation. Video generation is a subsequent
assignment with its own supported controls and authorization.

If the defining motion remains unproven, propose the single hardest representative beat for the
animation assignment. Choose the cheapest resolution at which its critical cue is still visible,
such as 480p if the viewer can follow the contact between moving parts. A paid proof needs its own
approved scope covering the service and model, inputs, beat, resolution, submission count, retry
policy, and cost ceiling. Show that scope in a dispatch card before the proof runs, and its playback
verdict in a result card.

Before spending on full-resolution animation or multiple shots, play the proof uninterrupted at its
intended speed and compare it with the actual motion references. A cutaway that hides a break in
contact leaves that movement unproven. If the motion fails or remains unclear, preserve the approved
stills and return to staging or revisit the method with the user. A failed take or review comment
grants no retry. Submit another take only within an explicitly approved retry allowance.

## Process and checkpoint

```text
Brief + all references --> Identify source roles and defining motion
                         |
                         v
                  Settle style, beats, sketch method, and limits
                         |
                         v
                 Map frames and segments
                         |
                         v
[A] Stage each beat --> Show and review sketch strip
                         +-- staging or progression off --> [A]
                         +-- motion preview requested --> Play the requested beat
                         |                                 +-- scale or action misses --> [A]
                         |                                 +-- passes --> Deliver preview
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
                                                 [C] Deliver stills and map

[C] If animation is planned and the defining motion is unproven
     --> Propose the hardest beat at the cheapest readable resolution
         +-- Proof authorized --> Compare uncut playback to motion references
                                  +-- Fails or unclear --> [A] or revisit method
                                  +-- Passes --> Plan full animation within its scope
```

In the project checkpoint, keep each reference with its role. Distinguish what the user approved,
what the sources show, what you infer, and what the requested beat still needs to demonstrate.
Record the active step, frame and segment IDs, links to attempts, review decisions, pending jobs,
and remaining allowance. Check chat before submissions. On redirection, revise the affected beats
and retain prior versions. On pause or stop, halt further submissions and identify work already in
flight. Resume from the saved state after reconciling pending jobs. Apply the project's provider,
spending, retry, and file-format rules throughout.

For an animation proof, link the chosen beat and reference cue to the proof resolution, its approved
scope, and the playback verdict. Keep that verdict separate from the approval of the stills.
