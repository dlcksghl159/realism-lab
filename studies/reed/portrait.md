# A reflection the size of a pixel

[Play](https://dlcksghl159.github.io/realism-lab/reed/) · [Art references and plan](portrait-plan.md) · [Sampling plan](glint-plan.md) · [Reuse the test](../../skills/realism-lab/references/temporal.md#a-small-reflection-blinks-at-play-size)

![Earlier on the left and revised on the right. Close cameras reveal the connection of beak to cheek, a darker border at the eye and irregular light in the reflection. At the bottom the same changes occupy only a few pixels.](face.webp)

We wanted to cut from a wide shot of the bird into a close view. The old face showed a polished brown rim, a white dot in the eye, evenly distributed pale patches on the crown and an abrupt seam at the base of the bill. The first two rows use 256 views across the lens at f/12. The bottom uses a fast post effect at 235 mm and f/6.3. Each pair keeps the pose and lighting still. The images use single-sample geometry per view to isolate the changes.

## Keep the same actor

- **Markings.** Follow the feather direction in [this rear three-quarter view](https://boldings.dk/fugle/art.asp?navn=Isfugl) and compare the [side of the head](https://www.wwt.org.uk/discover-wetlands/blog/the-king-of-fishers). In our [groom](../../web/reed/portrait.mjs), rows of value variation run through an existing field of individually seeded feather tips. Their coordinates live on the head. The camera can pan past without the rows sliding.
- **Junctions.** Follow the raised seam of the bill into the cheek. We used two contoured strips, a tapered tube on each side and short filaments around each eye. A first attempt gave the bird a smile and a regular wreath of short lashes. We tapered the lip, set the roots deeper and narrowed the strands. The final head uses 77,963 triangles, up from 73,783 at the main detail setting.
- **Cornea.** The [material](../../web/reed/cornea.glsl) computes a dark iris and a bright surface on one mesh. A reflected world direction samples a procedural treeline. A much smaller disk represents direct sunlight. The eyelid and the membrane are geometry. The shape and colors are artistic judgments. We do not simulate the optics of a living bird, and the reflected trees are a proxy for the surrounding wood.

## A bright reed can pass for a bright eye

We drew 13 light directions, 31 camera directions and 25 times near a blink from each side. Another 11 frames used the game focal length. The [first measurement](seen.csv) looked up final color inside the eye ID. In one view all 2,572 samples on the near eye passed a brightness threshold of 90. Every one of those samples also had foreground coverage. The apparent glint was a reed.

We kept the selection result with the reeds, then [drew the color again without them](features.mjs). In the revised model at full detail, the brightest patch by count now covered at most 54 samples across those 62 camera views. In the positive-Z light sweep, with the camera fixed, the horizontal centroid of the bright samples moved from a minimum of −0.354 to a maximum of +0.506 in projected 2.67 mm radii relative to the eye marker. Some tree reflections remain when the sun is no longer visible.

The [isolated sweep](portrait.csv) has 596 trials, split across two heads and two geometry settings. All 40 cases with the membrane fully closed had zero visible eye samples. The test with [the final local filter](filtered.csv) preserved the 11 game results on each head at both settings. The [contact sweep](grip.md) on the two revised models again found no unexpected contacts with the branch in 11,200 poses each.

## Move the pixel grid without moving the light

At play size, a bright reflection can fall between adjacent samples. We tracked the light lost when we disabled the direct pin in the eye shader. The treeline and wider glow remained. The [diagnostic](glints.mjs) rendered the isolated head, held the light and pose fixed and shifted the projection through 64 phases. The crop had room around the eye in every shot.

![The columns show four times MSAA, the same with four or nine local reflection samples, and a 64-sample reference. Offsets change brightness much more in the first column.](height.svg)

Each grid uses a 235 mm lens in a view 360 pixels tall. We took a weighted sum of display RGB with and without the pin, rounded each to 8 bits and raised the normalized values to 2.2. We subtracted these estimates per pixel and added the differences within the crop. The shared color scale uses square-root spacing to show the dark end. These are relative values after clipping. They cannot recover physical radiance.

| Pose | Filter | Zero contribution out of 64 | Mean ± population standard deviation |
| --- | --- | ---: | ---: |
| Profile | 4× MSAA | 26 | 0.360 ± 0.419 |
| Profile | 4× MSAA and nine light samples | 0 | 0.369 ± 0.041 |
| Turn | 4× MSAA | 11 | 0.195 ± 0.249 |
| Turn | 4× MSAA and nine light samples | 0 | 0.215 ± 0.081 |

The filter estimates the reflected ray at subpixel positions with the local screen-space derivatives. The game uses nine midpoints. At each, it recomputes the direct pin and keeps other terms unchanged. It averages in approximate linear light. This leaves geometric coverage to MSAA and keeps the extra work confined to visible eye fragments. It is a small example of the [sampling problem](https://diglib.eg.org/items/8a23c0fd-2da5-4ade-8c69-6426e074da49). Large glossy surfaces merit a look at [distribution filtering](https://www.jcgt.org/published/0010/02/02/).

| Per-pixel treatment | Mean sum of absolute errors, [8 × 8 reference](glint.csv) | [16 × 16 reference](dense.csv) |
| --- | ---: | ---: |
| One sample | 0.654 | 0.658 |
| 4× MSAA | 0.659 | 0.662 |
| Same MSAA and four local samples | 0.222 | 0.225 |
| Same MSAA and nine | 0.147 | 0.150 |
| Same MSAA and sixteen | 0.128 | 0.130 |

For each phase we compared the whole difference image to a render with higher spatial resolution and an area average. Means cover two poses and four projections, 512 crops per treatment. Three used 235 mm and heights of 360, 720 or 1,080. The last used 945 mm and 432 pixels. A large spot can contribute more to this absolute error than a small one. A global average hides a tradeoff. In the turned close view, total-light standard deviation rose from 0.0154 to 0.0161 with nine samples. The nine-sample choice spends seven fewer local evaluations than sixteen and kept the spot in both tiny views. We did not establish that it is the fastest option.

## Reproduce

Use the [browser setup](cadence.md#reproduce). We ran Chromium 145 on Windows with an RTX 4060. Append `--d3d11` to the rendering commands for that backend. Use `--pictures=out` with the portrait test to export the pairs. The Python script checks the archived trials and writes the figure when given an output file.

```sh
node studies/reed/portrait.mjs --through outside.csv
node studies/reed/portrait.mjs isolated.csv
node studies/reed/portrait.mjs --filter game.csv
node studies/reed/grip.mjs 1 1 --portrait
node studies/reed/grip.mjs 1 0.55 --portrait
node studies/reed/glint.mjs phases.csv
node studies/reed/glint.mjs --double more.csv
python studies/reed/eyes.py result.svg
```
