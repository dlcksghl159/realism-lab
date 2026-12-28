# A sharp blade can disappear

**Decision.** Keep the ordinary lighting, offer a visible-edge assist, and avoid relying on background blur to announce a side cut. Keep the body windup and an independent cue. The same finish that improves most edge measurements can lose a foreshortened tip.

At tick 154, a polished blade crosses a railing. Here are the exact pixels used for a first inspection. The protocol samples ticks 152 and 156 on either side of this example.

| Treatment | 224 × 68 crop, before the HUD | Weak pairs of 419 |
| --- | --- | ---: |
| Unchanged | ![Pale steel merges with the gray behind the rail](steel/rail-unchanged.png) | 80 |
| Focus near the grip | ![Defocused background with a softer blade](steel/rail-focus.png) | 169 |
| Split finish | ![A bright face meets a dark spine](steel/rail-steel.png) | 58 |
| High-visibility option | ![A dark contour follows the lit blade](steel/rail-border.png) | 4 |

The camera can see the steel in all four. Compare the [visible](steel/rail-visible.png) and [solo](steel/rail-solo.png) coverage masks. Changing the lens treatment has a different effect from changing the finish.

## What carried over?

We [specified the cases](edge-plan.md) before measurement and [froze the treatments](edge-freeze.md) after the first side cut. From each signed camera side, advance the same scripted bout on a 120 Hz clock. Snap the lens at the sample. Keep four-sample rasterization and the same geometry, time, exposure and lighting. These captures include the dressed stone court at a5da06a, before the later art pass. The HUD, audio and any later combat effects are excluded.

For each valid frame find the fraction of edge pairs below 0.08 absolute linear luminance difference. Average these fractions with one vote per frame. Lower means fewer weak pairs on the visible mask. Each case in the table uses both shoulders. The first row informed the settings.

| Attack | Raster | Frames | Unchanged | Focus | Finish | Assist |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| First side cut | All three | 108 | 26.46% | 35.32% | 12.69% | 0.20% |
| Overhead | 1280 × 720 | 60 | 26.69% | 29.94% | 2.96% | 0.00% |
| Overhead | 640 × 360 | 60 | 20.01% | 30.17% | 4.48% | 0.00% |
| Overhead | 360 × 780 | 60 | 23.26% | 29.43% | 3.14% | 0.03% |
| Last side cut | 1280 × 720 | 36 | 31.32% | 44.46% | 10.64% | 0.00% |
| Last side cut | 640 × 360 | 36 | 27.34% | 43.08% | 10.14% | 0.01% |
| Last side cut | 360 × 780 | 36 | 41.31% | 51.20% | 12.23% | 0.05% |

Across all 396 views, focus increased the weak share in 331 frames and the split finish in 39. The largest finish regression was 43.1 percentage points at tick 180 on the regular shoulder at 640 × 360. The heel and tip projected only 17.27 pixels apart. The bright face and dark spine compete for very little space. On the later cut the largest finish regression was 28.8 points at tick 762 in the same view.

The assist had no regressions under this particular statistic. It paints a dark exterior within the measurement radius, so a large improvement on this measure is expected. Across 278,162 changed pixels with a difference greater than one byte in any channel, none was beyond the predicted two-pixel reach along a screen axis. In six deliberately blocked views it produced byte-identical output to the unmodified frame. That controls for one possible information leak. It does not prove that every partial occluder or future shader is safe.

## Change the diagnostic threshold

All views had measurable pairs. Ten had fewer than 32. For those short samples the four mean weak shares at 0.08 were 37.03%, 41.83%, 17.30% and 0%. Treat them with care. The last column below measures how often variation just outside the edge matched or exceeded the difference across it, averaging the eligible fractions per frame.

| Treatment, all 396 views | Below 0.04 | Below 0.08 | Below 0.16 | Mean of frame medians | Exterior ≥ edge |
| --- | ---: | ---: | ---: | ---: | ---: |
| Unchanged | 14.08% | 26.90% | 51.07% | 0.180 | 12.94% |
| Focus | 19.17% | 35.81% | 61.87% | 0.132 | 20.55% |
| Finish | 4.36% | 8.06% | 15.37% | 0.377 | 5.55% |
| Assist | 0.02% | 0.06% | 0.10% | 0.771 | 0.50% |

## Where the mask failed

At tick 489 in portrait the visible area was only 47.4% of the solo area. Fourteen consecutive spans of 24 retained less than a quarter of their solo coverage.

| Without blockers | Visible | Color | With assist |
| --- | --- | --- | --- |
| ![Full sword silhouette](steel/slip-solo.png) | ![Tip occluded](steel/slip-visible.png) | ![Hand and sword cross in projection](steel/slip-unchanged.png) | ![Contour stops at the occlusion](steel/slip-border.png) |

Independently, trace 48 centerline rays against both full-resolution skinned figures, counting the nearest other surface. On those portrait rays, 20 were clear. The player's forearm accounted for 14 first hits, hand for five, sword for six and torso for three. Joint labels use the primary joint of the triangle's first vertex. Width, curved tip and sampling differ from the raster measure.

In a follow-up, adding 0.196 radians to the flank cleared 29 rays in this pose. Subtracting 0.15 left 14 clear. The sidestep had already started at tick 447, before the overlap. Moving the lens to chase this late pose might destabilize the next cut. Keep the regular shoulder for now. Across all poses, only 17 of its spans lacked a full projected pixel of support, compared with 281 on the opposite shoulder. The full table separates those cases from blocked spans.

## Reproduce

Use the [skill guide](../../skills/realism-lab/references/clarity.md), [frame table](steel/stone.csv), [summary](steel/stone.json) and [crop coordinates](steel/crops.json). From the repository root, the first check needs only the standard library. The other two use Pillow.

```sh
python -S studies/court/edge_score.py
python studies/court/edge_score.py --pixels
python skills/realism-lab/scripts/silhouette.py studies/court/steel/slip-unchanged.png studies/court/steel/slip-visible.png --solo studies/court/steel/slip-solo.png --axis 11.6626 10.9863 80.1249 20.7077
```

For the exact earlier setting use the source at a5da06a, build the high detail court assets, and run Chromium with local Playwright installed. This run used Chromium 145.0.7632.6, ANGLE D3D11 and a GeForce RTX 4060. Expect differences between devices. Files under `.local/court` stay local. The sample and full runs check byte equality within six crops and total coverage against the full frame.

```sh
node studies/court/edge-frames.mjs wall
node studies/court/edge-frames.mjs sample
node studies/court/edge-frames.mjs full
node studies/court/edge-frames.mjs first stone-a
node studies/court/edge-frames.mjs later stone-b
python -S studies/court/edges.py stone-a stone-b --save stone --verify sample full
```

Run `node studies/court/cover.mjs --parts --local` with the current diagnostic script to inspect first-hit labels. The underlying motion and mesh must match the experiment. Measurements reflect a few scripted moves with correlated neighboring frames. They cannot establish player accuracy, visual comfort or reaction time. For that question run a [choice and transfer test](../../skills/realism-lab/references/playtest.md).
