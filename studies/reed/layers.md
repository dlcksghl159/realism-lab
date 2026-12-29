# Which side of the feather is out of focus?

[Play Reedlight](https://dlcksghl159.github.io/realism-lab/reed/) · [Move the aperture](https://dlcksghl159.github.io/realism-lab/reed/bench.html#lens) · [Initial plan](layers-plan.md) · [Second set](ranges-plan.md) · [Portable checks](../../skills/realism-lab/references/optics.md)

![Each row shows the previous game lens, the revised one and a reference from 1,024 views through the aperture. Inspect the landing wing and branch, the foreground reeds at takeoff and the bank reflected beside the dive.](planes.webp)

**Left to right** · earlier game, revised game, [1,024 samples](pupil.md). Each row holds the camera and focus still. Look at the branch below the landing, the leaves over the spray, then the rippled reflection at entry. All use f/6.3. We disabled color grading, grain, extra highlight gain and bright point sprites here.

The foreground was hiding too much. A clump in front of the dive turned into an undifferentiated dark patch. A branch, by contrast, was crisper than the sampled image. A different fix was needed at each distance.

## A quick way to test a cheap lens

1. Choose a difficult outline and an unobstructed subject. Make an expensive comparison by [moving a camera across a disk](exposure.mjs). Keep a point on the focus plane stationary. Save a second orientation of the pattern to estimate noise in the comparison.
2. Start with the [original post effect](lens.md). At the usual game resolution, keep the smaller auxiliary passes. Compare errors in the whole image and in the worst 24 × 24 block. A hot pixel or one piece of a HUD should not decide the result.
3. Change one operation at a time, then combine promising changes. Try other camera positions before settling on a solution. Repeat with motion, the selection draw and the final game build. Keep a cheap fallback during this work.

## Two depths in front of the subject

In the spray view, a quick check of visible foreground samples at the reduced resolution put the median depth around 1,540 mm. In another view through the leaves, it was near 1,160 mm. Moving the original 1,120 mm assumption to 1,530 mm helped the former and hurt the latter.

We [tried two and three intervals](ranges.mjs), measured by distance from the camera. The two-layer estimate uses 1,120 and 1,570 mm, split at 1,360 mm. A third interval gave a small improvement. It needed another draw, target and gather. The game keeps two. Those distances fit this particular patch of water and fixed hide.

A fragment crossing a boundary during a gust would change layers. Instead, the game [assigns each whole blade or rush once](../../web/reed/intervals.mjs) using the mean position of its vertices at rest. It shares the vertex data and splits the triangle list. Turning the camera cannot switch a blade. A moving camera, a long bent object or two crossing blades would need a new check. Sorting all of one group in front of another can give the wrong order.

## A covered edge is part color and part background

The [live filter](../../web/reed/aperture.glsl) spreads both energy and coverage. A resolved texel with coverage `a` over black already contains weighted color `C`. Under our approximate square transfer, a single color contributes `a (C/a)² = C²/a`. Squaring the weighted value again without compensation darkens the edge. Avoid dividing by zero, accumulate color and alpha separately, and add the background's energy in the remaining area. This approximation cannot recover the different colors that have already been averaged together in one texel. A linear, premultiplied source would skip the conversion.

![Three close views. In the top row a depth-only surface creates a pale fringe under the chin. In the second row a single depth erases feather detail reflected in the water. In the last row the live image still has more mottling on the wide view than the reference.](outline.webp)

Here the middle and right columns are the revised game and the reference. Each row starts with a different failure.

- **Chin.** A colorless plane writes depth to hide parts of the bird underwater. An early prototype used that depth when it looked for the nearest visible feather. It extended a pale halo outside the throat. We now require color coverage above 0.69 in the depth search. The soft edge can still contain a mix of surfaces. The game limits the subject blur radius to 2.1% of the short dimension.
- **Reflection.** Using 4,300 mm everywhere on the mirror map lowered the mean error slightly on the first set. It also erased the bill in the reflection. The game gets a depth at the displaced mirror coordinate. With perspective clip `w = −z`, the final row of the inverse reflected view-projection matrix dotted with `(ndcX, ndcY, ndcZ, 1)` recovers reciprocal axial distance, including the oblique clip. [The water shader](../../web/reed/water.frag.glsl) prefilters the reflection by a fraction of the projected blur in excess of the surface blur. We chose 0.9 in the pilot. This treats a correlated pair of blurs as separable and loses detail at some ripples.
- **Wide shot.** The original lens already missed fine ripples. The new lens improved the frame average from 4.80 to 4.52 but the worst block rose from 17.35 to 17.80. The reflection and bank still use reduced resolutions. Moving to a different device may change the balance.

## What changed

Each comparison uses 960 × 600 for the picture. Game buffers use the normal reduced scales. The reference has full auxiliary targets and 1,024 aperture samples. We average absolute error across 8-bit RGB channels within each image, then across the listed images. The local column takes the largest block error seen anywhere in that set. A lower number means closer to this particular sampled rendering. These are related images of a single scene. We did no preference test.

| Version | Original 12 mean | Largest block | Six more mean | Largest block |
| --- | ---: | ---: | ---: | ---: |
| Single foreground depth | 4.403 | 27.70 | 4.394 | 39.82 |
| Two intervals and coverage | 3.628 | 23.96 | 4.021 | 39.82 |
| Subject edge alone | 4.030 | 27.70 | 4.210 | 39.82 |
| Both changes | 3.242 | 23.96 | 3.837 | 39.82 |
| Both plus a third interval | 3.206 | 23.96 | 3.817 | 39.82 |
| Both plus reflection depth | 3.145 | 25.46 | 3.364 | 18.67 |
| Final game with intact stems | 3.145 | 25.46 | 3.365 | 18.67 |

[All exploratory settings](ranges.csv) · [First six additional frames](flight.csv) · [Later fixed-depth comparison](fixed.csv) · [Final match](live.csv)

The first 12 images helped us choose settings. We locked the next six poses before comparing them at f/6.3. The choice of reflection filter and whole-stem assignment happened after we saw those results. The last row is a repeat on those same shots. Return barely changed. The largest gains came during the dive. Filters based only on the mean over the original 12 would have favored fixed reflection depth over sampled depth.

## Pan, score and cost

A [48-frame sweep](pan.csv) at 768 × 432 follows the bird out of the water. At each frame we compared the change from the previous picture against the corresponding change in a 256-view reference. Mean absolute error of these signed frame differences fell from 9.36 to 4.86 across 47 transitions. This includes errors in moving edges, contrast and sample noise. It cannot rule out a visible jump under a different pan.

We also compared the alpha feeding the live composite with the green channel of the single-sample selection draw at 668,921 labeled bird pixels. In the [first pass](screen-uv.csv), 666 differed by one code value. One shader interpolated the UV across a plane. The other used fragment coordinates directly. After sharing the same function and origin, all compared bytes matched. 419,112 of the samples had some reed coverage. This checks only the foreground term. The ID draw still uses a hard cutout and has no MSAA.

| Resolution | Previous median / p95 | Revised median / p95 | Extra target bytes |
| --- | --- | --- | ---: |
| [960 × 600](small.csv) | 2.7 / 3.5 ms | 2.9 / 3.9 ms | 1,463,068 |
| [1920 × 1080](hd.csv) | 4.1 / 5.3 ms | 4.5 / 5.9 ms | 5,733,412 |

One Windows machine, RTX 4060, Chromium 145, ANGLE D3D11. We alternated order over ten cameras for four warmup rounds and 18 measured rounds per resolution. Timings include submitting the scene, waiting on a one-pixel read and returning to JavaScript. The draw used the regular color grade, grain and highlights. At 1080p, 151 of 180 matched pairs took longer. Median paired increase was 0.5 ms. These are synchronized draw times, excluding the DOM and photograph encoder. Memory counts one additional RGBA8 target with mips, four bytes of depth per base pixel there, and the new reflection mips. It assumes the existing reflection depth storage can be replaced. Driver padding, vertex data, transient allocations and extra copies may change the total.

## Other checks

- [Reflection clipping](finish.csv) still removes the submerged markers while the ones above water remain visible. [Orientation](rotate.csv) compared 16 matched pairs per condition. The short-side method kept the center crop's mean error at or below 0.116.
- At 10° in the [feather test](light.md), the close view with the revised lens went from [1,627](hard-edge.csv) to [60](soft-edge.csv) wing pixels at 254 or higher in any channel. This uses the same count of 80,874 labeled wing samples. The earlier lens has its own results.
- The [shutter protocol](shutter.md) repeated with the final lens on [Chromium](shutter-chromium.csv), [Firefox](shutter-firefox.csv) and [WebKit](shutter-webkit.csv). Each engine saved 108 images with zero differing pixels against its own expected draw.

## Reproduce

From the repository root after the [browser setup](cadence.md#reproduce), add `--d3d11` on Windows for the backend above. The scripts write new files. Add `--pictures=out` to the image sweeps for PNGs at f/6.3. Frequent full-resolution passes are expensive on a software renderer.

```sh
node studies/reed/layers-report.mjs variants.csv
node studies/reed/layers-report.mjs --fresh six.csv
node studies/reed/layers-report.mjs --fixed repeat.csv
node studies/reed/layers-report.mjs --live game.csv
node studies/reed/layers-report.mjs --pan movement.csv
node studies/reed/layers-report.mjs --cost timing.csv
node studies/reed/layers-report.mjs --cost --hd timing-hd.csv
node studies/reed/light.mjs --layered --hard direct.csv
node studies/reed/light.mjs --layered rolloff.csv
node studies/reed/mirror.mjs --layered clip.csv
node studies/reed/optics.mjs --layered --pad orientation.csv
```
