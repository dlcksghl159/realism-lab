# Which detail earns its pixels?

[Try all three settings](https://dlcksghl159.github.io/realism-lab/wake/#en&s=90&cross=60&t=3.237&azimuth=0.244&elevation=0.096) · [First plan](budget.md) · [Follow-up](edges.md) · [Timing summary](timing-summary.tsv)

Pick the middle image. The lamp has some of its glow back, and the distant shore is softer. Zoom in on the pole and you can still see the steps. We used the same coarse geometry for both of the first two images. The difference is a pass at the end.

![Three renders of the same wave, with a fourfold enlargement of the lamp. Minimal has a lamp difference of 12.88. Five samples reduces it to 6.83. Full serves as the reference.](detail.png)

This is `broad`, a reserved pose, at 552 × 362 in each column. At full size the first row gives one output pixel per image pixel. The live scene will fit the window. The numbers compare each picture with Full at the same addresses, in average absolute 8-bit channel values. A smaller difference means closer to this art treatment. It cannot tell us whether someone prefers it.

## Why time the same scene twice?

First take away one thing at a time. Then put something back into the cheaper image. The answer for the second question can be different. Try both with a lamp or cursor your player actually follows.

On the [first six views](appearance.tsv), removing multisampling cost **0.71** across the picture and **8.24** at the outline. Removing the finish cost **11.38** at the lamp. These figures were our reason to check the outline and the lamp again. They are from before we corrected a [hole in the mask](notch.md).

Here is the [repeat with that hole fixed](cut-appearance.tsv). We kept the same six images and ran separate timing batches at that resolution on SwiftShader.

| Change to Full | Whole image | Outline | Lamp | Waterline | Batch ms per draw |
| --- | ---: | ---: | ---: | ---: | ---: |
| None | 0 | 0 | 0 | 0 | 312.26 |
| Lower sea density | 3.15 | 2.13 | 0.08 | 2.55 | 142.05 |
| Fewer segments on fittings | 0.66 | 4.52 | 1.69 | 3.57 | 280.22 |
| Skip shadow map | 1.75 | 2.56 | 0.81 | 3.03 | 302.44 |
| Approximate reflection | 0.81 | 0.87 | 0.01 | 1.23 | 275.60 |
| Skip the finish | 7.29 | 6.15 | 11.37 | 4.58 | 301.55 |
| Skip multisampling | 0.71 | 8.10 | 6.09 | 5.68 | 132.64 |
| Cheaper surface shading | 0.99 | 0.94 | 0.12 | 1.00 | 275.76 |
| All seven changes together | 12.56 | 17.01 | 14.51 | 14.70 | 33.70 |

The changes to sea density and sample count cannot save their separate costs twice. The same water gets shaded. Measure the actual combination. Also check [where its triangles land](contact/). The color test can approve a point in the wrong place.

## What to restore

The second sweep starts at Minimal, the last row above. We wanted an option within 25% of its draw cost on the software renderer, with lower lamp and outline differences in each of two sets of poses. This was a local cutoff to keep the comparison responsive. It is already a costly path. We timed both controls again. A machine with hardware acceleration told a different story.

| [Final sweep](cut-edges.tsv) | Outline, first six | Lamp, first six | Outline, next six | Lamp, next six | SwiftShader ms | RTX 4060 ms | RTX 4060 wide ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Minimal | 17.01 | 14.51 | 15.89 | 13.46 | 33.41 | 0.281 | 0.317 |
| Restore grade and glow | 14.20 | 7.27 | 13.64 | 6.82 | 38.70 | 0.292 | 0.361 |
| Also sample the lens five times | 13.94 | 7.26 | 13.39 | 6.82 | 41.34 | 0.353 | 0.381 |
| Also soften high-contrast edges | 12.68 | 6.84 | 12.31 | 6.53 | 43.48 | 0.289 | 0.378 |
| Full | — | — | — | — | 311.26 | 0.547 | 1.003 |

Glow alone met both conditions. We chose **five samples** for Lite. We preferred the softer horizon behind the buoy. Across the final six poses the whole-image difference went from 6.26 with glow to 6.03 with those samples. The waterline went from 11.70 to 11.51. The last option gave the closest images overall but took about 30% more time than Minimal on the software path. At native size on the RTX, its batch happened to finish sooner than the five-sample path. The measurements overlap. Do not count on making a filter cheaper by adding work.

The ratio of median batch costs, Lite divided by Minimal, was 1.223 in the first run, 1.198 with the [new pin path](history.md) and 1.237 after [fixing the notch](notch.md) and changing the draw order. Within each of the nine matched software rounds the ratios ranged from 1.189 to 1.238. A small change in cost could move Lite across the line. Minimal remains available.

### In motion

For two sequences of 12 images at 24 Hz we subtracted the change **in the reference** from the change in the test image at the same pixel, then averaged absolute channel differences. Over the 11 steps with a blowing flag the scores went from 6.44 at Minimal to 6.16 with glow, 5.91 at Lite and 5.73 with the extra edge filter. On the camera move the same sequence was 4.47, 4.27, 4.07 and 3.92. This includes motion of a persistent error across the image. It cannot isolate flicker or characterize a display.

### How to read the numbers

- **Region.** [Single-sample passes](mask.mjs) identify the object, the lamp band and water under the same projection. In the reference, an outline pixel has a change in object membership in its 3 × 3 neighborhood. A waterline pixel has both buoy and sea in its 5 × 5 neighborhood. Regions can overlap. [The counter](appearance.mjs) pools sums over member pixels and divides by three times the pixel count. It also counts changes of object membership. All four cheap finishes share the same 459 disagreements across the second set. Softening an edge does not restore a missed part.
- **Machine.** We ran Chromium 145.0.7632.6 on Windows, ANGLE D3D11 on an NVIDIA RTX 4060 and ANGLE Vulkan on SwiftShader. The standard buffer is 552 × 362. Wide is 1,152 × 728. The pictures are from the RTX. The speed rows come from both paths. We did not compare color accuracy across GPUs or run a physical phone.
- **Batch.** [The timer](timer.mjs) warms each option with six draws, drains the buffer with a one-pixel read, submits the same 36 precomputed moving views, then reads one pixel again. Poses vary across the 36 draws. Each option gets three batches in a shuffled order. We report the median of three elapsed times divided by 36. The timer includes query overhead and the final wait. The renderer omits the application controls and the cost of simulation. The numbers cannot predict an app frame rate.
- **Two more clocks.** The [raw table](timing.tsv) stores each submission and [elapsed query](https://developer.mozilla.org/en-US/docs/Web/API/EXT_disjoint_timer_query) in microseconds in draw order. Submission times are often quantized to 100 μs. Timers measure operations between query markers. They can include stalls. All 19,440 recorded queries were available without a disjoint flag. The [summary](timing-summary.tsv) uses the middle value or mean of the middle two, and the nearest-rank 95th percentile pooled over 108 draws. In the final native Lite batches, the query median was 119.5 μs, the 95th percentile 722 μs and the maximum 4,863 μs. A small median can conceal an uneven experience.
- **Versions.** `early1` and `early2` are development runs on earlier art, included for inspection. They have no matching appearance table. `initial`, `pin` and `cut` have counterparts in the image measurements. The first two use seed 806511, the last uses 314159. Changes of order and build limit causal comparisons across runs. The 19,440 total includes the early runs. Warm-up and pilot probes are separate.

In the application, Auto can fall back to Lite on a coarse pointer, a failed performance check or persistent slow callbacks. It respects a manual selection. Full and Lite also have different buffer area limits, 2.2 million and 260 thousand pixels. The [2D section](https://dlcksghl159.github.io/realism-lab/wake/#en&view=2d) works without WebGL. See [the display code](../../web/wake/app.mjs) for recovery and [the browser tests](../../tests/wake.mjs) for what was exercised.

## Replay

Run `python -B -S studies/wake/timing.py` for a local check of batch order, costs and summaries. The [study check](check.py) tests the image summaries and the holes. To take a new hardware reading, use Node, the locked web tools and Playwright Chromium. [Sharp](https://sharp.pixelplumbing.com/) 0.35.6 is an optional dependency for the separate image probes. Use a working directory with that package available when running them. The capture scripts use a Windows ANGLE path. Check your actual device and renderer.

```sh
node studies/wake/timer.mjs --cut --follow-up --out .local/wake/local.json
node studies/wake/appearance.mjs --cut --compare
node studies/wake/appearance.mjs --cut --follow-up --compare
```

Create `.local/wake` first. Add `--wide` or `--software` to the timer, or remove `--follow-up` to test individual changes. For the pin-only and initial measurements replace `--cut` with `--new-pin` or omit it. The earlier two use the old diagnostic cutout and shadow. Comparison mode checks exact historical numbers. A different driver can change them. Running without `--compare` prints the new numbers. Use [plates.mjs](plates.mjs) after making both the pin-only and the final sets of images and running [notch.mjs](notch.mjs).

The optional `timing.py --logs DIRECTORY` conversion is for this archive of JSON logs. It writes tables in that directory with the tested host, option and run checks enabled. The file suffixes for `budget-a` through `budget-e` follow the five versions above. `edges-a` to `edges-c` use the last three versions. Append `-native.json`, `-wide.json` and `-software.json` to each. Use the public table and inspect local readings separately on a different system.
