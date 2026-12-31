# Keeping the marker on the body

[Read the results](README.md) · [Room keys](keys.tsv) · [Every sample](trace.tsv.gz) · [Opening phases](starts.tsv) · [Programmed cases](fixtures.mjs)

## Run the check on another actor

Pick the same physical anchor on both sides of the animation boundary. For Thimble this is the ground point on the collision body and the origin of the model's `Motion` node. In a game, read the **actual** body position after movement and the evaluated marker after animation at the corresponding time. Reconstruct an interpolated body at presentation time if your game interpolates. Save the controller's intended path independently.

If the art needs a fixed mount or a deliberate offset, transform that offset with the body before comparing. A hip, face or toe has its own animation. Use the authored pose to predict where such a point should be.

~~~js
import { anchorGap, loopSummary } from './local.mjs'

// Record six returns around five whole loops, including the opening.
const gaps = samples.map(({ marker, target, slopeDegrees }) =>
  anchorGap(marker, target, slopeDegrees))
const { returns, net, peak, repeat, jump } = loopSummary(gaps, samplesPerLoop)
~~~

The [helper](../../../skills/realism-lab/scripts/mooring.mjs) takes world `{x, y, z}` points in one unit, with Y up. For a surface tilted by `a` degrees around +Z, resolve marker minus target on the three unit directions below. `distance` is the length of that gap.

~~~text
along    (cos a,  sin a,  0)
lift     (−sin a, cos a,  0)
across   (0,      0,      1)
~~~

Use a complete board basis for other rotations. Supply regular samples covering whole periods, plus the final return. Each pair of samples a period apart must represent the same phase. With variable frame times, sample at known phases as well as keeping the actual presentation trace.

- `returns` includes sample 0. `net` is the last gap minus the first.
- `peak` is the largest absolute gap. `repeat` is the largest **change** a period apart, across all sampled phases. `jump` uses adjacent samples. Each includes a signed vector and a length. The index names the later sample, taking the earliest exact tie.
- A constant wrong offset can yield zero for all three changes. A zero peak can coexist with a bad controller path. Report those checks separately.

## Replay a scene

~~~js
import { at, seconds } from './fixtures.mjs'
import { anchorGap } from './local.mjs'

const tick = elapsedSeconds * 24 / seconds.Rest
const scene = at(tick, { fault: 'leak', start: 0, table: -tick / 8 })
const marks = room.draw({ ...scene.draw, camera: 'side', panY: -tick / 40 })
const measured = anchorGap(marks.origin, scene.body, scene.draw.tilt)
~~~

This is the camera that hides the slide. The board, shadows and body overlay can still give the game away. The claim about identical pixels concerns the isolated sprite.

`at(tick, options)` uses continuous elapsed **drawings**. `start` offsets the clip in drawings. `table` moves the board and `travel` moves the body relative to that board, both as current displacements in mm. `tilt` is in degrees. The returned `draw` goes to the [room](../../../web/thimble/room/index.mjs). `body` is the ground anchor from the movement command. `origin` and `gap` predict the visual placement before querying the model.

Write `p = (tick + start) mod 24` in [0, 24). `phase = p / 24`. Each fault below adds `(x, −x/5, 0)` in board coordinates before the slope rotation. The good placement is `(table + travel, 0, 0)`. All four deviations are deliberate stress tests on the outer transform.

| `fault` | Forward error x in mm |
| --- | --- |
| `clean` | 0 |
| `leak` | `tick / 8` |
| `reset` | `p / 8` |
| `pulse` | `6 sin²(πp / 12)` from 0 to 12, zero elsewhere |
| `needle` | `6 sin²(π(p − 6))` from 6 to 7, zero elsewhere |

The accumulating error begins at activation. The reset inherits the phase. Open at drawing 7 and the reset begins 0.875 mm ahead. Opening on a whole drawing catches the reset at 23 of 24 starts, the long pulse at 11 and the short pulse at none. Comparing one loop with the next at matched phases alone gives zero difference for all three.

## What we measured

The [plan](../plan.md) called for a separate walk uphill. This mouse has two clips. We used its short `Run` stride at ¼ speed for the climb. It retains flight phases. The collision body is a prescribed anchor on a moving support. We test location and foot markers here. Shape, penetration of individual surface triangles, rigid-body response and player judgments are outside the test.

[Run and Rest](../transfer/export.py) take 0.4 and 1.6 seconds at the exported rates. Both have 24 drawings. Moving channels have 96 intervals and repeat the opening sample at key 96. Constant channels have two equal keys. The file stores times as binary32. The [room player](../../../web/thimble/room/skeleton.mjs) resets the mixer on a clip change and seeks by normalized phase times the loaded duration. For the slowed climb set `action: 'Run'`, `travel: 2.25*tick`, `table: −tick/4` and `tilt: 12` using the same 15 drawings per second as Rest.

We called the room's pose and landmark functions with the [shipped GLB](../../../docs/thimble/Thimble.glb) on the CPU, using Three r180. We sought the chosen times on one puppet. This measures poses without timing a display. [The independent reader](rig.py) composes rigid joint transforms at the exported keys. Its largest marker difference from the room was 0.00000428 mm. Across nine markers at each drawing the room agreed with [the studio](../studio/poses.json) within 0.000014 mm, mapping studio XYZ to room X, Z, −Y. We used 0.0001 mm as a numerical comparison tolerance, following the [turn test](../bearing/check.py). It has no perceptual interpretation.

- [keys.tsv](keys.tsv) gives the motion origin, hips, head, nose, and three marks per boot. `quarter` counts quarter drawings. `pre` samples `24 − 2⁻³²` drawings. At 24 the phase wraps to zero.
- [trace.tsv.gz](trace.tsv.gz) records 12 paths from drawing 0. Each has samples 0 through 480 inclusive at 60 Hz. `table` and `tilt` describe the board. `pan` and `panY` are the side camera's world displacements. `plan` and `body` have zero depth. `origin`, `joint`, `near` and `far` are measured world points. All lengths are in mm.
- [starts.tsv](starts.tsv) repeats the five cases and the hip correction from all 24 opening drawings. `initial`, `net`, `peak`, `jump` and `repeat` are lengths in mm. `off60` and `off15` count samples above tolerance among 480 and 120 exposures. `snap` and `nudge` count integer placements changed at drawing times with the two horizontal offsets 0 and 7/32 px. The extra closing sample enters the gap measurements only.

### Controls around the five cases

With `t` in drawings, the [capture](capture.mjs) adds these controls. Camera and board start at zero. The camera follows the plan unless specified.

| Path | What changes |
| --- | --- |
| `carrier` | A clean idle rides a board moving `−t/8` mm. Visual world X ends 15 mm left. |
| `hidden` | Same board with `leak`. World X stays zero. The camera follows vertical displacement `−t/40`. |
| `copy` | The hidden case with the collision body moved to the visual origin. It finishes 15 mm ahead and 3 mm below plan. |
| `pin` | Add the opening hip position minus the current hip position to the model root. |
| `depth` | Add `t/8` mm along Z. All 15 mm disappear in orthographic profile. |
| `ramp` | At 12° the body gains `(270 − 30) sin 12°` mm. Follow the body with the camera. |
| `flat` | Keep the ramp, body and forward world X. Set visual world Y to zero. |

In the [stride](../studio/boots.py), the near sole should stay at 9 mm along the board during drawings 0–8. The far sole stays at 36 mm during 12–20. Add 54 mm per completed stride. Check both ends of each stance and the quarter drawings between them. Five cycles give 330 observations, excluding the extra closing pose. Combining along-board and normal error gave a peak miss of 0.00000290 mm.

### What the strips preserve

[Rest](Rest.png) and [Run](Run.png) each contain 24 cells of 48 × 48 pixels, starting at the left. Each strip is 1152 × 48 RGBA8 with straight alpha. We verified all 48 original full-coat side renders at seed 13 against the [log](../cloth/renders.tsv). [strip.mjs](strip.mjs) decodes the RGB as sRGB. For each 16 × 16 block it sums opacity-weighted color in linear light and divides by total opacity to recover straight color. Mean opacity and re-encoded color round to the nearest byte. Fully transparent output is zero. All 25 shared alpha grids agree byte for byte with [the earlier archive](../cloth/small.zip).

The [side lens](../studio/#read-the-markers) spans 128 mm. The origin lies at (26.625, 41.625) px from the cell corner. Place that pivot at the projected visual origin. Rotate by negative tilt in down-positive screen coordinates. Before snapping, the hips and two soles projected from the studio and the room differed by less than 0.000003 px on the clean, drifting, hidden and climbing paths.

We test integer placement only in the level side view. Multiply camera-relative world XY in mm by 0.375, reversing Y. Add the grid nudge and round each coordinate with `floor(x + 0.5)`. Translate the whole cell by that many pixels on an unbounded transparent canvas. The 24 idle pictures are distinct. Compare each against **its own** moved copy. Holding the drawing for four samples leaves a choice about how often to update its placement.

The fixed-hip experiment begins on drawing 0. Drawing 15 gets the largest rightward correction at a whole drawing, 0.7733 mm or 0.2900 px. It needs about 0.2100 px more before rounding up. We varied the grid in 1/32 px steps. The first separation at 7/32 applies to this start. Across all openings none separate at zero and seven separate at 7/32. In row 41 the cells with alpha at least 128 occupy columns 23–31 in each original. They move to 24–32 on the three shifted drawings. This row measures coverage without assigning the pixels to a particular boot.

## Verify and rebuild

Run from the repository root. Both checks are offline and read-only. Python 3.10+ reads the GLB, traces and strips independently of the JS functions. Node exercises the functions on the saved data, a changing tilt, invalid inputs and wrap boundaries.

~~~sh
python -B -S studies/thimble/mooring/check.py
node studies/thimble/mooring/check.mjs
~~~

To repeat the CPU measurements with the project’s Three dependency, run `node studies/thimble/mooring/capture.mjs`. For the image comparison use Node 22+ and the original 768 px inputs from the [studio batch](../studio/batch.py). Run `node studies/thimble/mooring/strip.mjs path/to/plates`. Both compare in memory by default. Add `--write` to replace the three records or the two strips respectively. To redraw the [figure](five.webp) run `python -B studies/thimble/mooring/plate.py` with Pillow supporting WOFF2 and WebP. The illustration uses the measured forward offsets and a magnified crop of Rest 15.

Original work by Realism Lab. [Code under MIT](../../../LICENSE) · [Text and artwork under CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
