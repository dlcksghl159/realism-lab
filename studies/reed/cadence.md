# A fast wing can look slower, stop or turn backwards

A photographer needs to see the wing to time a shot. A longer exposure can make the motion look continuous while hiding the pose. We tested three decisions separately. **Keep the wingbeat at full speed for normal play. Offer a slower clock for framing. Save a sharp pose when the shutter closes.**

![Three views of one rendered kingfisher. The three columns use a single pose, eight samples and 64 samples over the same short exposure.](wingbeat.webp)

The two exposures end at the same pose as the still. The middle column has separate trails where the fast-moving feathers cross. A denser reference smooths those trails. The head and body are fixed for this test. [Draw the plate](plate.mjs) · [Rig](../../web/reed/wing.mjs) · [Protocol and sources](plan.md) · [All 336 conditions](cadence.csv) · [Use the technique in another game](../../skills/realism-lab/references/temporal.md#when-a-wheel-turns-backwards)

## Does the shorter path go the right way?

At 16 cycles per second, two successive presentations at 30 Hz are about 0.533 turns apart. A point taking the shorter path between those two angles would go **backwards** by 0.467 turns. Its apparent frequency would be −14 Hz. Starting at a different angle does not change this answer. A wing also changes shape, folds and hides parts of itself. This calculation concerns one unique mark on a circle. It cannot tell us which way a viewer thinks a bird is moving.

| Presentations/s | Apparent cycles/s | Intervals at steady cadence | With every eleventh interior frame skipped |
| ---: | ---: | --- | --- |
| 24 | −8 | 384 reversed | 320 of 352 reversed |
| 30 | −14 | 480 reversed | 416 of 448 reversed |
| 32 | ambiguous | 512 half-turn ties | 448 ties and 32 whole turns |
| 48 | 16 | 768 forward | 64 of 704 reversed |
| 60 | 16 | 960 forward | 80 of 880 reversed |
| 90 | 16 | 1,440 forward | 0 of 1,312 reversed |
| 120 | 16 | 1,920 forward | 0 of 1,760 reversed |

Each row uses a constant wingbeat and 16 starting phases. A skipped frame at 60 Hz leaves a 1/30 second interval. At 24 Hz a double interval goes forward by one third of a turn in the sampled representation, losing a whole cycle. Check magnitude as well as direction.

When the frequency briefly varied from 14 to 18 Hz, the 32 Hz run with skips contained 352 ties, 16 repeats and 32 backwards steps in 480 intervals. Across both clocks, all rates and both skip settings the normal clock produced 3,520 backwards steps in 24,800 intervals. Quarter speed produced zero in 24,800. It also produced zero over a four-second run covering the whole second of simulated action, with 98,880 intervals. The short run at quarter speed ends just as the pulse begins.

A useful control is a wheel with six identical spokes. At 16 turns per second and 120 Hz it moves 0.8 spoke spacings each frame. The shorter step goes backwards by 0.2 spacings. A single visible valve gives a different correspondence. [Run the arithmetic checks](../../tests/cadence.mjs) including reverse drive, missed frames and half-step ties.

## What is still visible?

We rendered the +Z wing as a white mask and the remaining meshes as black occluders in the same depth buffer. The original oblique view at −128° yaw put that wing on the far side. The [plan](plan.md) called for the near wing, so we added −52° and kept the original as a check on self-occlusion. Both have 13° elevation. Profile is at 0° yaw and elevation. The masks use the shader's actual cutouts. The camera stays fixed, without multisampling, shadows or motion history. Across 720 poses at 192 × 144 the far oblique view had 54–532 visible pixels, the near oblique view had 215–870 and profile had 175–1,254. No mask hit a crop edge. A point on a primary feather was also projected before testing occlusion. Its motion is a geometric check.

With the 1/120 second shutter, we counted a pixel as solid when it was covered in at least seven of eight passes. We divided the total count by the sum of fractional coverage. At 30 Hz, steady and without skips, the ratios were **47.03% far**, **47.95% near** and **70.36% in profile**. Each instantaneous binary mask gives 100% by definition. This measure weights large silhouettes more heavily. It can exceed 100% if almost all pixels are just over the threshold. It measures coverage, not visual preference.

| One wall second, three views | Pairs | Tip moved less than one pixel | Overlap ≥ 0.85 | ≥ 0.90 | ≥ 0.95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Instant | 74,400 | 183 | 569 | 154 | 144 |
| Eight samples | 74,400 | 183 | 572 | 151 | 144 |
| Instant at quarter speed | 74,400 | 1,468 | 7,660 | 4,050 | 716 |

Overlap means the sum of per-pixel minima divided by the sum of per-pixel maxima. High overlap can mean a smoothly changing wing near the top of a stroke. It is not a count of dropped frames. The projected point uses the exposure endpoint, so both normal-speed rows have the same tip result. No evaluated view was empty. The three angles contribute separate visual comparisons of the same timing sequence.

**Sensitivity.** Doubling the pose count to 1,440 changed any condition's solid ratio by at most 0.026 percentage points. Doubling both spatial dimensions changed it by at most 0.311 points. The largest change in the fraction of pairs at overlap ≥ 0.90 was 0.096 and 0.556 points respectively. These are local checks for our chosen camera and model. At smaller sizes, against another background or with a different timing pattern, repeat the test.

## Rendering cost

On one RTX 4060 with Chromium 145 and ANGLE D3D11, the median additional wall time for eight poses was 5.0 and 5.3 ms across two runs. The oblique view uses the same 480 × 360 crop, a fixed background, no shadow map and no gameplay UI. We alternated render order within matched pairs. Each run has six warm-up pairs and 32 timed pairs. P50 and P95 use the nearest rank, rounded up.

| Pairs | One pose P50 / P95 | Eight poses P50 / P95 | Paired increase P50 / P95 |
| --- | --- | --- | --- |
| [First](time-a.json) | 1.1 / 1.3 ms | 6.1 / 7.6 ms | 5.0 / 6.5 ms |
| [Repeat](time-b.json) | 1.1 / 1.7 ms | 6.3 / 7.9 ms | 5.3 / 6.8 ms |

Both paths draw the wing mesh for each pose, decode the art shader's 2.2 curve, add weighted RGB to a half-float buffer, encode it once and read a pixel back synchronously. The CPU timer includes JavaScript, graphics submission and waiting. It cannot estimate sustained game FPS. The second run moved fragment derivatives ahead of the feather discard. A second rendering of the original two-view mask atlas after the change produced identical bytes. Recheck the color and timings on a target device.

The eight-pose path does not advance the game clock or fix the direction of a repeated feature. Its trailing exposure can also show poses the player did not intend to save. In a photography game, make the saved time and the time used for judging a shot agree.

## Reproduce

From the repository root, the first two commands require only Node. The optional Python check uses NumPy. The compressed atlas contains 2,160 binary masks rendered from this project's original model, along with projected points. The program reused those poses in 525,216 evaluated frames. They are correlated samples of one motion.

```sh
node tests/cadence.mjs
node studies/reed/cadence.mjs studies/reed/poses.json.gz replay.csv
python studies/reed/check.py studies/reed/poses.json.gz replay.csv
```

Compare `replay.csv` with [cadence.csv](cadence.csv). Angles use degrees. Pulse and drops are 0 or 1. `area_px` sums fractional coverage. `solid_px` counts threshold crossings over all frames. `iou90` is a pair count, `iou_sum` sums all valid overlaps and `tip_under_px` counts moves shorter than one pixel. Each of the 16 phases starts its own sequence. No pair crosses that boundary. The [independent check](check.py) uses a half-angle pulse and computes overlap via total coverage and absolute differences.

To regenerate the atlas, install the repository dependencies and Playwright Chromium. These commands default to software rendering. Add `--d3d11` to the rendering commands on a suitable Windows system to request the measured backend. The color runs require float color buffers.

```sh
npm ci
npx playwright install chromium
node studies/reed/runner.mjs other.json.gz 720
node studies/reed/cadence.mjs other.json.gz other.csv
python studies/reed/check.py other.json.gz other.csv
node studies/reed/cost.mjs other-time.json
```

Use `1440` in place of `720` for denser poses or add `--double` at 720 for 384 × 288. Compare ratios using the same yaw, rate, flags and mode. The estimator uses the nearest pose for coverage and tip travel. It uses unrounded simulation time for phase. The two oblique angles reverse which wing is visible in front. Feather edges can differ across hardware and rasterizers. Compare masks from a given run with the CSV from that same run.
