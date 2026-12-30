# One clock for the tray and one for the wood

[Results](README.md) · [Original plan and dimensions](plan.md) · [Production notes](production.md)

This is an authored miniature. It gives a definite answer to the question of which foot is still supported. It also lets the artist change the Moon cue without redrawing the trajectory. The original proposal used a tilted stack. Independent square feet avoid an ambiguous tipping point, changing friction and cup-to-cup collisions. All dimensions and times are choices for this example.

## Establish departure from geometry

Take the center of each square base as the origin in plan. Its footprint spans ±26 mm on each axis. The base extends from y = −14 to 0 mm, with y increasing downward. The cup stays within that footprint. Each of two banks has four 7 mm wide teeth. A bank alone has symmetrically placed patches on both sides of both axes. Until they clear the base, four equal upward reactions could balance a centered load with zero net moment. We assume rigid, frictionless surfaces with no pressure limit. A single tooth off to one side would need a different argument.

For a bank with initial edge q, each tooth starts at |z| = q + min(t, 100)/4 and extends out to 50 mm. The positive overlap length in plan is the greater of zero and 26 minus the current edge. The bank clears at 4(26 − q) ms. The two edges under Moon in the long-catch take start at 16 and 3.5 mm. They clear at 40 and 90 ms. In the single-bar control all the teeth start at 11 mm and clear together, as if one bar drove them. The drive linkage is omitted.

The cup and the translating rail use [gravity from rest](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/motion-of-free-falling-object/) with 9.8 m/s² and no air drag. At age s in milliseconds the drop d in millimetres is 49s²/10000. The vertical intersection is the common length of [d − 14, d] and [0, 5]. Multiply this by 28 times the sum of the two overlap lengths to obtain the intersecting volume in mm³. For the Moon at 65 ms with First gap, the calculation is

```
s = 65 − 40 = 25
d = 3.0625
inner overlap = 26 − (3.5 + 65/4) = 6.25
volume = 3.0625 × 28 × 6.25 = 535.9375 mm³
```

The longest premature start in this schedule is 50 ms. Its drop of 12.25 mm still leaves part of the base above y = 0 at clearance. This makes the entire early interval a positive-volume conflict, excluding the endpoints. The larger bowl never enters it. A longer delay, tapered foot or a second obstacle needs a fresh overlap calculation.

[Support records](support.tsv) cover all 36 tray, cue and cup combinations. The first and final clearance times come from the tooth edges. The cue is the artist’s choice. The two duration columns count intersections and motionless waits without support. `mid_mm3` is the intersection halfway between the cue and final clearance. `later_error_mm` compares the two vertical positions at the later event. `end_error_mm` compares them at 210 ms. It is the worst vertical mismatch in this time window because the two downward speeds diverge until both cups are moving and then differ by a constant.

[Phase records](phases.tsv) keep the 11 nonempty error intervals. For each rate f, take presentation times 1000(n + p/8)/f ms for nonnegative integer n and p from 0 through 7. Count times strictly inside the interval, keeping the eight counts in order. This deliberately excludes the ambiguous display instant at equality. The phases are a sensitivity check. They do not specify an expected failure probability.

## Carry a point through the second break

For the [rail coordinates](plan.md#two-breaks-in-one-rail), subtract the original center height and depth before sampling. The roll at 80 ms turns (y, z) into (−z, y). The rail has moved outward 12 mm and down 31.36 mm. A point born on the second cut consequently has two plausible addresses.

| Address | x | y | z |
| --- | ---: | ---: | ---: |
| Original stock | 72 | y | z |
| Captured at birth | 84 | 31.36 − z | y |

Both mates get the same address under either rule. Returning a piece to its old position and evaluating the room pattern again can also give a spurious match. Here we freeze the sample values at their display pose and compare them at corresponding original points.

[Material records](grain.tsv) use 2 mm cells centered 1 mm from the boundaries. The fixed and moving broad faces each contribute 2,304 samples across the two sides. Each break contributes 128 pairs, including the stationary mate of the first break. The second set starts at age 80 ms, even though its projected opening is zero then.

- `shifted` counts changes in the unwrapped phase from the plan. `max_phase` is the largest absolute change in those phase units, kept as a rational number. These are pattern coordinates. They do not measure pixel distances.
- `wrong` counts color changes. At 120 ms the room projection shifts all 2,304 moving samples. Only 1,855 change color. Repeated colors can hide motion.
- `pair_disagree` counts pairs whose two visible materials disagree when aligned. `pair_agree_wrong` counts pairs where both give the same wrong answer. At 120 ms the room rule gives 119 and 6 on the second break. Storing new points at birth gives 0 and 100. Preserving the original stock gives 0 and 0.

The [construction check](core.tsv) holds the correct coordinates fixed at 120 ms. Both rails have the same patterned broad faces. Their interiors differ everywhere on the sample grid. The plain core uses its own material identity. This deliberately severe control treats the facing as having zero thickness and the cut as having no kerf. Real facing, chips and glue can remain visible near the border. The fine finish and edge light in the illustration are outside the six-color measurement.

## Which part is visible?

The [view table](views.tsv) uses an orthographic camera with a 444 mm horizontal field, centered at (0, 54, 0). The front yaw is 27°, the rear yaw 207° and the elevation 21°. The 480 rows cross three trays, four cue rules, two views, two widths and ten clock readings. Some clocks intentionally revisit the same pose. Each row is a deterministic exposure.

The software renderer samples the center of each pixel and keeps the nearest surface. Four columns count the projected fixed broad faces, moving broad faces and each break, including occlusion. The last four count wrong colors for the room rule on the moving faces and two breaks, then for the birth rule on the second break. These are flat material passes at fixed sizes. The page draws another resolution for presentation, with a smaller buffer during slow replay. The WebP illustrations are lossy and play no role in the counts.

| Long catch, front at 960 × 720 | Moon age | Second cut visible | Wrong at birth |
| --- | ---: | ---: | ---: |
| First gap at 140 ms | 100 ms | 338 | 264 |
| Last gap at 140 ms | 50 ms | 0 | 0 |
| First gap at 160 ms | 120 ms | 550 | 427 |
| Last gap at 210 ms | 120 ms | 550 | 427 |

Equal age fixes the pose of the moving rail. It need not fix occlusion by the other cups. In the rear view at 120 ms of rail age, the moving broad faces cover 2,253 pixels with First gap and 3,972 with Last gap. In front only 234 are visible in either take. The moving face of the first break also turns away from the front camera. Its stationary mate can occupy 970 pixels there with zero room-color errors while the moving mate is wrong on 102 of 128 grid samples.

## Reproduce

From the repository root, use Python 3.10 or later.

```sh
python -B -S studies/tray/check.py
```

The [offline check](check.py) regenerates the four model tables in memory, intersects the physical boxes independently, recomputes paired colors with exact fractions and checks the view schedule. For each distinct open second cut seen from the front, it sends rays from pixel centers directly to the cut plane. A ray survives when it hits the inner end face and misses the tip across the gap. All other parts of the tray sit farther back in z. This second projection calculation covers two ages and two resolutions. Rear occlusion and the full view table require the renderer.

With Playwright and its Chromium binary installed, the following checks also read the local page.

```sh
node studies/tray/capture.mjs
node studies/tray/verify.mjs
```

- [Capture](capture.mjs) regenerated 480 view rows in Chromium 145.0.7632.6. Of 384 image comparisons, 48 matched intact poses and 336 compared actual flat pixel differences with the material counts. The JavaScript model also agreed with 108 rows from Python on contact and color results.
- [Interaction replay](verify.mjs) exercised touch, keyboard controls, replays and all nine languages, including 320 and 375 CSS pixels with 200% root text. Across 145 screens it made 18,807 repeated element checks and confirmed identical pixels across 37 language changes. These checks establish behavior in that browser. Screen reader use, physical handsets, native speaker review and player recognition remain open.
- To intentionally replace the four model tables, run [measure.py](measure.py) with `--save`. To replace the view table and the two WebPs, use `capture.mjs --save`. Ordinary checks write no study files.
