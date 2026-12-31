# Which moving layer keeps its contrast?

Before replacing depth fog with a uniform overlay, replay a fixed path. At 4 m/s in this scene, depth fog produces larger changes between frames than the overlay when stripes are equally spaced on screen. Equal spacing in the world reverses that result. These are pixel measurements. Perceived speed and route readability need separate playtests.

![Three striped layers under depth fog, a uniform veil and swapped fog levels. Changing the repeat or speed changes which treatment has the largest frame differences.](bands.svg)

## A rail for sprites and meshes

Use a 960 × 540 frame at 60 Hz. Move right at `v` metres per second with a 480 px focal length and 90° horizontal field of view. A point at `X` and axial depth `z` projects to `x = 480 + 480(X − vt)/z` after `t` seconds. For sprites, scroll left by `480v/(60z)` pixels per frame. For meshes, put a front-facing surface at each depth. Both calculations use [axial depth](https://learn.microsoft.com/en-us/windows/win32/direct3d9/fog-formulas).

At 4, 8 and 16 m, a 4 m/s move gives 8, 4 and 2 px per frame. Each plane fills 180 rows with alternating dark and light bars of equal width. A 60 px repeat corresponds to pitches of 0.5, 1 and 2 m. A 1 m repeat projects to 120, 60 and 30 px. Both layouts fill the width with whole repeats.

Sample pixel centers. Include the left edge of each bar and exclude the right. Keep exposure fixed. Disable filtering, blur, noise and camera effects.

## Match the image, then check the bytes

Start with linear gray levels 0.13 and 0.37. Blend each toward 0.25 with `Y′ = TY + (1 − T)0.25`. Clear keeps `T = 1`. Depth fog uses `T = exp(−0.08z)` with `z` in metres. The swapped control exchanges the near and far values of `T` while keeping their speeds and positions.

Define contrast as the population standard deviation of linear luminance divided by its mean. Each strip has mean 0.25 and deviations `±0.12T`. Equal areas give a matching uniform value of `sqrt(mean(T²)) = 0.542412655` across the three depth coefficients. All three fog treatments then have contrast 0.260358 before encoding. This match depends on the scene.

Encode with the [sRGB transfer function](https://www.w3.org/TR/css-color-4/#color-conversion-code), round to the nearest byte and decode back to linear light. The [palette table](palette.tsv) shows the small mismatch after rounding. Uniform contrast is 0.259826 against 0.261080 for depth fog. The near and far luminance steps are both 0.1295 with the overlay. Depth fog gives 0.1751 near and 0.0673 far.

**Depth fog and the swapped control have exactly the same histogram in every frame.** Gray codes 112, 120, 128, 145, 152 and 157 each occupy 86,400 pixels. Uniform has just two codes.

## Hold the path fixed inside each comparison

For every pixel, take the absolute difference in decoded luminance between successive frames. Average over all pixels and the 60 transitions from frame 0 through frame 60. Larger values mean more change at fixed screen locations.

| Repeat | Speed | Clear | Uniform | Depth | Swapped |
| --- | ---: | ---: | ---: | ---: | ---: |
| 60 px | 4 m/s | 0.037505 | 0.020147 | 0.022670 | 0.015481 |
| 1 m | 4 m/s | 0.032147 | 0.017268 | 0.016382 | 0.016382 |
| 1 m | 0.5 m/s | 0.004018 | 0.002159 | 0.002048 | 0.002048 |
| 60 px | 30 m/s | 0.120551 | 0.064757 | 0.053271 | 0.071245 |

Each strip contributes its luminance step times the fraction of pixels that switch bars. For a whole-pixel shift, let `u` be the fractional part of the shift in repeats. The fraction switching is `2 min(u, 1 − u)`. Average the three products.

At 4 m/s the 60 px repeats pass at 8, 4 and 2 cycles/s. The near strip switches most often. With a 1 m repeat all three pass at 4 cycles/s, so swapping levels leaves the average unchanged.

At 30 m/s the near strip advances exactly 60 px per frame. Its samples stay fixed. The middle strip switches every pixel. Half of the far strip changes. This deliberate undersampling reverses the comparison.

At 0.5 m/s the far strip advances 0.25 px per frame and holds its image for 45 of 60 steps. Depending on the starting phase, 2,880 to 14,400 pixels change on the first step across the frame. The full sequence averages agree. In the [motion table](motion.tsv), `first_min` and `first_max` give the extremes, `held_steps` counts unchanged steps and the last four columns give mean absolute differences.

### When every tenth screenshot agrees

For this separate test, **change the layout too**. Compare depth fog in order `[4, 8, 16]` with swapped levels in order `[16, 8, 4]` at 4 m/s, 60 px repeats and zero phase. The speed difference between versions is 6 px per frame in both outer strips. Every pixel matches at frame 0 and every tenth frame. In between, 69,120 pixels differ at frame 1 and 345,600 at frame 5. Review adjacent frames as well as evenly spaced stills.

## Replay

Run `python -B -S check.py` in this folder with Python 3.10 or later. The [checker](check.py) intersects pixel rays with the planes at rational times, counts changes and uses decimal arithmetic for the color calculation. It rebuilds both tables and the [figure](figure.py) in memory. Add `--write` to refresh those three files.

With Node.js installed, the checker also [compares](verify.mjs) every byte in one row per strip per frame against [bands.mjs](bands.mjs). Use `--require-node` to require that step. Four treatments, four repeat and speed settings, six strip orders, four pattern offsets (0, ⅛, ¼, 5/16 of a cycle) and four sampling offsets (0, ¼, ½, ¾ of a frame) give 1,536 sequences.

```js
import { makeBands, projectX } from './bands.mjs'

const shot = makeBands({ mode: 'depth', pitch: 'screen', speed: 4 })
const nearRow = shot.row(0, 1)       // 960 grayscale bytes at frame 1
const gray = shot.sample(22, 0, 1)   // 157
const x = projectX(0, 4, 1 / 60)    // 472 px
```

Use `clear`, `uniform`, `depth` or `permuted` for `mode` and `screen` or `world` for `pitch`. Set `order` from top to bottom, `phase` in cycles and `framePhase` in frames. Both offsets default to zero and take values in [0, 1).

The [MIT](../../LICENSE) module exports the constants as `rail`. Use `transmission(mode, z)` to get `T`, `blend(y, T)` in linear light and `encodeSRGB` or `decodeSRGB` at the byte boundary. The permutation only accepts the three strip depths.

## What transfers to a game?

[Raymond Schlitter's nine-layer animation](https://www.slynyrd.com/blog/2023/9/25/pixelblog-46-anti-gravity-racing-scene) combines aerial perspective and different scroll rates. [R8's Carlton Gaunt](https://www.unrealengine.com/en-US/developer-interviews/how-formula-fusion-nailed-the-feeling-of-fast) describes using fast track stripes and slim passing objects. A [Korean GameMeca review](https://www.gamemeca.com/view.php?gid=119756) praises the speed of passing scenery and reports difficulty distinguishing turns, ramps and obstacles in busy dark scenes. Test the intended pace and the next route cue separately in the actual art.

[Pretto et al., experiments 1 and 3](https://cdn.elifesciences.org/articles/00031/elife-00031-v1.pdf#page=3) found that forward motion appeared faster under depth fog and slower under uniform contrast reduction than in a clear scene. Their [projection and luminance calibration](https://cdn.elifesciences.org/articles/00031/elife-00031-v1.pdf#page=10) differ from ours. They used a reversed exponential for their control. We permute the existing coefficients to preserve the histogram.

[Sudkamp and Souto, pp. 24–25](https://davidsouto.github.io/wp/pdfs/Sudkamp.Souto_.2023.postprint.pdf#page=24) found no reliable extra increase in apparent speed with denser fog for an approaching target. They suggest an effect may weaken for motion across the screen.

Searches included `Pretto fog contrast replicate`, `parallax scrolling speed`, `속도감 레이싱 주변 속도계` and `多重スクロール スピード感`. We found no direct test of these matched treatments in a side-scroller. Pixel differences alone cannot establish what players see as faster.
