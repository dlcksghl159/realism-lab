# The key that keeps a foot still

Save a walking machine as a file. Open it in the game. Stop on any exported frame. The position checks pass for all **nine** versions. Now inspect the knee **halfway between** those frames. In one layout the pad stays perfectly still while the pin centres move apart.

These clips deliberately keep the compact stance for the whole comparison. [A later triangle test](inside.md) found a problem in that original motion.

[Apply this to your own clip](../../skills/realism-lab/references/keys.md) · [Motion and IK](gait.md) · [Rebuild](README.md#check-the-exported-walk)

| World, 30 Hz | Chain, 30 Hz |
| --- | --- |
| ![A flat gold end protrudes from behind the bronze pin.](../../docs/media/moon/world.webp) | ![The end fits below the round bronze housing.](../../docs/media/moon/chain.webp) |
| The left front knee centres miss by 1.310 mm. | The same link ends meet. |

Sample 688 of 0–3,072, about 0.717 s, halfway between saved keys. Look behind the pin at the top of the strut on the right. The error is measured between pivot positions. The surrounding metal still overlaps. These are Blender Cycles close-ups of the same low-detail geometry frozen at the [transforms read by Three](still.mjs), with the same camera in body space.

## The same animation in three layouts

We captured one [3.2 second turn, reversal and stop](bake-plan.md) with the compact rig. The simulation runs at 120 ticks per second. Save every fourth, second or single tick. Reimport each binary glTF in Three.js r180, then play through the mixer at 960 sample times per second. There are 3,073 poses per clip including the last one. We checked 18,438 leg samples and 10,374 planted pad readings per clip.

- **World** keys each rigid piece in scene coordinates. An ankle staying still needs no help from the other parts.
- **Root** gives the same pieces a common moving parent.
- **Chain** attaches each shin to a thigh and a shoe to each shin, under the moving root. Only rotations need to change along the leg.

| Layout and rate | Added bytes | Worst knee separation | Worst horizontal drift | Worst planted height error |
| --- | ---: | ---: | ---: | ---: |
| World 30 | 92,356 | 1.310 | <0.001 | <0.001 |
| World 60 | 170,752 | 0.785 | <0.001 | <0.001 |
| World 120 | 327,424 | 0.239 | <0.001 | <0.001 |
| Root 30 | 52,380 | 1.014 | 0.270 | <0.001 |
| Root 60 | 96,956 | 0.663 | 0.068 | <0.001 |
| Root 120 | 186,048 | 0.205 | 0.017 | <0.001 |
| Chain 30 | 35,704 | <0.001 | 0.602 | 0.092 |
| Chain 60 | 66,444 | <0.001 | 0.151 | 0.028 |
| **Chain 120** | **127,888** | **<0.001** | **0.038** | **0.008** |

Distances are in mm. Rates are keys per second, independent of the player's display. Every measured saved pose agreed with the source within 0.0001 mm. Only Chain 120 met all the [planned limits](bake-plan.md) between keys too. The **live** version instead interpolated the root and the ankle targets and solved the links again for each displayed pose. Its measured errors on this route rounded to zero at six decimal places in mm. That version needs the solver at runtime.

[Exporter](tracks.mjs) · [Reader](reader.mjs) · [Sample measurements](bake-runs.json.gz) · [Per-leg, turning and key splits](bake.json) · [Scorer](bake_score.py)

## Keep the keys that matter

We kept the root at 120 Hz. Each leg can have its own timeline shared by three local rotations. Give each leg the same key count and choose where those keys go. The original route and room seeds 961–972 make 13 motions, each exported with 12 reductions and one full-rate control. All 169 files passed the Khronos validator without errors or warnings.

- **Uniform** takes the nearest tick to each equally spaced time.
- **Angle** inserts a key at the worst local rotation discrepancy, then repeats.
- **Markers** does the same using the largest position discrepancy at a knee, ankle, pad centre or toe probe.

The insertion methods only see the original ticks. The scorer compares the files **after** import at eight times the source rate. A pass requires all marker differences from the full-rate file and the horizontal and vertical errors of planted pads relative to their intended contacts to stay below 0.1 mm. A single outlier fails a clip.

| Fraction retained | Uniform passes / 13 | Angle passes / 13 | Markers passes / 13 | Worst marker error for each method, mm |
| ---: | ---: | ---: | ---: | --- |
| 50% | 0 | 1 | 1 | 2.546 / 0.821 / 0.631 |
| 67% | 0 | 10 | 11 | 2.568 / 0.154 / 0.149 |
| 80% | 0 | 13 | 13 | 2.568 / 0.057 / 0.052 |
| 90% | 0 | 13 | 13 | 2.259 / <0.001 / <0.001 |

At 80%, Markers produced a smaller worst distance in two clips than Angle and tied in eleven. The selection by bytes favors Angle by just 48 bytes **over all 13 files**. It saved 307,496 bytes of 2,722,428 in animation overhead, about 11.3%. Keeping 20% fewer leg keys does not cut the animation by 20%. The root is unchanged and independently timed legs add time arrays.

[Plan and practitioner sources](keys-plan.md) · [Selection code](../../skills/realism-lab/scripts/keys.mjs) · [Measurements](keys-runs.json.gz) · [All cases](keys.json) · [Scoring](keys_score.py)

## Spend an error budget

A still leg hardly needs any keys. Let each chain stop once its remaining marker difference at every original tick falls within a tolerance. We reloaded six variations of the original 13 routes and twelve further room paths (seeds 973–984). The new batch was checked separately before pooling. The 0.1 mm **delivery** limit stays the same in every row.

| Rule | Passed before / 13 | Passed on new paths / 12 | Peak difference from full clip | Worst stance slip | Added bytes saved |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full rate | 13 | 12 | 0 | 0.0617 | 0% |
| Angle, 80% | 13 | 12 | 0.0566 | 0.0617 | 11.31% |
| Markers, 0.030 mm | 13 | 12 | 0.030005 | 0.0617 | 23.57% |
| Markers, 0.050 mm | 13 | 12 | 0.0500 | 0.0617 | 27.52% |
| **Markers, 0.075 mm** | **13** | **12** | **0.0750** | **0.0841** | **30.45%** |
| Markers, 0.100 mm | 0 | 1 | 0.099994 | 0.1117 | 33.38% |

All distance columns are in mm. The last row is the useful failure. We held the change from the original to less than 0.1 mm in every clip, but 24 of 25 clips exceeded the contact limit. The full-rate version already had a little slip when interpolated. A new error can add to it. At the tightest stopping threshold one reloaded file exceeded its selection tolerance by 0.000005 mm, well within the separate delivery check.

At 0.075 mm the six tracks per clip retained between 43.6% and 77.3% of their source samples, with a median of 60.1%. Across 25 exports the extra bytes over the same static model went from **5,316,972 to 3,697,756**. Each test file also contains a complete low-detail beetle. The saving applies to the animation portion alone. Filenames in the root node and JSON padding can change file size by a few bytes.

[Error plan](limit-plan.md) · [150 exports](limit-runs.json.gz) · [Both groups](limit.json) · [Scoring](limit_score.py)

## What survives a change of game?

Preserve timing-critical events and the root. Attach probes to what touches the world. Inspect the worst interval before comparing key counts. Reload through the same importer the player will use. Check the contact **and** the moving surfaces. This rig can pass the numerical plant test while the shin hits the body. These are rigid pieces, linear time channels, one simulation rate and one glTF reader. Nothing here establishes a safe percentage for another clip, production codec, skinned mesh or display distance. We did not measure decode speed or viewer preference.
