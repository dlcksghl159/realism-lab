# Keep a lens consistent from framing to blur

Use this when rotating a phone changes the background, a scope softens the target or bright points jump at a screen edge. Inspect [camera motion](camera.md), [zoom controls](look.md) and [the exported crop](shutter.md) separately.

## Make one camera decision first

Name what stays fixed when the viewport changes. A side-scroller may keep a fixed height in world units. A perspective game can keep a fixed horizontal, vertical or short-axis angle. A cinematic cut can crop or letterbox an authored sensor. For a physical match, use the reference camera's active gate, lens, distortion and crop. A virtual gate that expands the long dimension has a different purpose.

- Calculate the field on the chosen axis. In a symmetric rectilinear projection, `FOV = 2 atan(gate / (2 focal))`. Use the field and gate from the **same axis** to recover a focal length. Apply any zoom multiplier exactly once.
- Use axial depth along the camera forward direction. Convert hardware depth with the actual projection or inverse projection, including reversed depth and clip range. A sample's distance from the camera position can overestimate its axial depth near the edge.
- Hold exposure fixed to isolate defocus. The geometric radius below assumes an ideal thin lens focused beyond its focal length. For most games the pinhole framing stays fixed while focus changes. If the design needs focus breathing, test that framing separately.
- Decide whose silhouette stays clear. Compare a sharp reference with near-only blur, far-only blur and both. Try a fine fence over the eye, a bright point just outside the frame and a foreground object crossing the edge. Test an unexpected turn, a cut and an occluded focus target.

## Estimate in output pixels

Use [optics.mjs](../scripts/optics.mjs) with one unit for every length. The examples use millimeters. `gate` returns the dimensions of an active gate for square pixels. The default keeps its shorter dimension fixed. Pass `'vertical'` or `'horizontal'` as the fourth argument to lock that axis. `angle` and `focalLength` use degrees. `radius` gives a signed radius with the far side positive. Some renderers expect a diameter, a short-side fraction or the opposite sign.

```js
import { gate, angle, focalLength, radius, padded } from './scripts/optics.mjs'

const wide = gate(1280, 720)
const tall = gate(720, 1280)
const vertical = angle(tall.y, 235)
console.assert(Math.abs(focalLength(tall.y, vertical) - 235) < 1e-8)
console.assert(Math.abs(focalLength(24, vertical) - 132.1875) < 1e-8)
for (const g of [wide, tall]) {
  const focus = 1840
  console.assert(radius(235, 6.3, focus, focus, g.pixelsPerUnit) === 0)
  console.assert(radius(235, 6.3, focus, 1120, g.pixelsPerUnit) < 0)
  const far = radius(235, 6.3, focus, 4500, g.pixelsPerUnit)
  console.assert(Math.abs(far - 48.4262) < .001)
}
const pass = padded(844, 390, .5, 40, 4)
console.assert(pass.width % 32 === 0 && pass.height % 32 === 0)
console.assert(Math.abs(pass.width * pass.x - 422) < .001)
```

A 48-pixel radius at full resolution becomes a 24-pixel radius in a half-resolution pass. Clamp in one declared space. If you limit maximum blur or keep the player sharper than the lens predicts, expose those as art settings. Use [GPUOpen's treatment](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/depth-of-field/) and [GPU Gems on practical foreground blur](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-28-practical-post-process-depth-field) to check depth conventions, near and far handling, and undersampled highlights.

## Line up the passes

Put a small bright mark on a feature. Change only the viewport or render scale. With matching framing, compare the mark's projected center, its footprint and a crop around nearby detail. Disable film grain, vignette, temporal jitter and exposure adaptation one at a time. Inspect the final grade separately.

An intermediate target can straddle its center on one axis and hit a texel center on the other. A quarter-turn of the display then changes sampling. A filter may also need pixels beyond the current crop. `padded(width, height, scale, border, level)` reserves a border in final pixels and rounds both target dimensions up to multiples of `2^(level+1)`. This puts the center between texels through that mip level. For a centered view, follow the same transform through each stage.

1. Allocate the returned width and height. Multiply the horizontal and vertical clip coordinates by the returned `x` and `y`. Update the inverse, frustum, screen-space effects and any history using the new projection. A wider pass needs the additional scene information.
2. Read it at `0.5 + (uv - 0.5) * vec2(x, y)`. Transform kernel offsets too. When a second pass samples this one, invert its own crop first. A distorted or asymmetric projection may need an explicit transform for the two rectangles.
3. Test an odd target, a common phone viewport, a square crop and a resize during a move. Compare center alignment by itself, a border by itself and the combined result. Report memory and synchronized draw time. Pick a smaller border or a lower maximum radius if needed.

Check all the materials that read a cropped image. A glass prop, transparent droplet or heat haze can still sample the wrong part of the bank after the camera and blur are fixed. For offsets driven by a normal, transform it into the intended basis before applying the displacement. Rotate the camera about its view axis. Encode the computed UV and the expected offset in separate test draws. Convert both back to full-size pixels and compare at the same sample.

In [Reedlight](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/lens.md), a first change helped one size and made four additional cases worse. A centered projection with a border improved all 32 follow-up pairs on the tested scene. It cost about 42% more base pixels in four auxiliary targets at 1080p. A low orientation difference alone can reward excessive blur. Verify the eye, the play space and the action in motion.

## Inspect an edge through the aperture

A foreground blade can hide water and a wing behind it. A single depth sample cannot describe all those surfaces. For an offline comparison, draw the real geometry from several points over a disk. Lock orientation. Shift the projection with each camera position so every point on the focus plane stays on the same pixel. A camera that turns toward one fixed point keeps only that point fixed.

Choose what to preserve. This model uses the same units for all distances.

- **Fixed framing** keeps the game's perspective distance `f`. To match the blur radius above, sample a virtual pupil with radius `f / (2 N) × s / (s − f)` at focus distance `s`. The extra factor is an artistic adjustment.
- **Thin lens** uses the nominal radius `f / (2 N)` and a projection distance of `f × s / (s − f)`. Refocusing changes the angle. Real lenses may move internal groups and breathe differently. Calibrate to footage when available.

```js
import { gate, pupil, disk, offAxis, angle } from './scripts/optics.mjs'

const g = gate(1280, 720)
const focus = 1828.49
const fixed = pupil(235, 6.3, focus)
const optical = pupil(235, 6.3, focus, 'thin')
console.assert(Math.abs(angle(g.y, optical.projection) - 5.0961) < 0.001)
console.assert(Math.abs(fixed.projection * fixed.sampleRadius -
                        optical.projection * optical.sampleRadius) < 1e-8)

const [u, v] = disk(9, 64)
const x = u * fixed.sampleRadius, y = v * fixed.sampleRadius
const a = 2 * fixed.projection / g.x, b = 2 * fixed.projection / g.y
const base = [a,0,0,0, 0,b,0,0, 0,0,-1.01,-1, 0,0,-20,0]
const moved = offAxis(base, focus, x, y)
const clippedX = (17 - x) * moved[0] - focus * moved[8]
console.assert(Math.abs(clippedX - 17 * a) < 1e-8)
```

1. Start at the original pose and projection for every draw. Translate by `x` along camera right and `y` along camera up. The helper assumes column-major matrices multiplying column vectors, a camera facing local −Z and screen +Y up. It returns a new projection. Update inverses, clipping and reflection projections. If your engine uses a different basis, derive the shift from the stationary focus-plane constraint.
2. Average the samples in a linear signal. Hold the shutter time, exposure and pose fixed. Disable artificial glow and grain first. Then check a separately sampled exposure interval if motion blur is required. An aperture and a shutter describe different effects.
3. Inspect a foreground edge against a bright background, both sides of the focus plane and a reflection. Try a second disk rotation to see how much structure comes from the pattern. Compare with a higher count. A spiral can leave repeated lines when too few samples cover a large disk. A still can tolerate a cost that would be unacceptable in play.

## Turn the comparison into a game setting

- **A dark fringe around a fence or hair.** Resolve the layer over transparent black. Look at a partially covered pixel. In a linear premultiplied buffer, average the color and alpha separately and add the background scaled by one minus the averaged alpha. If the source stores an encoded color already weighted by coverage, recover its color at nonzero alpha, decode it and weight it once. For an approximate square transfer, encoded 0.4 stored at half coverage contributes 0.32 units of light. The transfer and premultiplication order matter. Check both a bright and a dark background.
- **A glow around an otherwise sharp prop.** Inspect the depth and color masks at the same sample. A depth prepass, water cover or invisible blocker can write depth without color. Tag relevant surfaces and look for a covered neighbor before extending the blur. Check thin cutouts and partial coverage. A convenient threshold can remove wisps.
- **Everything in front becomes one smear.** Measure the depths of what actually covers the subject. Try two groups of vegetation and compare against a moving view through the aperture. For a fixed camera pivot, grouping each plant at rest can avoid a switch during a gust. Moving cameras need another solution, such as blending between depths. Count extra gathers, draws, intermediate storage and the cost of repeating any selection pass.
- **Only the reflection looks sharp.** Test the reflected object at a different virtual distance from the surface itself. Oblique clipping can invalidate a depth formula based on near and far alone. Under a perspective projection with clip `w = −z`, the last row of its inverse dotted with `(ndcX, ndcY, ndcZ, 1)` gives reciprocal axial distance. Use the true device-depth mapping and displaced sample location. Check the far clear value separately. Account for the blur already applied to the surface.
- **The photograph and score disagree.** Share the same pixel center, frame, sample coordinates and coverage function. Render the decision term to one channel in each pass and count disagreements at the same pixels. Then compare the final decision, including blocked targets, both sides of the threshold and points near the frame. See [visible targets](visible.md).

The [Reedlight comparison](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/layers.md) includes an unsuccessful edge treatment, a wide view that got locally worse, and timings at two resolutions. Test the movement in your game before carrying over any of the distances.

## A flying edge looks sharp inside a soft background

Use a high-contrast moving subject, a blurred foreground and a camera move. Save the center pose. Then gather the same disk throughout the shutter interval. Check whether radius grows with time. If the lens points form an outward spiral, assigning the times in that order can put the early wing near the center of the lens and the late wing at the edge. The resulting trail can look like a camera or skinning bug.

For an offline check, [aperture.mjs](../scripts/aperture.mjs) assigns lens, time and subpixel positions. Save the schedule between frames. The helper sorts several length-`n` arrays. Start small. This example uses 24 poses and 192 total camera views. A game camera may have room for only one.

```js
import { schedule } from './scripts/aperture.mjs'
const groups = schedule(192, 24)
const shutter = 135 / 360
const fps = 60, frame = 81
const source = t => 3 + t / 4
const time = group => source((frame + 0.5 + group.fraction * shutter) / fps)
console.assert(groups.every(g => g.points.length === 8))
console.assert(time(groups[0]) < time(groups.at(-1)))
console.assert(time(groups.at(-1)) - time(groups[0]) < 0.001563)
```

1. Interpret time in the clip's own clock. At each pose update the camera, the rig, the world, focus, reflections and particles. A speed ramp changes the exposure in source seconds even when the shutter angle stays fixed. Cache or checkpoint stateful simulation. Sample pre-roll before the opening pose. Keep trigger delivery out of this loop.
2. For each point multiply `x,y` by the pupil's sample radius. For `offAxis` use `2*jx/width` and `-2*jy/height` as the last two arguments for a top-down image. Start from the unchanged center transform for each point. Keep alpha, occlusion tests and motion in the same time sample. Resolve and apply tone mapping once. Clear the accumulator on every output frame.
3. Try `{ order: 'ordered' }` as a failure case. Hold the total count fixed while varying poses per frame. Compare the fastest patch and the full view against a denser schedule. Change `turn` in revolutions to check dependence on the pattern. A small radius-time correlation alone cannot demonstrate convergence.
4. Compare at the actual output cadence, both sides of cuts, the loop and the in-game view. Check a moving silhouette at a short and a longer exposure. Use the [retiming guide](markers.md#match-a-replay-to-a-new-camera-edit) to schedule one sound per admitted occurrence. See [the flight study](https://github.com/dlcksghl159/realism-lab/tree/main/studies/reed/film) for a case where 96 poses bought little over six at the same total count.
