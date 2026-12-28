# The camera can hide eleven centimetres

[Make the call](https://dlcksghl159.github.io/realism-lab/duel/) · [Play the duel](https://dlcksghl159.github.io/realism-lab/court/) · [Run the mask recipe](../../skills/realism-lab/references/clarity.md#measure-a-gap-on-screen) · [Plan](view-plan.md)

| Down the blade, 75° | Side view, −15° |
| --- | --- |
| ![The sword appears to enter the red mask](../../docs/duel/frames/early-a.webp) | ![A strip of background separates the same sword and mask](../../docs/duel/frames/early-s.webp) |
| 940 shared samples | 68.62 pixels between the closest samples |

**Both photographs show the same missed thrust.** The full-body target awarded a point with 114.385 mm of air between the sword and the head. At the left angle, 940 pixels belong to both silhouettes on a 960 × 540 grid. Moving the eye alone reveals daylight.

## What to change in a game

1. Keep a bookmark at the solver’s accepted pose and another at presentation time. Save the input that produced them. Turn off hit flashes for one inspection pass.
2. Draw the two objects independently. A gap in 3D with a large shared screen area calls for a second view. It can happen in a grab, a climbing reach or a shot past a low wall. If the game awarded an unintended contact, inspect the [hit shapes and sweep](armour.md) even when the hero camera sells it.
3. Restore the regular lens, motion and effects. Can someone explain a narrow miss at play speed? Consider a clearer anticipation pose or a distinct miss response before moving a gameplay camera. A generous rule can be deliberate. Make it consistent and test whether people can learn its reach.

[Animation Mentor’s pose critique](https://www.animationmentor.com/blog/tutorial-building-appealing-character-poses-for-animation/) highlights a gesture lost inside the silhouette. [GAME Watch’s Japanese report on combat art direction](https://game.watch.impress.co.jp/docs/news/1047774.html) describes exaggerating a reaction so that a fast exchange can be read. These are useful prompts for the next test. This experiment only measures geometry and projection.

## One replay, two scoring rules

Use the first point under each rule. Both runs keep the current grip, bent elbow and default firmness. The [landmark measurement](separation.mjs) finds the nearest pair of blade and head triangles, with the head decoration included. We verify the same distance by searching all scoring surfaces. The full capsule stops at tick 209 with fraction 0.96394. The fitted target stops at tick 211 with fraction 0.26194 and the surfaces intersect.

Tick labels differ by 16.67 ms at 120 Hz. The fractions inside those ticks put the contact samples **10.82 ms** apart in simulation time. Neither number measures input latency. Between runs the two poses differ. Inside a row of the table below only the view and grid change.

The camera sits 1.4 m from (0.113, 1.468, −0.203) m, with a 36° vertical field of view and a 16:9 frame. Orbit from −180° to +175° in steps of 5°, starting at +X for 0° and turning toward +Z. Sample three elevations. This is a regular grid of directions. Players do not necessarily use these directions with equal frequency.

| Target | Grid | −20° | 0° | +20° | Any shared sample |
| --- | --- | ---: | ---: | ---: | ---: |
| Full body | 320 × 180 | 20 | 22 | 21 | 63 / 216 |
| Full body | 960 × 540 | 20 | 23 | 21 | 64 / 216 |
| Fitted | 320 × 180 | 72 | 72 | 72 | 216 / 216 |
| Fitted | 960 × 540 | 72 | 72 | 72 | 216 / 216 |

Both silhouettes were present in all cases. The only change of category is [50° at zero elevation](https://dlcksghl159.github.io/realism-lab/duel/?angle=50&show=masks) with the early rule. The closest pixel centres are one pixel apart at 320. Two centres are shared at 960, seven at 1920. At 320 the smallest overlap for the fitted call is just **one** pixel.

## How much depends on the rasterizer?

The [software pass](project-layer.mjs) tests projected triangles of both windings at pixel centres. It rejects geometry crossing the near or far plane. No test of depth between objects, lights, UI, filtering or third-party occluders. The distance is between occupied centres. An edge grazing a cell between samples can go uncounted. See [GPU Gems 2 on conservative rasterization](https://developer.nvidia.com/gpugems/gpugems2/part-v-image-oriented-computing/chapter-42-conservative-rasterization) for the difference between sampling a point and including every intersected cell.

A separate [WebGL 2 pass](view-gpu.mjs) writes one object to red and the other to green, then reads back both channels. It uses the same pose and camera, single samples and no depth. On Chromium 145, ANGLE D3D11 and an RTX 4060 with four reported subpixel bits, **864 of 864** yes/no decisions agreed. Only **406 of 864** matched all three area counts exactly. The largest discrepancy in shared area was two pixels. Other drivers and edge rules can differ.

The [interactive arc](https://dlcksghl159.github.io/realism-lab/duel/) is a hand-picked 25-angle slice from +75° to −45°. Lit photographs use 1280 × 720 with effects suppressed. The inspector samples the geometry independently at the selected grid. Its little window marks one nearest pair or one shared sample. Changing the grid can change the highlighted spot. All 50 poses were also checked at 1920 × 1080. Their overlap decisions matched 960.

## Repeat or port

Run from the repository root after `npm ci`. Use Node 22 for the PNG checks.

```sh
npm run test:angles
python -S studies/court/view_score.py
node studies/court/view-gpu.mjs
```

The last command needs Playwright Chromium and WebGL 2. Run `npm run test:gallery` against the [local site](../../CONTRIBUTING.md) for input and playback checks. To regenerate the archive in a worktree, run `node studies/court/view.mjs --write`, `node studies/court/view-gpu.mjs --write` and `node studies/court/view-gallery.mjs --write`. Check any differences before replacing a reference capture.

- [Sweep](view.json) has azimuth, elevation, then two rows of blade area, head area, shared area and closest distance, smaller grid first.
- [GPU readback](view-gpu.json) has the same order, three area counts per view. [Photo digests and 1080p checks](view-arc.json) use the same labels as [the interactive data](../../docs/duel/views.json).
- [Tests](../../tests/mask-gap.mjs) compare the distance helper against exhaustive point pairs. The [parcel study](../route/arrow.md) applies it to UI placement.
