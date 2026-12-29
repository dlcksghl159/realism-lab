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
