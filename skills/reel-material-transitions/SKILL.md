---
name: reel-material-transitions
description: Plan and assemble continuous material-transformation reels from prepared stills. Use for motion tests, selecting and upscaling playback-matched frames, and joining first-and-last-frame transitions.
---

# Reel material transitions

## Prepare each state

- Use reviewed stills for the starting subject and each material. Match the canvas, perspective,
  lighting, and pose at the intended joins. A shared source frame with a different aspect ratio
  from the other references can be framed differently when used as a start or end.
- Track the material, segment, take, provider, exact inputs, prompts, and outcome. Give motion
  tests and edited segments separate numbering. Keep approved stills and native outputs.

## Run a motion test and choose an anchor

1. Animate the prepared still with image-to-video. Distinguish a fixed camera and lens from
   motion inside the shot. If the subject should appear alive in place, direct subtle breathing
   and small movements. Keep its position and contact with the scene while the environment moves
   naturally. Specify stable overall color and exposure separately from moving reflections.
2. Verify that the actual endpoint supports each control. A prompt can request a fixed lens.
   Confirm the result from the clip. Use a separate negative prompt where the API supports one.
3. Compare nearby frames around the requested time. Check eye and edge detail, pose, background
   landmarks, edge clearance, and color. Favor a frame before an unintended zoom or movement
   away from the shared pose. A continuation that returns toward its opening pose can look like
   a rewind. Use a motion test in the edit only if that is part of the plan.
4. Record the clip hash, exact presentation timestamp, frame number, dimensions, and extraction
   method. Verify the extracted still against the paused native clip in the intended review
   player before approving it for an upscale. Follow
   [playback-matched still extraction](references/playback-matched-stills.md).

## Upscale, color-match, and join

- Upscale the verified frame, then compare the result with that still for color, shape, detail,
  crop, and dimensions. Preserve the native result. Verify the actual frame sent to the
  transition has the agreed canvas and edge clearance. Retain any required canvas derivative
  separately and disclose the adjustment.
- Before using the frame as a transition endpoint, compare it with the approved original still
  of the same material under the same display profile. This is a separate check from matching
  the paused clip during extraction. Review the full scene and matched crops of the background,
  subject midtones, highlights, and fine texture. Compare color in representative areas even
  when the pose or reflections have shifted.
- Correct visible drift locally where practical. Grade background and subject separately when
  their hue, saturation, or exposure differ. Review additional areas for seams, clipping, and
  unwanted color shifts. Improve only the detail present in the frame with restrained local
  contrast. Retain the native upscale and a separate, tagged correction at the agreed canvas.
  Show the original, native upscale, and corrected frame together before requesting transition
  approval. Record which derivative is used at each endpoint.
- Use the selected shared glass or other material frame as the outgoing end image and incoming
  start image where the cut depends on that pose. Supply the reviewed destination still as the
  other endpoint. Build the transition in one shot and review the actual decoded boundary in
  joined playback. Inspect camera direction, scale, color, timing, and pose across the join.

## Review and approval

- Before every paid request, put the actual input stills in the visible review message. Label
  first and last frames by role. Include the full exact prompts in fenced text blocks or state
  that the endpoint has no text prompt. Include model, settings, submission count, retry policy,
  and total cost. A source filename or a collapsed progress message cannot substitute for the
  review material. Save exact prompts as project Markdown.
- Submit only the approved operation. Retain its task ID and poll that job. Give the user the
  native clip or still as soon as it is available, then record the result. Keep native media in
  its assigned local asset folder and follow project rules for Git and catalog updates.
