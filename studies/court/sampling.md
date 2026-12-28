# When the sword is thinner than a pixel

![Matched crops of Heron's gilded mask and Ember raising the blade. From left to right, a single sample, the game filter with 4× MSAA, and the 4 × 4 reference.](../../docs/court/frames/sampling.png)

**Follow the dark side of the blade.** The middle view has fewer bright dots along the edge. The bright face also spreads into the dark line. That was hard to see in a score averaged across both guards.

[Plan and sources](sampling-plan.md) · [First comparison](sampling-pick.md) · [The overhead regression](sampling-second.md) · [Use the measurement in another game](../../skills/realism-lab/references/temporal.md#edges-that-brighten-or-disappear)

## The change

We tried sixteen combinations of coverage, geometric filtering, screen-space mixing, brightness bias and supersampling in two small views. A separate set exposed a flaw in the first choice. The overhead sword retained just 82% of the reference's local contrast. That led to another pass on bright edges. In that particular view, the revised response brought the ratio to 93%, with a small regression in the change score. Preserve those [tuning views](sampling-compare.json) separately.

1. Estimate how quickly the unit geometric normal changes from its horizontal and vertical derivatives. Add a capped multiple of the sum of their squared lengths to the square of the roughness control. Increase the coefficient from 0.34 to 0.83 and cap from 0.22 to 0.39. This widens some highlights and can dull them.
2. Keep the renderer's coverage settings. At one, two and four coverage samples, use a maximum initial blend of 0.47, 0.405 and 0.33 respectively. Our Light, Balanced and Detail presets ask for those counts. The actual available formats and sample counts depend on the driver.
3. Mix towards four neighbours only where the centre differs. Weight brighter inputs less, then reduce mixing when both are bright. The [small GLSL function](../../skills/realism-lab/scripts/edge_filter.glsl) takes linear RGB before the display curve. The thresholds assume this scene's light levels. Apply before glare, any blade outline, captions or UI. Fade it out in heavily defocused areas.

## A second check

One score shows how far each displayed pixel's luma departs from the more expensive reference. A second measures how much that signed error changes between frames. This is the mean absolute change, in levels on a 0 to 255 scale, inside the character region. Smaller values indicate closer agreement in that measurement. Each pair shows **original → revised** at the same coverage count.

| New view | Frames | Single sample | 2× | 4× | Double dimensions + 4× |
| --- | ---: | ---: | ---: | ---: | ---: |
| Approach, 640 × 336 | 8 | 16.11 → 12.90 | 15.26 → 12.18 | 10.99 → 9.03 | 5.92 |
| Raised sword, 352 × 744 | 8 | 17.61 → 14.19 | 15.23 → 12.11 | 10.95 → 9.09 | 5.82 |
| Guard, 960 × 540 | 8 | 12.00 → 9.77 | 10.05 → 8.48 | 7.68 → 6.66 | 3.40 |
| Evasion in motion, 768 × 432 | 36 | 7.87 → 6.48 | 7.02 → 6.06 | 5.62 → 5.09 | 2.78 |

In all twelve pairs both change error and mean absolute error went down. The ratios of local contrast to reference **around the swords**, in order, were 1.007, 1.006, 1.090 and 0.988 with the new 4× path. Single sample on the guard still overshot the reference by 28%. On the raised sword, the revised 4× filter raised blade change error from 4.34 to 4.52 relative to our first filtered candidate. None of these measurements establish whether a player can read a parry. For a different check, see [blade vs background](edges.md).

The first three clips change only the projection. The evasion follows the actual simulation and camera in steps of two ticks from 426 to 496. Its fixed region includes areas that were empty for part of the clip. A comparison down the table mixes poses, regions and sizes. Compare settings **within** a row. [All second-check samples](sampling-fresh.json)

## Cost in the render loop

Chromium, ANGLE D3D11, desktop GeForce RTX 4060. Each row has 20 warm-up draws and 96 pairs with alternating order. The medians below cover GPU draw work on the same pose at tick 154. The last column is the median of within-pair differences, which can have a different sign than the difference of the two medians. Times are rounded to microseconds before pairing.

| Preset | Backing size | Triangle submissions | Original µs | Revised µs | Paired Δ µs |
| --- | --- | ---: | ---: | ---: | ---: |
| Light | 568 × 320 | 1,735,904 | 699.5 | 697.5 | −10 |
| Light | 1024 × 576 | 1,735,904 | 1,134.5 | 1,147 | +11.5 |
| Balanced | 1280 × 720 | 3,077,536 | 1,922 | 1,932 | −2 |
| Detail | 1600 × 900 | 3,077,536 | 2,766 | 2,760.5 | +16 |

The GPU timer spans the dynamic shadow draw, any reflection, scene draw and final pass. The same compiled programs run with the two sets of uniforms. The old setting disables mixing. This does not measure compiler changes, simulation, browser presentation, frame latency, energy use or mobile bandwidth. There is considerable noise in [the individual pairs](sampling-time.json). Treat differences this small cautiously. The last visual column uses four times the target area and is included only for comparison.

## Reproduce

From the project root with the Node dependencies and Playwright Chromium installed, run `node studies/court/sampling.mjs`. Repeat with each of `--high`, `--extra`, `--wide`, `--compare` and `--fresh`. Use `node studies/court/sampling-time.mjs` for timings on an implementation supporting `EXT_disjoint_timer_query_webgl2` and `node studies/court/sampling-plate.mjs` to recreate the 2× nearest-neighbour crops. Browser and GPU differences can affect results. Only add `--write` to record a new run. `python studies/court/sampling_score.py` checks the archived measurements with no graphics runtime.

- The [instrument](edge-entry.mjs) draws the same pose, camera, materials and projected shadows. For numerical image comparisons we freeze wind and remove sparks, leaf particles, depth of field, UI and the mirror. The original reference uses four times the width and height with independent shading, then averages the HDR target in the mip chain before applying the same display curve. The 8× study exposes a limit of this estimate.
- Render mask geometry at 4× linear dimensions. A native pixel enters a region if any subsample qualifies, using the union at both extreme offsets for static clips or at every pose for the moving ones. Include an extra one-pixel border on the actors and steel. The metallic region uses the material's metallic factor of 0.7 or above, including the blades. Regions overlap. The masks test the actors against each other, with no scenery in front.
- Use [the same metric as the skill](../../skills/realism-lab/scripts/sequence.mjs) on the final RGBA8 framebuffer with fixed regions. This evaluates errors in screen space without compensating for motion. A value near one for contrast can hide edges in the wrong place. Inspect the images and moving result too.
