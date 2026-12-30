# A clear center can hide the arrowhead

Move a level camera to the right shoulder and put the order on the left wall. Then mirror both positions, keeping the arrow pointed right. At 640 × 360, each view exposes **240 of 400 sign pixels**. Both center rays clear the doorway. The view with **more** visible stroke pixels loses the entire outer tip.

![Measured ID masks of two signs. The left destination exposes 32 stroke pixels including all nine outer tip pixels. The right exposes 37 stroke pixels and none of the eight outer tip pixels.](mirror.svg)

*These are enlarged masks, colored for inspection. Gray shows what the isolated sign would contribute behind the post. The two glyphs land at different positions on the pixel grid. Gold marks the visible part of the stroke at least 0.03 units right of the sign center, beyond the horizontal shaft.*

[The camera study](../camera.md) checked whether the sign's corners clear an ideal opening and fit in frame. Here we run [the Glasshouse scene](../../../web/glass/render.mjs) in WebGL 2, with its real cart, doorway, trees, signs and depth buffer. The [plan](plan.md) fixes 134 development cases and 52 held-out cases before scoring. The 186 views include deliberately repeated and extreme conditions. Lens angles refer to the 16:9 frame. The narrower camera keeps the vertical angle fixed.

## Which side of the stroke survives?

The pictures use a 48° horizontal lens, a shoulder offset of 0.35 and a near distance of 0.25. At −0.78 s, the eye is 3.38 units behind the doorway. For the right sign, a point `u` units right of center crosses the wall at

```text
X = (3.2 × (−0.35) + 3.38 × (1.52 + u)) / (3.2 + 3.38)
```

The post starts at `X = 0.62`. The center clears, but this view admits only `u < 0.01834…`. The mirrored camera admits `u > −0.01834…`. Because the **drawing** keeps its direction, the right end of the arrow lands on opposite sides of that cut.

The held-out pair changed the lens to 72°, the frame to 480 × 360, the offset to 0.55, the near distance to 0.10 and the time to −1.49 s. Each exposed 8 of 14 stroke pixels. The left destination kept both outer tip pixels. The right kept none of three. The same split occurred at half resolution.

**Practical check.** Tag the small cue that matters in the actual drawing. Mirror the shot while keeping the same order. Compare which tagged pixels survive at the decision time. A sign-area score ties the two original views. A stroke-area score favors the wrong one if the tip matters.

## When a closer wall disappears

At +2.30 s the wall sits 0.30 units in front of the eye. Place the camera and sign on the right at x = 0.55 and 1.52 respectively. Even the inner edge of the ideal sign meets the wall at x = 0.6254, inside the post. Keep the 640 × 360 camera and 48° lens fixed.

| Near distance | Sign pixels seen | Stroke pixels seen |
| ---: | ---: | ---: |
| 0.10 | 0 of 1,406 | 0 of 200 |
| 0.25 | 0 of 1,406 | 0 of 200 |
| 0.45 | 1,406 of 1,406 | 200 of 200 |

The longer near distance clips away the obstruction. At +2.10 s all three settings still hide the sign. The held-out left approach at +2.32 s reproduces the jump from 0 to all 528 panel pixels at 480 × 360. A camera test that rewards exposed pixels alone would reward seeing through the wall. Keep a separate camera clearance test.

Frame clipping has a different signature. At −0.65 s, with the camera at x = 0.55 and the sign on the left, cropping 640 × 360 to 480 × 360 drops 20 of 420 sign pixels. All 55 stroke pixels remain. At half resolution the crop takes **zero** of 100 sampled pixels, despite crossing the same ideal edge. Across this matrix 122 ideal whole-panel passes kept every sampled panel pixel. Another nine views also kept every sampled pixel. Four involve near clipping and five lie at post or frame edges.

## A clear repeat can still be tiny

The central copy sits above the route. Keep the camera centered at the start. A 72° lens at 320 × 180 projects a 0.021-unit stroke to **0.56 pixel**. Shift the sampling grid by fractions of a pixel, holding the drawing, pose and pixel pitch constant. Each row below covers 16 shifts with no loss to frame or depth.

| Grid | Nominal wide lens | Visible stroke pixels | Shifts with no outer tip sample |
| --- | ---: | ---: | ---: |
| 320 × 180 | 48° | 5–10 | 1 |
| 320 × 180 | 72° | 2–5 | 8 |
| 640 × 360 | 48° | 29–40 | 0 |
| 640 × 360 | 72° | 11–14 | 0 |
| 240 × 180 held | 72° | 1–5 | 7 |
| 480 × 360 held | 72° | 11–16 | 0 |

The whole arrow never vanished from the isolated sample grid. Its outer tip did. In the two held-out positions below, erasing the raised strokes changes one pixel or five. Switching the whole order, which also changes the background paint, changes 20 pixels in the one-pixel case. Keep shape and color evidence separate.

![Four six-by-six RGB change maps. Removing the raised arrow changes one pixel or five with a single sample, then nine or seven with four samples.](samples.svg)

*At 240 × 180, A shifts the view window by (⅞, ⅝) pixel and B by (⅜, ⅞). These are the first minimum and maximum in the held grid. Each cell is a rendered pixel. The number shows the maximum absolute channel difference when the arrow alone is removed.*

Forcing four samples on the same low-detail film increased the number of changed pixels in all 17 selected repeat comparisons. It also reversed the ranking of A and B. The change in A's strongest channel fell from 172 to 163. More affected pixels do not establish recognition. Test a larger mark, more render pixels or a different lens against framing and clearance before relying on a central copy.

## Reproduce the evidence

Run from the repository root.

```sh
python -B -S studies/threshold/ink/check.py
node studies/threshold/ink/measure.mjs
```

The first command needs only Python 3.10+ and the standard library. It independently projects the cases, decodes every mask and difference tile, verifies the crops and regenerates both drawings in memory. Add `--sources` to check the 16 project files and three installed Three.js modules in [the capture record](run.json). This optional check needs the repository’s `node_modules/three` directory and verifies exact source hashes after CRLF normalization.

The second uses the repository's Node tooling and a locally installed Playwright Chromium. It bundles the existing scene in memory and compares new WebGL readbacks with the archive. The capture used Chromium 145 with ANGLE SwiftShader requested, Three.js r180 and a 24-bit depth buffer for the ID pass. A different rasterizer or shader implementation can change edge samples. Use `--development --rows` for diagnostics. Both commands above are read-only. A deliberate `--record` replaces the archive and requires separate review of the evidence checks and drawings.

[Pass definitions, controls and data format](method.md) · [Masks](masks.tsv) · [RGB checks](color.tsv) · [Readback tiles](pixels.tsv)
