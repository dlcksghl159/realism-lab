# The point that went the wrong way

[Run case 340](https://dlcksghl159.github.io/realism-lab/arc/) · [See a late detection](https://dlcksghl159.github.io/realism-lab/arc/?case=8320) · [Try a safe target](https://dlcksghl159.github.io/realism-lab/arc/?case=8)

[![At 62 ms the 24 Hz point overlaps by 3.5 mm. The 144 Hz point has 13.1 mm of clearance.](../../docs/media/impact/pair.webp)](https://dlcksghl159.github.io/realism-lab/arc/#film)

A blade rotates past the player. The animation looks right. The player takes damage in a spot that should be safe. The first thing to try is often a swept test along several points on the blade.

One of those points took a shortcut.

## The inside of a swing

Take zero-based row **8**, schedule 0. The damaging part begins 190 mm from the pivot. Its radius is 16 mm. The target's radius is 35 mm. A target centred at 137 mm is **2 mm inside the safe hole** even when perfectly aligned.

The attack turns 136° in 100 ms. At 24 Hz the first frame covers about 56.7°. The actual inner end follows a circle. The straight line joining its two sampled positions passes closer to the pivot. A sphere swept along that line can hit the safe target. On the outside of a swing, the same shortcut can miss a real contact.

The [protocol](arc-plan.md) includes stationary vertical capsules at three heights, a radial blade, five sampling rates and four phases. The [reference](arc_score.py) solves for the first angle analytically. The [replay](arc.mjs) never sees the answer. The first and last active poses count. A method with seven points sweeps seven spheres along the length, including both ends.

## What changing the frame rate fixed

Out of 13,884 true contacts and 25,644 misses at each rate, the following counts are errors.

| Hz | Whole blade at sampled poses, missed | Seven swept points, missed | Seven swept points, extra |
| ---: | ---: | ---: | ---: |
| 24 | 5,603 | 2,123 | 1,052 |
| 30 | 4,905 | 1,878 | 822 |
| 60 | 2,722 | 1,589 | 280 |
| 120 | 1,231 | 1,338 | 0 |
| 144 | 953 | 1,304 | 0 |

The ranking changes at high rates. Faster sampling shortens the chords. The seven points are still 150 mm apart. In row **340**, the target is centred at 875 mm between samples at 790 and 940 mm. Neither swept radius comes within the required 51 mm. At 24 Hz the long chord cuts inward far enough to hit by accident at 61.15 ms. At 144 Hz the shorter chords miss. The whole blade first touches at 59.54 ms. Separate direction of motion, temporal coverage and spacing along the blade.

## A late hit looks correct in a screenshot

The 9,882 geometry and duration combinations have 20 schedules each. There are 69,420 positive and 128,220 negative rows. A flip counts a combination that both hit and missed depending on schedule. Timing errors only include rows where the method and reference both hit. A method that misses many contacts gets a much easier timing test.

| Test | Missed | Extra | Flips | Median absolute error | Worst absolute error |
| --- | ---: | ---: | ---: | ---: | ---: |
| Blade at sample times | 15,414 | 0 | 2,091 | 3.979 ms | 41.666 ms |
| Tip chord | 56,678 | 0 | 447 | 0.016 ms | 5.948 ms |
| Seven chords | 8,232 | 2,154 | 1,054 | 0.047 ms | 21.018 ms |
| Expanded seven | 0 | 104,151 | 250 | 10.581 ms | 207.872 ms |
| Rotating interval | 0 | 0 | 0 | 0.000426 ms | 0.003213 ms |

For **expanded seven**, add 75 mm plus the maximum distance between the tip arc and its chord. This deliberately generous cover mostly proves how bad a final decision can be when made from a candidate test. The [crowd experiment](crowd.md) uses bounds to reject distant targets and then tests the survivors.

For **rotating interval**, use a fixed separating direction to rule out gaps. Bisect when unsure and require a measured overlap to report a hit. The [moving-direction follow-up](space.md) produced exactly the same archived rows here, including work counts. It helps on different motions.

The largest sampled delay occurs in row **8,320**, schedule 1. The analytic entry is 92.917112 ms. The first positive sample is at 134.583333 ms. Move the guard boundary between those times and an identical final damage total can conceal a different parry decision. The delay belongs to the query. The player may see additional delay in a rendered frame.

## Inspect or regenerate

[Rows](arc-runs.json.gz) · [Scores](arc.json) · [Portable implementation](../../skills/realism-lab/scripts/swing.mjs) · [Integration guide](../../skills/realism-lab/references/impact.md)

Run from the repository root with Python 3.10+ and Node 22. No network or npm packages required.

```sh
python -S studies/impact/arc_score.py
node studies/impact/arc.mjs
node studies/impact/arc.mjs --follow
node tests/swing.mjs
```

The outer index follows `cases()` in the Python scorer. Schedules use ascending rate, then phases 0, 0.23, 0.50, 0.79. Each row contains the four comparison times, the lower and upper bound of the rotating test, flags, then five work counts in table order. Times are integer nanoseconds with −1 for absent. Bits 0–3 mean budget limit, precision limit, unresolved interval and wide hit window. Work counts sampled poses or individual chord queries. Different operations have different costs. `arc.json` groups true positives, false positives, false negatives and true negatives for each method. Its timing and work summaries are median, 95th percentile and maximum.

Use `--write` on the original Node runner and then the scorer only in a disposable checkout. Keep a different motion or threshold in a new panel. The selected radii put many cases near a boundary. The observed rates do not estimate frequency in a shipped game.
