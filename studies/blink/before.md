# Can the fringe show an eye without giving away a blink?

An adult night courier turns toward a lamp, blinks and raises a gloved hand to a loose lock of hair. The artist wants a trace of the eye through that lock. **Move the pupil behind the shut lid. Does the drawing change?**

A [reply to a Japanese artist](https://creatorsforum.live2d.com/t/topic/1545) suggests using two copies of the hair. When does that suffice at dialogue size? When should we pay for an [isolated group](https://docs.live2d.com/cubism-editor-manual/offscreen-drawing/)? [Search and prior access](search.md) records how we got here.

## One performance

Make original art in two forms. Paint a layered 2D portrait. Build a second from a turning 3D head with curved eye and hair surfaces, orthographic projection and depth tests. Keep the amber lamp, deep blue coat, asymmetrical fringe and expressive linework in both. Compare treatments within each version. Use no extracted art.

Draw 13 poses numbered 0–12 at 12 per second. Turn from 0° to 36° in 3° steps. Hold the eye open except on 3–7, with openings of ½, 0, 0, ½ and ¾. Pass the glove across the eye on 9–11. Render a pair of each pose. Move the pupil and glint of the eye under the lock left and right. Keep the other eye, light, lids, lashes, hair and hand fixed within each pair. Use 96 and 288 px square portraits. Reserve the opposite turn with the parting on the same anatomical side until the art and code are fixed.

## Which surface may show through?

At a fine sample, finish the eye first. Clip the globe to the opening and place opaque lashes over it. Skin, lids, other solid geometry and glove block what lies behind them. Only the designated lock may transmit the **finished eye** where it crosses in front. Allow 40% eye color head on, falling linearly to 20% at 36°. Keep that hair opaque everywhere else. This is an artistic exception. We chose the angles and strengths.

* **Unchanged** uses ordinary occlusion at each fine sample, with the hair fully opaque.
* **Duplicate** draws the hair, then the completed eye and an aligned copy of the hair at the remaining opacity. Clip the upper copy to the overlap to protect the outer silhouette. Respect all solid blockers in both passes.
* **Group** isolates the completed eye. Attenuate its premultiplied color and coverage together under the lock, then place the result over the base with its hair. Use the same blockers.
* **Alarm check only** deliberately draws the pupil over closed lashes. The test has to detect it. Exclude this version from the choice.

Use linear light. On an 8 × 8 sample grid per output pixel, compute a separate reference by selecting the visible material at each sample and directly mixing the two permitted colors there. Average last. This reference shares the artwork and geometry. It bypasses both compositors.

For each candidate, average each pass’s premultiplied color and coverage into cells first, then blend passes. Try one cell per pixel and 2 × 2 cells per pixel with the same fine samples. Average to output size. Also blend before any averaging to check the draw order alone. Encode final pictures in 8-bit sRGB.

## Decide before seeing the pictures

Require identical closed-eye pictures for the two aims and zero gaze changes on pixels fully covered by opaque lashes or glove. Require a gaze change somewhere in the open eye on pose 0. Keep a repeat and a view with the lock moved clear.

At pixels where the lock covers any finished eye sample, sum the largest absolute RGB channel error per pixel against the reference. Divide by the same sum for unchanged hair. Pool both aims and all poses within each size, turn and art form. An empty denominator leaves the choice open. Allow **10%** of the unchanged error in every set. Show 5% and 20% too. Find the frame with the greatest summed error and locate the largest individual miss. Check that frame with a 16 × 16 reference. These are art budgets. Human judgments remain open.

Prefer native resolution, then 2×. At equal resolution keep Duplicate if both pass. If neither holds, keep the opaque lock and show the failing pose. Record extra passes, working area and any mask required. Stream eye crops, keep small numeric tables and one original comparison. Supply a standard-library Python check. This measures a compositing decision on our drawings. Engine speed and the preferred look need separate review.
