# One extra vertex on each flank

![Three cut wheels in front of the sky clock. The outer wheels turn together, the middle one in the opposite direction.](../../docs/media/moon/wheels.webp)

*An in-engine close-up of the 48, 33 and 20 tooth wheels. The displayed resolution hides some of the defects this test can measure.*

We added a point at the pitch circle of each flank. The daylight between two of the wheels shrank. They also passed through one another **more often**. A level of detail switch can change a joint even if the centers, teeth and speed stay fixed.

## Change the drawing first

The [tooth profile](bench.py) samples a 20° involute with straight root relief, flat tips and chamfered faces. [Gear Drawing](https://arc.id.au/GearDrawing.html) explains approximating an involute with segments. [KHK’s FAQ](https://www.khkgears.co.jp/gear_technology/faq/) discusses play between teeth. Here we are trying to make a small moving prop look convincing. The shortest outline distance is a proxy for visible daylight. It is neither a backlash measurement nor a manufacturing tolerance.

[Before sampling](mesh-plan.md) we set two conditions on the widest XY section. No pose may exceed 0.000001 mm² of intersection, and even the widest gap must be within 0.15 mm. Each cell includes both ends of one pitch and 119 intermediate poses. The two endpoints have the same intended alignment. All ten deliberately misphased controls overlapped at every pose. The five pairs each use the same 1.4 mm module.

| Teeth | Hits at nominal spacing, coarse / fine | Hits at +0.02 mm, coarse / fine | First passing offset, coarse / fine |
| --- | ---: | ---: | ---: |
| 48 and 33 | 36 / 66 | 0 / 56 | 0.02 / 0.10 mm |
| 33 and 20 | 0 / 0 | 0 / 0 | 0 / 0 mm |
| 12 and 29 | 40 / 40 | 34 / 34 | 0.05 / 0.05 mm |
| 17 and 21 | 0 / 0 | 0 / 0 | 0 / 0 mm |
| 42 and 57 | 75 / 121 | 63 / 121 | 0.10 / 0.20 mm |

On the first pair at nominal spacing, the maximum gap fell from 0.0774 to 0.0168 mm. A closer approximation filled some previously empty space. At +0.20 mm the coarse wheels cleared one another but both clock pairs failed on daylight. We selected the least expensive common pass, 9,610 gear triangles and +0.02 mm at **both** contacts. If both tiers had to share an animation, +0.10 mm passed all four clock cases in the first screen. We only shipped and retested the coarse version. [All 8,470 observations](mesh-runs.json.gz) · [Breakdown](mesh.json)

## Run until the same teeth meet again

The [packed wheels](orrery.py) use integer coordinates relative to each pivot. This breaks exact angular symmetry. [At runtime](../../web/moon/movement.js) a shared phase drives all three. The signed multipliers are 1, −48/33 and 48/20. We checked the rotation assignments at 79,201 inputs, then sampled the decoded shoulder of each pair at 120 intervals per pitch through its entire repeat. Least common multiples save a sweep over many repeated pairs.

| Pair | Pitch periods | Poses | Hits | Maximum gap |
| --- | ---: | ---: | ---: | ---: |
| 48 and 33 | 528 | 63,361 | 0 | 0.08577 mm |
| 33 and 20 | 660 | 79,201 | 0 | 0.10697 mm |

**This is a sampled section.** It leaves the time between samples, other sections, bearings, nearby props and final GPU precision untested. These are correlated alignments. [Plan](closure-plan.md) · [Measurements](closure-runs.json.gz) · [Model digest and scores](closure.json)

## A bound that survives every angle

A different check works on the three nested rings. All rotate rigidly around the center of the sphere. The length of any point from that center is invariant under any combination of those rotations. The widest point of an inner shell must have a smaller radius than the nearest point of the next one. We kept 70,352 triangles and excluded 1,368 on the deliberately shared pins and collars. The drive train is separate.

A first bound projected each triangle onto the direction of its centroid. It failed on the plinth. The broad face numbered 5,268 extended sideways across the centerline, depressing the lower estimate even though the face lay over 16 cm below the pivot. A second, **post hoc** bound takes the distance from the pivot to each face’s axis-aligned box. The face is inside the box, so this too is a lower bound. Take the larger of the two **per face**, then the minimum over faces. Allow an extra 0.001 mm of error on each surface.

| From inside to outside | Centroid bound | Combined bound |
| --- | ---: | ---: |
| Moon to innermost ring | 11.596 mm | 11.737 mm |
| Inner to middle | 5.781 mm | 5.891 mm |
| Middle to outer | 5.751 mm | 5.842 mm |
| Outer to fixed support | −7.128 mm | 4.290 mm |

A negative bound is inconclusive. Positive separation holds under common-center rotations for the tested surfaces in this coordinate model. It says nothing about intentional contacts, translated or deforming parts, or volumes that enclose other volumes. Use the [short version with your own buffers](../../skills/realism-lab/references/clearance.md#nested-rigid-parts).

## Reproduce

Run `python -S studies/moon/mesh_score.py` and `python -S studies/moon/closure_score.py` for the archived observations. For the full capture use Python 3.10, NumPy 1.26.4 and Shapely 2.1.2. Install the pinned JavaScript packages with `npm ci --ignore-scripts`. The decode command expects the game’s `globe.bin` in `docs/moon/workshop`. Use `--build` on the Node command to check a fresh local bake instead. The final option verifies the game file against its recorded hash.

```sh
python studies/moon/tooth.py
node studies/moon/closure.mjs
python studies/moon/closure.py
python -S studies/moon/closure_score.py --model
node tests/shells.mjs
```

The Python sweeps compare decompressed records byte for byte. Small math-library differences may change a trailing decimal. Compare the measurements in a clean checkout before replacing an archive.
