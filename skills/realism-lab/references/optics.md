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
