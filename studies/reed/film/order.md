# One frame, two different splashes

[See the water](https://dlcksghl159.github.io/realism-lab/reed/film.html#spray) · [First observation](order-plan.md) · [Visual study and sources](wake-plan.md) · [Portable guide](../../../skills/realism-lab/references/layers.md#when-transparent-layers-reorder)

We wanted to change the last few seconds of a film. As a precaution we also rendered 26 frames earlier in the cut. Twenty-four matched exactly. One differed by a single channel value in one pixel. The other was frame **651**. It had **5,291 changed pixels** with a peak difference of **142** on an 8-bit scale. The new ending had nothing to do with the splash.

## 1. Can we recreate it in one build?

Our [instanced spray](../../../web/reed/spray.mjs) moves every frame. A drop changes its transform and a crown changes its vertices. In the version of Three.js we used, the [render list](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLRenderLists.js) can sort transparent draws by projected depth. The [renderer](https://github.com/mrdoob/three.js/blob/r180/src/renderers/WebGLRenderer.js) can get that depth from a previously computed bounding sphere. Turning frustum culling off left this path active.

We [cleared the bounds](order-stage.mjs) and rendered a frame. Next we set the same bounds from another instant of the splash before drawing that frame again. We used seven instants from 193 to 516 ms after launch. Each row below covers 18 poses × 7 histories at 768 × 432, with one sample per pose. The field camera stays at a fixed viewpoint with one of two aim points. The moving camera follows the film. We captured actual draws on the main camera. A change in their order need not affect the final color. The surfaces might be miles apart in the picture.

| Treatment | Field order flips | Field peak | Film order flips | Film peak |
| --- | ---: | ---: | ---: | ---: |
| Hide the spray | 0 | 0 | 0 | 0 |
| Cached bounds | 39 | 160 | 47 | 175 |
| Compute bounds at each pose | 0 | 2 | 0 | 3 |
| Explicit priorities | 0 | 2 | 0 | 2 |
| First surface, original forms | 0 | 2 | 0 | 2 |
| First surface, revised forms | 0 | 2 | 0 | 2 |

[Bounds and priorities](order.csv) · [First surface](single.csv) · [Revised forms](fine.csv)

Then we repeated frame 651 at 1920 × 1080, 384 samples per frame. Starting from the bounds at 434 and 516 ms reversed the order. [The two images](close.csv) differed from the cold draw at **5,292 and 5,294 pixels**, peak 142. Fixed priorities kept the maximum to one code value. The [revised draw](close-fine.csv) also stayed within one. We still see small differences on repeat draws with identical order. The counts can vary across invocations.

## 2. Does a fixed order get the nearest surface right?

A sheet can pass through a cloud of drops. To check just this question we used [two labels](over-stage.mjs), one for drops and one for sheets. The opaque scene and water plane mask hidden fragments. The reference writes the nearest label with depth testing and depth writes. Then we force each of the two draw orders in turn. If they disagree at a sample, both kinds of water cover that sample. Compare each treatment with the reference. Check for missing pixels as well.

| Geometry | Overlapping samples | Drops behind, wrong | Drops in front, wrong | Current bounds, wrong | Depth first, wrong |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Original](over.csv) | 34,968 | 21,570 | 13,398 | 14,650 | 0 |
| [Revised](over-fine.csv) | 42,882 | 25,080 | 17,802 | 20,566 | 0 |

The totals sum 21 poses in each of four views, from the front, rear, side and above. Each view is 768 × 432 with one sample per pixel. All treatments agreed on occupied versus empty. The test cannot distinguish two drops, two sheets, refraction, color or coverage inside a multisampled pixel.

We chose to draw **one exterior interface**. After opaque color, a [depth-only draw](../../../web/reed/surface.mjs) uses the same geometry and instance matrices as the visible pass. Then we shade the first surviving surface. The reverse view in the pond uses a water tint because the current bank image is unavailable at reflection time. These are deliberate approximations. A second layer of spray behind a drop can vanish. For thin smoke or multiple panes of glass, a technique that accumulates contributions from several surfaces can be a better starting point.

## 3. Is the water more convincing?

[Look at the pairs](https://dlcksghl159.github.io/realism-lab/reed/film.html#spray) before reading this part. The pictures compare a group of art and rendering decisions. The tests above isolate draw order.

The first crown had evenly spaced triangular peaks and showed the back facets of drops. We kept the 723 main trajectories, rolled the [lip of the crown](../../../web/reed/rim.mjs) with a less regular profile, smoothed the drop geometry, added 920 smaller droplets and lit a fading patch of disturbed water. We gave another [321 beads](release.md) a brief ride on the bird. The reflection now includes the spray. The surface shape, breakup and life of each drop remain art direction. Read the [observations and reference links](wake-plan.md) for the limits of the comparison.

A [one-millisecond sweep](../../../tests/reed-wake.mjs) found the first active drops at 184 ms and the last at 770 ms after launch. Up to 1,183 instances were active together. The attachment gate opens while the anchors are underwater and closes after their radius falls below the visibility threshold. We checked normals and positions at the seam and revisited 13 instants backwards. The positions and instance transforms agreed exactly. Many more small drops are hidden or subpixel. The count is a workload, never a visible-pixel estimate.

## 4. How much does it cost?

[Measurements](load.csv) on a GeForce RTX 4060, Windows, Chromium 145 with ANGLE D3D11. We used the game camera settings, layered optics and 1280 × 720, without the HUD. Each variant got its own context and 14 warmups. For 24 times over eight repetitions we rotated the four draw positions with a balanced order. Each draw includes a blocking one-pixel readback. These are elapsed milliseconds on one machine. A live frame includes other work and may overlap CPU and GPU execution.

| Median / 95th in ms | Draws per variant | Original | Original + depth | Revised forms | Revised + depth |
| --- | ---: | ---: | ---: | ---: | ---: |
| Dry | 32 | 3.2 / 4.7 | 3.1 / 3.7 | 3.0 / 4.8 | 3.1 / 3.9 |
| Entry | 40 | 2.7 / 3.1 | 2.8 / 3.1 | 3.3 / 4.7 | 3.5 / 4.1 |
| Emergence | 64 | 3.3 / 3.9 | 3.3 / 3.9 | 4.3 / 5.3 | 4.4 / 6.0 |
| Tail | 56 | 2.9 / 4.1 | 2.9 / 3.4 | 3.2 / 3.9 | 3.2 / 4.1 |

Across the 160 wet pairs the median increase was 0.7 ms, with 2.0 ms at the 95th percentile. Adding only the depth pass to the revised forms cost a median of 0.1 ms in those pairs, near the browser timer's resolution. The camera uses a different aim point before and after 310 ms. Compare treatments at matching times. For a smaller device, time the emergence separately before deciding how many droplets to keep.

## Reproduce

Use `npm ci` and `npx playwright install chromium`. Run from the repository root. Omit `--d3d11` for software rendering. Use fresh CSV paths if you want to keep the first observations.

```sh
node tests/reed-wake.mjs
node studies/reed/film/order.mjs --d3d11 order.csv
node studies/reed/film/order.mjs --d3d11 --single single.csv
node studies/reed/film/order.mjs --d3d11 --fine fine.csv
node studies/reed/film/order.mjs --d3d11 --focus close.csv
node studies/reed/film/order.mjs --d3d11 --focus --fine close-fine.csv
node studies/reed/film/over.mjs --d3d11 over.csv
node studies/reed/film/over.mjs --d3d11 --fine over-fine.csv
node studies/reed/film/load.mjs --d3d11 load.csv
```
