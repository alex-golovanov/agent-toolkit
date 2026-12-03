# Make and use a visual reference card

A reference card is an image selected to carry a particular design decision into another shot. Start
with the detail a reviewer must still recognize after the camera, pose, or lighting changes. The
composition sketch controls the new shot's pose, placement, framing, and scale.

## Decide what the shot needs

- **Use words** when they settle the appearance. “Matte blue enamel” may be enough. An instruction
  to add a little gloss to a named project style can travel as text alongside its existing card.
- **Reuse an image** when it already shows the required feature clearly. Resolve a named card in the
  project's index, open the actual file, and check its version, costume or object state, and usage
  note. A single selected photograph, drawing, or finished frame can serve as the card.
- **Make or extend a card** when a required distinction is hard to describe or missing from the
  selected reference. A front portrait can settle a face while leaving the hair at the nape unknown.
  A rear shot needs evidence for the nape only if that detail matters to the brief.

## Build the card from the evidence

Choose the accepted source for each feature. Keep the originals and note which view, crop, drawing,
or written decision supports it. If two versions disagree, check which state the shot calls for.
Keep an unresolved difference or an unseen surface in the notes. When it will appear and matters,
find another source or settle its design within the authority given.

Choose views by the question they answer. Blender Studio's _Sprite Fright_ production log shows
Phil's turnaround alongside studies of his hair and a posed scene concept. A separate color study
isolates a single prop.
[Blender Studio production log](https://studio.blender.org/projects/sprite-fright/production-log/129/)

| What the card carries | What to put in the image                                                                                                                                                                          | What the next shot can change                                                                                                                                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Character identity    | A view that reads at the intended scale. Add a profile for a distinctive nose, a rear view for the haircut, or a face crop for eye shape. Show an asymmetric feature on its actual side.          | Gesture, expression, camera angle, and clothing when the brief changes it.                                                                                                                                                                                               |
| Object design         | A whole view for silhouette and part relationships. Add the underside, open state, or detail crop only when it reveals a joint, edge, or control the shot needs.                                  | Orientation, placement, and the position of moving parts within their design.                                                                                                                                                                                            |
| Material              | A surface sample large enough to see the grain, plus a curved or folded area if the finish depends on how it catches light. Identify the receiving surface and texture scale.                     | The reflection's position as the surface turns. Compare how sharp or broad it looks under comparable light. [Adobe's illustrated roughness guide](https://www.adobe.com/us/learn/substance-3d-designer/web/the-pbr-guide-part-2)                                         |
| Style                 | An accepted image or crop that shows a recognizable choice such as line weight at a silhouette, how shadows break into shapes, or how the palette handles distance. Name the choices to transfer. | Cast, props, setting, and composition. OpenAI illustrates this distinction by applying a game screen's pixel-art treatment to a motorcycle rider. [OpenAI style-transfer example](https://developers.openai.com/api/docs/guides/image-prompting#transfer-a-visual-style) |

Assemble a separate image from the chosen views. Leave space between silhouettes, keep comparable
views at the same scale, and distinguish an enlarged detail from a whole view. Preserve orientation
when cropping. Use a simple ground or a tighter crop where scenery competes with the subject. Keep
enough surroundings to read a material against its light or a style at scene scale. Put labels and
usage notes beside the attachment when lettering would obscure a feature.

If one view is missing, use the agreed drawing or generation method. Supply the selected source,
specify the angle that reveals the feature, and name the proportions, parts, and state to carry
over. Save the new view separately. An invented detail on the far side is a design proposal until
selected.

Inspect the finished card against its sources at the size it will be attached. Follow the same
feature through every view. In his rough turnaround, illustrator Cedric Hohnstadt spotted changes in
the hunch of the back and the shape of the legs between drawings. Resolve a discrepancy like that
before using the sheet to guide a render.
[Hohnstadt's discussion and drawings](https://cedricstudio.com/2007/09/schoolismcom-dr-jeckyll-rough-turnarounds/)

Save the selected image under a stable version. In the existing project record, link that version to
its sources, its role, the features it fixes, and any open details. Keep later revisions separately
and record which shots adopt them. For a card-only request, hand off the image with this usage note.

## Use the card in a fresh render

Attach the current shot's sketch and the selected visual evidence for each subject or surface. Open
the copies going into the request and identify each by its position or supported reference name.
State what to take from each and where it belongs, and show those attachments inline in the
[dispatch card](../../axgv/references/dispatch-and-result-cards.md) before the send. Carry written
modifiers into the prompt. If the selected route lacks room for essential inputs, resolve that
constraint before dispatch.

Runway's Gen-4 Image guide demonstrates a profile from a character reference, describes sketch
control over placement, and shows wardrobe variation across outputs. OpenAI's picture-book example
reuses one character image and repeats defining details while asking for a kneeling pose in a new
scene. Both illustrate reference use. Whether a multi-view sheet preserves a particular feature
better than a single image remains a question for the intended model and shot.
[Runway Gen-4 References](https://help.runwayml.com/hc/en-us/articles/40042718905875-Creating-with-Gen-4-Image-References)
·
[OpenAI character example](https://developers.openai.com/api/docs/guides/image-prompting#keep-a-character-consistent)

## Worked example — a portable radio seen from the other side

**Select the sources.** A sequence opens on a radio facing the camera. In the next shot a hand lifts
it, revealing the back. The accepted front photo shows an ivory case, a red tuning wheel on one end,
and a folding handle. A rear three-quarter photo of the same unit shows the wheel edge, the antenna
hinge at that same end, and a rear battery door with two screws. An older two-dial catalog photo
depicts a different revision. Leave it out. The underside is unknown and stays out of both shots.

**Make the attachment.** Crop the two accepted photos to include the whole case and handle pivots.
Place them side by side at the same body height. At attachment size, check that the wheel edge and
both screw heads are legible. If the screws disappear, add a detail crop from the rear photo. Save
the sheet as `radio-v1` and link both source photos. Its usage note assigns it the case design,
hardware, and finish. The shelf, handle angle, and studio lighting belong to the photos.

**Request a fresh frame.** For the front shot, use the first sketch and `radio-v1`. For the lifting
shot, replace the sketch and reuse the selected card. This example assumes the second shot's sketch
is image 1 and the card is image 2.

```text
Render one fresh frame. Image 1 sets the rear three-quarter view, raised handle, hand contact, radio size, and crop. Use image 2 for the radio's ivory case, red tuning wheel, and hardware. Keep the antenna hinge at the tuning-wheel end and the two screw heads on the rear battery door. Light the case from the window in the sketched room.
```

**Review the change.** Compare each frame to its own sketch for crop, case size, handle angle, and
contact. Then place both frames beside the card. The red wheel can move from screen right to screen
left as the camera comes around. The hinge must stay at the wheel end. The front grille can
disappear in the rear view. A hinge at the opposite end is identity drift even if the silhouette
matches. An unreadable screw count in a required close view is uncertain.

Record each required check as pass, fail, or uncertain in the existing shot record, with the visible
evidence. If the sketch stages the wrong view, correct the sketch. If the sketch and card agree but
the hinge changes ends, keep both and clarify the part relationship in the next authorized fresh
request. If the card itself hides the attachment point, return to its source and version the
corrected card. Compare any revised frame with its neighbors and keep the last selected design as
the reference until a change is accepted.
