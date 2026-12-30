# Can one spacing survive a closer view?

**Exploratory follow-up.** We asked this after seeing the reversal between 4 and 8 metres in the [planned cases](frames.tsv). The 160-pixel spacing works at one depth and the 240-pixel spacing at the other. The timing of the second exposure looks important. This check is separate from the [original plan](plan.md).

## Scope fixed before the sweep

Keep the same two motions, 60 frames per second, 400-pixel focal length, 120-pixel windows and 2 metres per second of lateral travel. Treat each pass as a constant-depth shot. Vary the depth over the **entire** closed interval from 4 to 16 metres. Let the center enter at any offset relative to display refresh. The first sampled position can fall anywhere from zero up to, but excluding, one frame after entry. Poses remain quantized to displayed frames. Both loops continue across gaps.

Vary the distance between the two leading edges from 120 to 240 pixels in whole pixels. Touching windows form a single interval. A spacing survives if **no pair** of starts of the two loops gives the same visible sequence on any pass. Include quiet views. Count exact collisions only. Use exact interval bounds to cover continuous depth and entry offset. Verify a concrete witness for each rejected spacing.

Then try the same sweep at 2.2 metres per second. Report every surviving spacing, including an empty set. We expect spacing to be sensitive to speed. A result applies only to these idealized clips and camera assumptions.

## Only two spacings survive

At 2 m/s, **144 and 145 px** are the only surviving spacings. At 2.2 m/s none of the 121 survives. These values belong to this constructed motion, projection and display clock. Even a single frame that differs is enough to rule out an exact match. This tells us nothing about whether a person can recognize the cart.

Record **which parts of the loop** each opening exposes. At 4 m and 2 m/s the 160-pixel layout shows frames 0–35 and 48–83 of a 96-frame loop, relative to entry. Moving the second opening to 240 pixels shows frames 0–35 and 72–107. The last 12 now repeat part of the first look.

## A short proof for every failure

Start both loops at frame 54. The first 78 frames agree. Both tabs rise and fall once in that stretch. This one pair of starting phases suffices to demonstrate every failed setting. Let the first sample come 0.95 frames after the tab enters.

- For spacing through 143 px at 2 m/s, use the nearest depth of 4 m. Both windows finish inside those first 78 samples. At 2.2 m/s this works through 145 px as well.
- At 146 px and above, choose a depth that puts exactly 96 frames of travel between the two leading edges. At 2 m/s the depth in metres is `1280 / spacing`. At 2.2 m/s it is `1408 / spacing`. Both are in range. The first opening shows at most 78 frames and the second shows precisely those frames again.

[The check](check.py) directly projects each of those 240 witnesses. The main search also allows different starting phases for the two motions. That matters for checking the surviving spacings.

## What if we lose just one sample?

After the sweep we went back to the two surviving spacings. Use 4 m, 2 m/s, the same 0.95-frame offset and the same start at 54. Both spacings expose frames 0–35 and 43–78. Cart A and cart B differ **only at frame 78** in those views. Omit that last sample and two starts on each cart become ambiguous again. The clock can even be shared for one of those pairs.

```sh
python -S studies/dissent/view.py 1100001100000000 1100000110000000 0:36 43:79 --hold 6
python -S studies/dissent/view.py 1100001100000000 1100000110000000 0:36 43:78 --hold 6
```

This removes an observation from the record. An actual dropped frame can have other consequences, including holding a previous image or changing the timing of what comes next.

## Covering a continuous range of shots

Let `v` be lateral speed, `z` be constant depth and `q = 60 z / (400 v)` be frames per pixel. Let `u` be the entry offset in frames. The four opening edges are at `x = 0, 120, P, P + 120` for spacing `P`. The first frame at or beyond an edge is

```text
t = ceil(x q − u)
```

Suppose the four frame cuts are `0, w, s, e`. The first exposure is frames `[0, w)`, the second `[s, e)`. For every edge the same offset must satisfy

```text
x q − t ≤ u < x q − t + 1
```

These four intervals have a common point exactly when their largest lower bound is less than their smallest upper bound. The zero edge enforces `0 ≤ u < 1`. For any two different edge positions, with differences `dx > 0` and `dt`, this requires

```text
(dt − 1) / dx < q < (dt + 1) / dx
```

Intersect these bounds with the range of slopes from the camera. Touching edges must give the same frame cut. The [search](depth.py) only has to try a few integers per first width.

1. At fixed `q`, either window contains the floor or ceiling of `120 q` frames. Their counts differ by at most one. Stop increasing the first width when no phase pair matches the first window.
2. Since `|120 q − w| < 1` and `|P q − s| < 1`, possible second starts lie between `floor(P (w − 1) / 120)` and `ceil(P (w + 1) / 120)`, inclusive.
3. For each pair of windows, keep the same two phases through the gap. Test whether a matching pair exists and whether all four edge cuts fit a single pass. Project the resulting motion again to check any witness.

**A second calculation for the survivors.** As depth changes, the order of fractional edge times can change only when `q dx` is an integer for some edge separation. Inspect every crossing and the midpoint between successive crossings. At each slope, try offset zero and each fractional edge time. The cuts are constant from each such offset up to the next, including the lower endpoint. This gives 671 distinct cut triples for 144 px and 726 for 145 px. Applying each as a mask to both sets of 96 phase histories yields no shared sequence.

```sh
python -S studies/dissent/depth.py
python -S studies/dissent/depth.py --witnesses
```

If depth changes during the pass, an edge clips before the center, frames drop or the pose changes continuously, record the actual exposed frames instead. [Back to the example](README.md)
