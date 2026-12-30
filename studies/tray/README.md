# The Last Tooth

[Open the tray](https://dlcksghl159.github.io/realism-lab/tray/) · [Standalone page](index.html) · [Plan](plan.md) · [Measurements](method.md) · [Use it in a game](production.md)

A tea tray opens over a lake. The Moon cup and a wooden rail start falling on the same cue. Watch the rail break again. **Every pair of marks on the new cut agrees. Of 128 pairs, 100 have the wrong color on both sides.**

![An opening brass tray over a mountain lake. A Sun cup, a Flower cup and a Moon cup stand above sliding teeth. The right half of the striped front rail has started to roll.](bad.webp)

The [saved bad take](bad.webp) stops at 65 ms. The Moon cup has already sunk about 3 mm into the copper teeth. The patterned rail still looks fine. Two different decisions made this frame, and changing one can make the other fault disappear from a screenshot.

## Try the three stops

1. **Teeth at 65 ms.** Keep **Long catch** and **First gap**. Look under the Moon. The outer teeth have cleared its square foot. The four copper teeth can still carry it. Switch to **Last gap**. Watch the hatching change while the teeth stay put.
2. **Inspect cut.** Choose **Solid**, keep the stripes on and select **Stored at each cut**. The left tile is the original cross-section. Both new faces on the right have the same mistake. Select **Original wood**. Now try **Veneer** and turn off the stripes inside the cut.
3. **Rear.** Switch between the front and rear views without moving the clock. Use **Flat colors** to separate the stripes from the finish. The camera can hide most of a broad face while exposing the narrow cut.

![Upper row, one cup penetrates the inner teeth on the left and remains on them on the right. Lower row, two identical faces disagree with the original on the left. Preserving the material coordinates restores all three tiles on the right.](panels.webp)

In the upper row the gold dot is the cup cue and the green mark is the last clearance. In the lower row the dots are color errors. The two lower panels share the same pose, 120 ms after release.

## Three ways to lose exactly 50 milliseconds

On the long catch, measure time inside solid supports separately for each cup. The Flower cup never intersects a tooth. Add the other two durations, including any overlap in time.

| Release cue | Sun inside | Moon inside | Sum |
| --- | ---: | ---: | ---: |
| Left to right | 40 ms | 10 ms | 50 ms |
| Together | 20 ms | 30 ms | 50 ms |
| First gap | 0 ms | 50 ms | 50 ms |
| Last gap | 0 ms | 0 ms | 0 ms |

Even a 60 Hz check [missed the 10 ms fault](phases.tsv) in three of eight frame alignments. On the [parallel teeth](support.tsv), waiting for the first gap worked. On the single bar, dropping all three at once worked. The extra catch changes which cup should fall first.

## The fix that hid a mistake

At 140 ms, switch from First gap to Last gap on the long catch. The number of wrong pixels on the second cut drops from **264 to zero** in the 960 × 720 front view. The second cut has yet to open. Go to **Inspect cut** after each change, then return to **Front**. Both shots now have 427 wrong pixels at that resolution, or 47 at 320 × 240. [Saved views](views.tsv) count material colors before lighting. The actual browser display scales with the window.

The choice for this shot is to release on the last supported instant, keep the original coordinates through both breaks and give the cut its own construction rule. The [transfer notes](production.md) show how to do this with sprites or meshes and when a different decision wins. A model can establish that two painted marks disagree. We have no player recognition results.

The page opens in English and has a language menu. For example, [open it in Korean](https://dlcksghl159.github.io/realism-lab/tray/?lang=ko). Arrow keys on the slider move one millisecond at a time. Replay starts only on request. The offline check is `python -B -S studies/tray/check.py` with Python 3.10 or later.

Original code under [MIT](../../LICENSE). Original writing, data and artwork © 2026 Realism Lab contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
