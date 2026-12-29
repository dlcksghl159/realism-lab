# What disappears behind a blurred edge?

The [live lens](lens.md) estimates defocus using three layers, a depth sample and limits on the blur radius. It cannot recover all the color behind a foreground silhouette. Build a second way to take the same photograph. Sample positions across a circular entrance pupil. Shift the camera and its projection together to keep points at the focus distance still. Render the real geometry from each view. Average in a linearized signal before grading. An offline render can spend more than one draw per image.

## Two different promises

- Match the game’s fixed perspective and its advertised blur radius. Compute the effective pupil necessary to achieve both. Distinguish it from physically translating the image plane for a specified focal length and f-number.
- Also test an ideal thin lens with a changing projected size as focus changes. Verify the signed near and far displacements against the image-distance relation by projecting points with a second implementation. Cover portrait, landscape, rotations and an off-center focus mark. Check that a planar mirror remains registered. Include a deliberately wrong camera shift without an offset projection.

## Test images

Choose a clear perched view, a view through reeds, an open wing and a dive with a reflection or spray. Use a fixed point of focus per shot. Vary aperture at fixed exposure. Inspect the beak, nearby branches, fine gaps, defocused blades and the reflections seen through drops. Check padding on every screen texture before comparing. For an isolated defocus comparison, disable added point sprites, sharpening, film grain and artificial brightening. Hold resolution, layer scales and temporal sampling fixed. Record where either method still cheats.

Use a higher-sample reference and at least two smaller budgets. Estimate how much the reference itself changes under a second pattern. Measure image differences, local high-error regions and renderer cost. Include a very short aperture or pinhole control. A higher sample count does not remove limitations shared by all the renders. Separate sample count, optical treatment and the resolution budget of the shipped game.

## Useful output

Provide a matched visual comparison, replayable tests and a portable projection recipe. Choose a practical route for the playable camera and one for a short film. A movie frame can integrate a finite shutter interval. A scored still must keep its contract with the presented pose.

## Fixed shots and numeric checks

The first visual pass through the entrance pupil used a 900 × 600 view. It showed repeating lines on the bank with 24 samples and much smoother defocus with 256. A camera scout through the marsh found a diagonal blade crossing a perched bird. Before collecting the error table, use these fixed views.

- Perch at 0.100 s with the original 235 mm view. Reeds at 0.452 s near (640, 21, 1810) looking at the same mark with 169 mm.
- Landing at 9.741 s with 285 mm. Spray at 7.947 s with 172 mm.
- 960 × 600, 4 samples for MSAA on the subject, full resolution for all layers, f/3.5, f/6.3 and f/16. Use the left eye's axial distance throughout each capture. Disable grain, color grade, dew sprites and extra brightening. Compare a depth lookup at full resolution and accumulations of 24, 64 and 256 samples against 1,024 positions, then rotate the latter pattern by 0.173 turns. Include the ordinary reduced helper resolutions as a separate row. Check each view in a pinhole limit. Count absolute channel error, the 95th percentile of maximum-channel pixel error, large differences, and the worst local tile. Inspect results at play size. Compare costs in a separate warm run.

The [spray check](lens.md#where-does-the-spray-read-the-background) changed one texture address before this run. The shader now scales the visible screen region and the camera-relative offset together.
