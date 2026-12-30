# Read back the sign at its own pixel pitch

[Question and results](README.md) · [Plan](plan.md) · [Cases](cases.mjs) · [Capture](measure.mjs) · [WebGL passes](pass.mjs) · [Independent replay](check.py)

## What stayed fixed

Use the level `lens` camera in [lens.mjs](../../../web/glass/lens.mjs), with the cart moving straight and its button untouched. Each row supplies one destination and the turn order. A row with `side = 0` measures the central repeat while the right destination remains active. The command comparison switches both to the straight order. The scene, artwork and measuring code are identified in [run.json](run.json). The development run preceded the held-out rows. No rows were dropped.

The original lens value is the horizontal field of view at 16:9. A 4:3 camera retains the vertical angle. At fixed height the crop therefore removes whole columns on either side. The independent replay intersects an axis-aligned square with the ideal wall opening and camera frame and checks [the renderer's predictions](../../../web/glass/lens.mjs). The vertical rays all fit the ideal opening in these cases. The repeat grids shift the view window by `dx` and `dy` pixels. These shifts keep the target well inside the frame.

The harness checks esbuild’s input graph against the 12 project inputs to the renderer, the instrumentation pass and the three bundled Three.js modules. It also hashes the plan, case list and capture driver. An unlisted module or external import stops the run before drawing.

The harness launches an empty page and inserts a local bundle. A build transform exposes the camera, scene and existing pose setter inside [the renderer](../../../web/glass/render.mjs). The source stays untouched. The ID run keeps the low scene's meshes and the vertex position calculation. Temporary opaque, two-sided shaders draw obstacles black and tag the target with three nested channels. Each channel is either off or fully on.

| Bit | In the isolated pass | Identification |
| ---: | --- | --- |
| 1 | Entire sign | All surfaces of the selected mesh, including trim and edge faces |
| 2 | Bent arrow | Raised boxes tagged `MARK` with cream tint `0xfff0bb` |
| 4 | Outer arrowhead | Stroke fragments with local x ≥ 0.03 |

The [sign builder](../../../web/glass/house.mjs) merges four boxes for the arrow into one mesh with the plate. We check the index suffix and verify that the first two boxes, the upright and the horizontal shaft, stop short of 0.03. The tip band is a diagnostic part of one drawing. It does not define a universal recognition feature.

## Split the losses

1. Render the sign alone on a padded tile. The [camera view offset](https://threejs.org/docs/pages/PerspectiveCamera.html) gives a 96 × 96 window of the same projection, including columns outside the displayed frame. Its origin is the floored target center minus 48 in each dimension. Keep the fractional offset from the fixture.
2. Render the same isolated sign into the actual viewport. Record those cells again with the room, cart and active signs in the depth test. Check that no occupied sample touches the readback patch border.
3. Count offscreen samples on the padded grid. Count loss to depth using only the two native-grid passes. Their coordinates match exactly. Guard against projection roundoff by comparing the padded inside portion with native isolation, pixel by pixel. All 186 comparisons agreed on all channels. In each of the ten matched wide/narrow pairs the narrower visible mask also matched the corresponding central crop.

[The mask table](masks.tsv) uses `left` and `top` for the tile origin. `center` is the ideal center test, `clear` the whole square's wall test, `fits` its camera-frame and near test, and `full` their conjunction. For the sign, glyph and tip prefixes `s`, `g` and `t`, each row gives the following fields.

| Suffix | Count |
| --- | --- |
| `Out` | Isolated samples outside the frame |
| `Frame` | Native in-frame isolation |
| `Seen` | Native after depth testing |
| `Xor` | Disagreement between the two in-frame isolation masks |

Use `Out + Frame` for sampled support and `Frame − Seen` for additional loss to depth. A zero denominator means the grid missed the feature entirely. The ideal square has no thickness. The sampled sign has several surfaces. Do not equate a sampled boundary with the exact time a geometric corner clears.

## Test the actual shaded output

The [selection rule](cases.mjs) yields 37 ordinary comparisons and 17 additional four-sample comparisons. The latter use the same low-detail geometry, shaders and post-processing. Only [the film sample count](https://threejs.org/docs/pages/RenderTarget.html) changes. We verify the bound framebuffer's sample count. This intervention isolates sampling from the other changes in the full-quality setting.

For each case, render the real shaded turn order. Use [the geometry draw range](https://threejs.org/docs/pages/BufferGeometry.html) to omit only the measured arrow's raised triangles. Keep the shadow map fixed. Restore the indices and require a byte-identical repeat, then render the other complete order. The other order includes its own paint and shadow update.

For each pixel in the 96 × 96 patch, take the largest absolute difference among 8-bit R, G and B. [The color table](color.tsv) gives the peak and the number of cells at or above 1, 8 and 32. `pen` compares with the erased drawing. `order` compares with the other complete order. `samples = 0` is the ordinary single-sample render target. At 8, all 804 changed cells across the 37 ordinary comparisons matched the visible stroke masks exactly. The other cutoffs yielded 809 at 1 and 804 at 32. These are code-value comparisons with no perceptual calibration.

## Inspect a saved tile

[The small archive](pixels.tsv) stores each pass as Base64 of a zlib stream. Decode the bytes into consecutive 96 × 96 planes. Rows run downward from the top. The harness flips the lower-left origin of [WebGL pixel reads](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/readPixels).

- `id` has three planes in order, padded isolation, native isolation and native depth. Values 0, 1, 3 and 7 encode the bits above.
- `rgb0` and `rgb4` have two planes, the arrow removal difference and the full order difference. Areas outside the viewport contain zero.
- [figure.py](figure.py) enlarges measured cells for inspection. It reads the same bytes as the verifier.

External API references accessed 30 December 2026. The reported pixels are synthetic renders of the project's original scene. We measured no display pipeline, recognition time, device performance or user response.
