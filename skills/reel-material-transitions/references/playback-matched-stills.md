# Playback-matched still extraction

A lossless PNG can display a different image from the video if the video decoder and image viewer
apply different color transforms. Matching the PNG to the RGB bytes from the same extraction command
verifies encoding fidelity. Compare against the native video in the review player to verify
appearance.

## Locate and export the exact frame

1. Inspect the native stream's matrix, primaries, transfer, range, and presentation timestamps. Find
   the desired frame by timestamp. For variable-frame-rate video, a frame number divided by the
   nominal frame rate can select a different frame.
2. Open the retained clip in an authorized task browser. Pause and seek. In Chromium, register
   `requestVideoFrameCallback` before seeking and verify the callback's `mediaTime`. If the browser
   presents a neighboring frame, adjust the seek within the target frame's duration and verify
   again.
3. Draw the video element into an sRGB 2D canvas at the full native video dimensions. Export a
   lossless PNG. If the export needs an explicit sRGB profile for other tools, embed that profile
   without applying another conversion to the already-sRGB pixels. Preserve the native clip and
   original extraction if correcting an earlier result.

```javascript
const canvas = document.createElement("canvas");
canvas.width = video.videoWidth;
canvas.height = video.videoHeight;
const context = canvas.getContext("2d", { colorSpace: "srgb" });
context.drawImage(video, 0, 0);
const frame = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
```

Use the available browser's local file export support. If results have size limits, transfer bounded
binary chunks through approved local tooling without printing bytes in chat.

## Check the saved file in the review player

Reload the saved PNG through the same interface. Compare the paused frame and the PNG at equal size
in the same sRGB display context, including a few areas of neutral shadow, colored glass, and
specular highlight. In an automated browser check, compare `getImageData` from canvases populated
with the video and the reloaded PNG. A playback-derived PNG should reproduce those pixels. Check
both the actual review image and the file intended for the provider.

If the comparison fails, inspect the profile and display conversion first. For example, a
Rec.709-tagged RGB PNG extracted from a Rec.709 MP4 displayed substantially darker in Chromium even
though its underlying RGB values were close to the video canvas values. The sRGB export from the
player matched on reload. Do not assume that re-tagging or an additional transfer conversion is
correct for every source. Check the actual review path, especially for HDR or wide-gamut input.

## Resolve a mismatch in the user's playback

If the saved still passes the canvas comparison and the user still sees a mismatch, use their actual
review surface or supplied screenshot as the appearance reference. A browser-canvas match verifies
that browser's decode path. Other players and display profiles can render the same samples with
different tone.

Identify the clip and the screenshot's shown frame before comparing color. Match moving details such
as bubbles, reflections, and outline positions. A player clock rounded to whole seconds cannot
identify an exact frame. Crop player controls and convert the screenshot's embedded profile to the
comparison color space. Compare aligned images of the same frame.

A screenshot frame can be a color reference for a different selected frame in the same clip. Keep
the selected frame and its native resolution. If a measured tone correction is needed, retain it as
a separate derivative, check the correction on independent image areas, and show it in the user's
review surface. Record any correction transferred between frames as an estimate. Resolve the visual
mismatch before requesting a paid upscale.
