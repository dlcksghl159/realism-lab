# What reaches the order sign's pixels?

[The camera study](../camera.md) ends by asking for the actual drawing in the actual depth buffer. We have seen example Glasshouse renders and read the lens, material and sign definitions. This is a targeted follow-up. Freeze the following tests before rendering the masks. Use development cases for the harness while the scene is being finished. Keep the last three groups aside until the method and artwork are fixed. Record any change in method or exclusions after this point.

## Ways to disagree

1. Mirror the camera and destination. An exposed center can leave the asymmetric right end of the bent arrow behind a post on one approach. At −0.78 s with opposite shoulders of magnitude 0.35, the geometric center is exposed on both sides. Expect the right end to fare better on the left destination.
2. Vary the near plane while leaving center, pose and lens alone. At 2.30 s the wall is 0.30 units in front of the eye. Expect a near distance of 0.45 to clip away the obstacle on the right, even as the analytic wall rays remain blocked. At 2.10 s expect no such rescue.
3. Crop a 16:9 image to 4:3, retaining vertical angle and pixel height. The frame can trim the panel before cutting a raised stroke.
4. Try the central copy in a completely clear part of the opening. At the start the 72° setup projects a 0.021-unit stroke to about half a pixel at 320 × 180. Change only where the sample grid falls. A clear square could deliver an empty arrow mask. Check whether the shaded pixels also lose the mark, whether the two orders still differ, and whether four samples per pixel change the result.

## Fixed cases

Use [cases.mjs](cases.mjs) at heights 180 and 360 with widths 320 and 640 for wide, 240 and 480 for narrow. Times are in seconds from the load crossing. Choose the turn order with no button press, one destination at a time. For a centered repeat keep the right destination too. A shoulder opposite the sign has the other sign's x direction. The limit is the exact early contact boundary in [motion.mjs](../../../web/glass/motion.mjs), excluded as a legal input.

| Group | Camera and destination | Times or shifts | Rows |
| --- | --- | --- | ---: |
| Peek | 48°, wide, opposite ±0.35, near 0.25 | −1, −0.85, −0.82, −0.78, −0.70, limit, −0.54, −0.50 | 32 |
| Near | 48°, wide, +0.55, right, near 0.10, 0.25 and 0.45 | 2.10, 2.30, 2.40 | 18 |
| Frame | 48°, both frames, +0.55, left, near 0.25 | −1, −0.69, −0.65, limit, 0.95 | 20 |
| Repeat | 48° and 72°, wide, centered, near 0.25 | −2.50, every x/y combination of 0, ¼, ½, ¾ pixel | 64 |
| Held peek | 72°, narrow, opposite ±0.55, near 0.10 | −1.55, −1.49, −1.40, −1 | 16 |
| Held near | 72°, narrow, −0.55, left, near 0.10 and 0.45 | 2.32 | 4 |
| Held repeat | 72°, narrow, centered, near 0.25 | −2.50, every x/y combination of ⅛, ⅜, ⅝, ⅞ pixel | 32 |

## Scores and controls

Use the level camera in the real Three.js scene at low detail. With a single sample, count three nested sets of visible fragments. These are the target mesh, its cream raised strokes, and the part of those strokes at local x ≥ 0.03. This last band contains the outer arrowhead and lies beyond the horizontal shaft. Check tags against the actual mesh.

Render the target in isolation on a padded 96 × 96 tile centered on its projection, then in isolation in frame, then with full scene depth. Preserve native pixel spacing and phase. Count offscreen pixels from the tile. Use the two same-viewport masks to score additional loss to depth. Report any disagreement between the in-frame portion of the tile and the native isolation. Record zero-sample features explicitly. Avoid treating an empty reference as a perfect match. Include a cropped pair at matched pixel pitch, and keep geometry, lens and drawing constant within each grid test.

Verify the actual shaded low setting at both heights. Use the paired peek at −0.78 and −1.49, the near extremes at 2.30 and 2.32, and both frames at −0.65. For each repeat grid take the first phase plus the fewest and most surviving arrow pixels, breaking ties by increasing y, then x. Deduplicate selections. Compare original RGB with the same draw omitting only the raised strokes under the same shadow map. Also compare the two full orders to catch cues in the paint. Count pixels differing by at least 8 values in any 8-bit channel, plus sensitivity at 1 and 32. In repeat cases alone force four samples on the same low-detail film if supported. Leave other quality settings unchanged.

These constructed poses do not estimate player reaction, readability, accessibility, timing margins in a live frame loop or hardware speed. Exclude the HUD, display scaling, temporal reconstruction, alternative user content, and the pitched travel camera. Record source versions and use the held rows once, after the scene stabilizes.
