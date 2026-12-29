# A thin river can cost an entire view

The mill wheel keeps turning when the camera leaves the water. It should enter the stream, turn with it and clear the wall. The reflection can disappear when there is nothing left to see. Test the mechanism and the image separately.

## The axle

The [Korean reference on water-powered mills](https://encykorea.aks.ac.kr/Article/E0019840) distinguishes how water reaches a wheel. The [Kawasaki example](https://www.city.kawasaki.jp/880/page/0000000296.html) raises a placement question about the bank and building. A [water tower in Mie](https://www.bunka.pref.mie.lg.jp/Miebunka/detail?cls=cult_col01&pkey=0000001408) informed the separate railway landmark. The model is an original design with its own dimensions.

In this right-handed world a bottom paddle is below the X axle. For water moving toward +Z, the angular velocity points toward −X. Check both the cross product and the displacement of a transformed point. The [wheel sweep](race.mjs) advances through 720 angles in 12 seconds for each of two mesh tiers. A blade met the stream mesh at every step. There were no triangle crossings with the mill or the ground in those samples. A point 27 mm from the axle, while below −17 mm, moved downstream at a minimum sampled 12.864 mm/s. A 7 mm mounting error does intersect the structure. Reversing time reverses the low tip. The first version snagged a support and wall detail.

The axle is prescribed. The stream has moving texture coordinates, perturbed normals and a local wake, with a fixed mesh for the intersection check. The experiment cannot establish torque, flow rate, hydraulic efficiency or continuous clearance.

## How little of the world can a reflection see?

[Reflect a camera](../../skills/realism-lab/references/mirror.md) about the mean water plane. Reverse its right axis and horizontal lens shift together. Clip the stream outline in homogeneous coordinates, calculate a padded screen rectangle and round outward to whole **capture texels**. Keep the target allocated. Change the viewport and scissor instead of reallocating it every frame. Apply the oblique clip after cropping. Distort the lookup at the surface. Protect the new border and the original screen edge separately.

[The rendering code](../../web/line/river.js) offers four treatments. Mode 0 uses a sky colour, 2 captures the full reflected view, 3 crops that view, and 1 also [culls small groups](../../web/line/strips.js). The full view already has ordinary frustum tests and a water-specific exclusion list. A crop alone can still submit a whole rail bed or grove. Split the longest meshes by the X coordinate of triangle centres and keep complete triangle bounds. Bound the scattered plants with enough room for wind. Keep a compact instance list and avoid rewriting identical prefixes. The grouping takes CPU work and extra storage.

**Image check.** The [eight cameras](angles.mjs) include an empty view, a very small sliver, two bridges and a low mill shot. At each of four times [render five images](projection.mjs), including the full view twice. Each main frame is 960 × 576 with four samples. The mirror has one sample at 59% on each axis, rounded up. The reference is the project's full planar pass with the same sky, filters and exclusions. This test isolates the crop and the culling. It cannot validate a rippled water surface against a path tracer.

| Totals for 32 poses | Mirror viewport pixels | Triangles submitted to mirror | Mirror draws |
| --- | ---: | ---: | ---: |
| Full | 6,168,960 | 47,064,397 | 786 |
| Cropped | 2,540,222 | 35,448,106 | 463 |
| Cropped and grouped | 2,540,222 | 18,331,105 | 428 |

Sum absolute channel differences in the **displayed RGB bytes**. The signal is full vs sky. The error is cropped and grouped vs full. A large difference here means a sum over the three channels above 6 in a pixel. These are bookkeeping units, with no threshold for human perception.

| Backend | Signal | Repeat full | Crop only error | Grouped error | Large pixels | Largest RGB sum |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [RTX 4060, ANGLE D3D11](projection-device.json) | 90,944,806 | 0 | 2,898 | 2,898 | 33 | 15 |
| [SwiftShader](projection-software.json) | 90,822,596 | 0 | 4,348 | 4,348 | 77 | 89 |

Both runs used headless Chromium. The error is small in aggregate. A few differences remain visible to a byte comparison near edges. The empty yard is a negative control. It submits zero mirror triangles in the cropped modes and has zero signal. For regression checks use an absolute floor of 0.001 byte per channel over a frame when the signal is small. The larger allowed error is 4.5% of that pose's signal. Neither limit estimates perceptual quality.

## Check the comparison against itself

Before a shader correction, one software bridge frame had a **4,162** difference between repeated full renders and only **1,728** between the full and cropped views. Hiding the instanced scenery in a [repeat test](repeat.mjs) removed the variation on the footbridge. Disabling water alone did not. The leaf shader discarded fragments before later screen derivatives and implicit texture lookups. The face-normal comparison also differentiated a value made from derivatives.

Compute gradients before the cut, avoid derivatives of derivatives, and rerun both backends. The [GLSL ES specification](https://registry.khronos.org/OpenGL/specs/es/3.2/GLSL_ES_Specification_3.20.html) explains the undefined cases in sections 3.9.2, 8.9 and 8.14.1. The [corrected shader](../../web/line/finish.frag.glsl) gave the repeat figures above. This does not mean all GPU draws repeat bit for bit.

## Time the pass

[Timer queries](cost.mjs) bracket the mirror submission. The test rotates all six orderings equally across 48 steps after six warm-ups, discards disjoint runs and waits for each batch. The main view is prepared once per step. Only the mirror is inside the interval. The capture settings are the same as the image check. Times are GPU elapsed milliseconds on this machine.

| View | Full median | Crop median | Grouped median | Grouped p90 |
| --- | ---: | ---: | ---: | ---: |
| Whole layout | 2.069 | 1.328 | 0.960 | 0.977 |
| Train bridge | 1.410 | 1.414 | 1.002 | 1.016 |
| Mill | 1.032 | 1.034 | 0.467 | 0.473 |
| Footbridge | 1.343 | 1.341 | 1.012 | 1.027 |
| Bend | 1.572 | 0.972 | 0.352 | 0.390 |

[All samples](cost-device.json) include coarse host-side submission intervals. The whole-layout median on the host rose from 0.1 to 0.2 ms. The timer resolution limits this comparison. At the train bridge the crop cut the capture area almost in half, kept **all** submitted triangles and hardly changed GPU time. Grouping made a measurable difference here. Recheck on tile-based devices and through the full game loop before budgeting a frame.

## Reproduce

From the repository root with the project dependencies and Chromium installed, run the following. Use `--local` on the study scripts for raw staging builds. Omit `--device` from image checks for Chromium software rendering. The device and timer runs here use Windows D3D11. Use `--quick` for a small smoke test. The two projection studies use the original analytic environment and no steam so other lighting experiments can run independently.

```sh
node tests/mirror.mjs
node studies/line/race.mjs
node studies/line/repeat.mjs --quick
node studies/line/projection.mjs
node studies/line/projection.mjs --device
node studies/line/cost.mjs --device
```
