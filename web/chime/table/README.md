# The lacquer table

A silent Canvas 2D stage for [Two edges](../../../studies/two-edges/). The host supplies the timestamp and trial settings. The [renderer](table.mjs) has no imports, timers, network requests, controls or audio. All lengths below use a 960 × 540 design space.

```js
import { createTable } from './table.mjs'

const table = createTable(canvas)
const clip = {
  width: 960, height: 540, duration: 1.6, treatment: 'glaze',
  lanes: [
    { outcome: 'pass', marked: true, offset: -.1 },
    { outcome: 'return', marked: true, offset: .1 }
  ]
}

const opening = table.draw({ ...clip, time: 0 })
const upper = opening.lanes[0]
const atOverlap = table.sample({ ...clip, time: upper.overlap })
```

Prepare the opening at the final settings **before** starting a clock. The first draw builds the artwork and material maps. Call `draw` again with the same configuration and a new time in seconds. Time clamps to the clip. `sample` returns the same geometry without painting. `table.model` gives constants. `table.dispose()` releases that instance’s frame buffers.

## What the clocks mean

Each lane has two equal counters with radius 40 moving at 320 design pixels per second apiece. A starts on the left, B on the right. Write `T = duration/2 + offset`. The two slots lie at `480 ± 320 * abs(time - T)`. Positive offset makes the meeting later. Each lane accepts −0.25 through +0.25 s, with zero as the default.

**Return reverses both identities at full overlap.** This is a scripted path. The discs continue inward for 125 ms after their silhouettes first touch. Pass sends A on to the right. Return sends A back to the left. Both use constant speed on each leg.

| Lane field | Time | 1.6 s centered clip | 2 s centered clip |
| --- | --- | ---: | ---: |
| `contact` | T − 0.125 s | 0.675 | 0.875 |
| `overlap` | T | 0.800 | 1.000 |
| `separation` | T + 0.125 s | 0.925 | 1.125 |

`lane.gap` is center distance minus 80. It is negative during overlap. In `lane.a` and `lane.b`, `x,y` are design coordinates and `u,v` are buffer pixels from the upper left. Other aspect ratios get equal scale on both axes and centered margins. Use one lane for Y = 270 or two for Y = 154 and 386. Defaults are two unmarked passes, 1.6 s, 960 × 540.

## Keep the image fixed

An unmarked pass and return use the same pixels at the same time. The left slot draws in front. The pair shares one shadow footprint at coincidence and the edge uses the larger of the two coverage values. A marked pair keeps A’s solid blue blossom in front of B’s red ring throughout. The hole and lobes also identify them in grayscale. Occlusion itself can influence an observer. Keep marked trials separate and keep the returned identity metadata out of the viewer’s display.

Both treatments share a circular silhouette and the same subpixel edge calculation. A size-dependent filter averages the glaze and inlay before drawing. `'flat'` uses solid discs and defaults all three switches off. `'glaze'` is the default, with all three on. To isolate one change, hold the treatment and the other switches fixed.

- `ground` controls the lacquer tray, ginkgo inlay, routed lanes and contact shadows.
- `texture` controls grain in the finish and small inclusions and cracks in the counters.
- `reflection` controls the reflected window, rim light and dim spill below the pieces. Supply a boolean or a strength from 0 to 1.

Shadows and light can extend outside the silhouette. This is a shaded illustration with prescribed paths, fixed lighting and no collision solver.

## Check a replay

With Playwright and the corresponding browsers installed, run from the repository root.

```sh
node web/chime/table/check.mjs chrome
node web/chime/table/check.mjs firefox
node web/chime/table/check.mjs webkit
```

The [check](check.mjs) keeps all images in memory. It compares four browser screenshot pairs and 436 unmarked frame pairs per engine, including each closing frame. It checks projected edges, lane independence, restored settings and the grayscale hole and band at widths 320, 480 and 960. Add `--time` to report median and 95th-percentile canvas submission times in ms.

A motion check nudges A across one buffer pixel in 24 steps, with the ground off. It subtracts the empty patch and measures weighted grayscale intensity using RGB weights (54, 183, 19) / 256. It tracks the change in total intensity and the range of the intensity centroid’s horizontal error. The 0.6% and 0.06 px limits are local regression checks. No perceptual threshold was measured.

At 60 Hz in the centered 1.6 s replay, the edges touch halfway between frames 40 and 41. Frame 48 shows coincidence. The first byte difference between marked pass and return appears on frame 49 in the 480 × 270 check. Frame 56 is the first fully separated frame. Indices start at zero. These are requested samples. They establish neither the frames a display presented nor when a player could identify the outcome.
