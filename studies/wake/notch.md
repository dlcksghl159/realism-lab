# Which outline did we measure?

The camera can see the forked end of a pennant. In the first two experiments the silhouette mask drew the uncut mesh. The depth pass used to cast shadows did the same. The reflected color pass already cut the notch. We found this while checking the placement of the white cross in the film. It measures the last point on the **spine** of the ribbon, which can lie in the air between the two tips.

## Follow-up plan

Keep the original runs reproducible. Use one function of the texture coordinates to cut the notch in the color, reflected color, shadow and diagnostic passes. Repeat the six original pictures and all the follow-up clips with the corrected pin clock. Compare all 234 pairs to their old runs, also checking the 36 named full renders. Inspect both the lit image and the membership of the silhouette. Report whether the choice of a small renderer changes.

A still that looks the same does not show that the shadow was correct. In a separate check, use the same mesh, light projection and material test to measure the filled-in region at shadow resolution. Put a white receiver behind the flag only for this diagnostic. Clear it and draw the rest of the scene as usual in the color experiment. Also keep the old selection of passes available to audit the film. Check if the cut made a difference to the animated pixels where the camera actually points. Preserve any negative results.

Test the cut on an independent oblique view and on a deliberately edge-on strip where it can project to less than a pixel. Do not treat any single-sample ID pass as a perfect match for multisampling, transparency, optics or the final display. Separate the decision to fix the measurement from the decision to add detail to the shipped scene.

## Results

![A fork in a bright orange pennant. The dark teal camera mask and light projection have a triangle in orange between the tips. That triangle should have been empty.](tail.png)

From left to right the plate shows the final shaded view, the camera membership test and a separate white surface facing the light. The last two mark extra coverage in orange. The camera draws the entire object. The light test isolates the pennant. Both camera crops are enlarged four times and the light view twice. Counts apply to the whole underlying passes. [Source](plates.mjs)

In this `silk` pose the correction removed 100 object pixels in the camera test and 484 covered samples on the white surface. Only 21 pixels changed in the full-color render. The camera could see the cut correctly before the fix. The extra coverage affected the shadow pass and the instrument.

- Across [234 matched comparisons](notch.tsv), 195 masks lost object pixels. No mask gained any. Lamp membership never changed. Some openings showed water, tracked as `bandChanges`.
- Color changed in 65 comparisons, all on paths with a shadow map. Of the 36 named Full frames in the second sweep, 30 changed. These counts include repeated views at different settings. There were no color changes in Minimal or Lite. Their masks could still be wrong.
- The [separate light test](receiver.tsv) lost 389–496 samples per pose over the 36 views. In the oblique challenge the difference fell to 218. When almost edge-on to the light, the entire test strip missed the sample grid. It read zero both times. The camera still found 224 surplus samples.

The same [clipping rule](../../web/wake/uniforms.glsl) now serves the passes. The [renderer choice](render.md#what-to-restore) survived this correction. A shadow receiver placed to reveal a flaw cannot tell us how often the shadow will reach a visible object in a finished game.

## Try this on a doorway

Render a keyhole in a card. Ask a ray, an object ID, a shadow and a reflection which side of the card they can see. Put a bright receiver just behind it. Keep coverage and filtering separate. Rotate it into the light before accepting a zero. Some properties may intentionally differ. For instance a solid collision volume can be appropriate even where a painted hole admits light. Write down the intended disagreement first.
