# Mulberry

[Watch the film](https://dlcksghl159.github.io/realism-lab/shade/) · [Fold the taper](https://dlcksghl159.github.io/realism-lab/shade/#en/paper/306/taper/chord/60/-14/80/24/18/100/move) · [Tilt the lamp](https://dlcksghl159.github.io/realism-lab/shade/#en/scrim) · [Player controls](../../web/shade/desk/)

[The question](../origins/) · [Plan](plan.md) · [First result](first.md) · [What broke on the second stage](reserved.md)

**The same photograph can hide two problems.** A lantern is supposed to open behind a lit cloth. Its folds should keep their painted detail. The player should see the reveal only when the rear cue starts. We borrowed one constraint from [paper lantern makers](../origins/makers.md) and another from [theatrical lighting](../origins/screen.md).

Start with the paper in full light. Then stop it and test for light escaping behind the scrim before the cue. Keep a stationary and an empty comparison. Changing the screen light alone cannot repair a stretching picture. Preserving the length of the painted paper cannot put the lamp in the right place.

[![A glowing flower on a paper lantern by the window. Play Mulberry.](../../docs/media/shade/garden.jpg)](https://dlcksghl159.github.io/realism-lab/shade/)

[The film](studio/) follows a circular shade with a camellia print over twenty seconds. [Compare the fourth cut](https://dlcksghl159.github.io/realism-lab/shade/#en/shots/306/wipe/54) against the live scene. The taper and the stage screen are separate tests.

## A fold on a taper

At full extension each hoop is 20 mm below the previous one. In the second shade the radius also grows by 3 mm per hoop. Lift the bottom to half height. The [original crease](reserved.md) loses 2.33 mm across the entire strip. Some sections get shorter while others get longer.

Place the crease on the **perpendicular bisector** of the segment between the current supports. The two links have a combined rest length `L` and a current end-to-end distance `d`. In a meridian section, move the midpoint inward by `sqrt((L − d)(L + d)) / 2`. At full extension that displacement is zero. For the taper it includes a change in height.

| Taper at half height | Scale | Fold radially | Fold perpendicular to the chord |
| --- | ---: | ---: | ---: |
| Worst absolute change on one half | 4.892 mm | 1.379 mm | < 0.000001 mm |
| Loss of lateral area | 48.38% | 5.44% | 4.56% |

The updated rule keeps both lengths through [all 122 profile checks](chord.tsv). But the narrowest crease still loses 11.60% of its resting circumference. We have a useful model for the cross section. We have **no** area-preserving sheet. At the tightest allowed position the crease clears a support by 2.51 mm. Keep compressing past the offered range and the new rule fails too. The first whole degree where the crease would pass its neighbor is 69°. The helper refuses that input.

## Check the limiting ray before sampling more pixels

At 53° of compression the tapered shade catches some early light, even though our original 8,064 samples missed every bit of it. At the center of the bottom rim, a ray back toward the source reaches the lit screen 3.325 mm inside the cutoff. See [the geometric bound](reserved.md#one-patch-between-the-samples).

| Sample points per pose | Cylinder at 45° | Taper at 53° | Corrected taper at 53° |
| ---: | ---: | ---: | ---: |
| 8,064 | 0.00 | 0.00 | 0.00 |
| 32,256 | 27.06 | 19.79 | 23.31 |
| 129,024 | 18.08 | 17.36 | 13.64 |
| 516,096 | 21.46 | 20.45 | 17.04 |
| 2,064,384 | 21.04 | 19.53 | 17.16 |

Each cell estimates the projected area receiving direct light, in square millimetres, from the raised seat with a bowed screen. [Finer grids](tight.tsv) disagree about the extent even after they agree about presence. More points need not move the result in one direction.

### What would it cost to stop the leak?

The top of the lit patch is 345 mm above the lowest paper. At its closest, the bowed screen has only 93 mm of depth to the widest hoop. The downward beam has to fall over 345 mm in that gap. Require another 10 mm of vertical clearance. The needed angle is about 75.320° from horizontal at the closest setting. Alternatively, at 68° the gap must be at least 143.430 mm. Round up to whole degrees or millimetres.

| Option | Intensity to match flat-screen irradiance | Worst clearance | With 10 mm less depth |
| --- | ---: | ---: | ---: |
| 68°, same position | 2.67 × | −114.82 mm | Already fails |
| 76°, same position | 4.13 × | +28.00 mm | −12.11 mm |
| 68°, move screen away by 51 mm | 2.67 × | +11.41 mm | −13.34 mm |

Both fixes satisfy the first new requirement and fail the additional shift. [See each beam and pose](beams.tsv). For a moving curtain, use the **smallest gap over its motion**, the entire beam spread and the lowest moving part. Include the feet, tassel and bottom cap if those matter. Adding 10 mm of vertical clearance is different from tolerating 10 mm of lost depth. A steep light also costs intensity. Equal brightness at the center of a bowed screen cannot guarantee equal brightness across its width.

### A separate editorial choice

A backing or a deliberate fade can hide a subject that emits its own light. In our simple model the early contribution through the real screen is 0.28 for a unit-emitting patch even when the direct beam misses it. With a fully opaque backing it is zero. With a crossfade from a screen-only render at weight `u` the subject appears as `0.28 u`. At zero it is hidden. At one it matches the open view. A backing needs somewhere to go. A crossfade cannot reproduce a moving edge or parallax on its own. None of these numbers predicts when someone will recognize the subject.

## Run the test

From the repository root, Python 3.10+ checks the saved rows against independent geometry and lighting calculations. Node 22 rebuilds the profiles, casts the rays and compares the ledgers. No packages are needed.

```sh
python -B -S studies/shade/check.py
node studies/shade/first.mjs
node studies/shade/second.mjs
node studies/shade/separate.mjs
node studies/shade/follow.mjs
```

Reuse the [two-link and beam helpers](../../skills/realism-lab/scripts/pleat.mjs) in your project. See [why the crease moves](../../skills/realism-lab/references/surface.md#fold-a-painted-strip) and [how to bound light spill](../../skills/realism-lab/references/space.md#when-a-screen-reveals-a-subject-too-soon).

These are deterministic calculations on two related props and one simple rig. See the [measurement definitions](first.md#how-to-read-the-rows) before using a number. The [reader test](plan.md#reader-test) remains open.
