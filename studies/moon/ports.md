# The same walk, 5.71 mm apart

A tool can report clean contacts and still deliver a skating foot to a player. We loaded exactly the same binary glTF into two readers. At one instant during a turn the left middle toe was **5.71 mm** from the position in the other reader. The whole animal is roughly 53 mm long.

[Use the helper](../../skills/realism-lab/references/keys.md#restart-a-rigid-action-in-godot) · [Rebuild these checks](README.md#the-delivery-files) · [What's in the kit](kit.md)

## Verify the files first

We applied the [updated front stance](inside.md) to three rigid hierarchies, exported four actions and tested full-rate and reduced leg tracks. The in-place loops cover four full cycles. We applied the matching external travel before measuring contact. Wake opens and closes over three seconds with moving hands, gears and feelers.

| Model | Triangles | Dense bytes | Selected bytes |
| --- | ---: | ---: | ---: |
| Field | 33,524 | 1,452,728 | 1,421,348 |
| Table | 102,516 | 3,602,324 | 3,570,948 |
| Macro | 199,752 | 6,131,824 | 6,100,444 |

In Three.js r180 we sampled the four actions at 960 Hz for marker checks and 240 Hz for the surface pairs. All six files met the [delivery checks](kit-plan.md), including the two loop seams and the lift attachments. The same rig drives all three meshes. Worst planted drift on the selected files measured 0.08337 mm and vertical offset reached 0.01766 mm. The largest marker difference from the dense version was 0.07442 mm. The 0.075 mm reduction reduced each **complete file** by about 31 kB, far less than the saving for animation alone in the [previous experiment](keys.md).

[Export](kit.py) · [Actions](kit.mjs) · [Capture](delivery.mjs) · [Measurements](delivery-runs.json.gz) · [File hashes and results](delivery.json) · [Scoring](delivery_score.py)

## Rate on import

We compared 31 positions in world space, including knee and ankle pivots, toe probes, pads, hands, lids and two body points. Each action started on a fresh instance of each of the three selected files. Godot 4.8 stable loaded them through `GLTFDocument.generate_scene` at three bake rates. Trimming was off and immutable tracks were removed. The common measurement clock was 240 Hz.

| Bake rate | Worst marker discrepancy | Worst horizontal drift | Worst vertical offset | Instants over 0.1 mm / 5,052 |
| --- | ---: | ---: | ---: | ---: |
| 30 | 5.710959 mm | 3.954587 mm | 1.181994 mm | 2,268 |
| 60 | 1.881067 mm | 0.134688 mm | 0.028265 mm | 1,944 |
| 120 | 0.000100 mm | 0.083371 mm | 0.017656 mm | 0 |

The first distance compares readers. The other two compare planted pads to the intended anchor and the floor in Godot. This file's original simulation used 120 Hz. Even after reduction, kept keys land on that grid. At 30 Hz, inspect Across at sample 524 of 0–768. At 120 Hz the 20 tracks of Across contained 7,700 keys in Godot, vs 5,636 in Three. A smaller download and fewer runtime keys are separate goals.

[Plan and Godot references](reader-plan.md) · [Engine script](readback.gd) · [Comparison](ports.mjs) · [Measurements](reader-runs.json.gz) · [Report](reader.json) · [Scorer](reader_score.py)

## What survives a cut

After playing Across, a direct switch to Walk kept 48.90 mm of root translation relative to a fresh load. Even without any root difference, Wake into Creep left the minute-hand marker 1.31 mm away. A stationary channel can be absent in the destination clip.

For the follow-up, place the model under a rotated and translated game object. Try all 16 ordered pairs of actions on three models, switching 37% of the way into the first action and at its endpoint. Include restarts. Check the beginning, one eighth of the way through and the end of the second action against a fresh load. Use the 120 Hz reader.

| Transition | Switches exceeding 0.01 mm / 96 | Worst point difference |
| --- | ---: | ---: |
| Direct cut | 48 | 145.14 mm |
| Stop with state retained, then cut | 48 | 145.14 mm |
| Restore the owned local poses before playing | 0 | 0 at recorded precision |

The largest difference came from a toe on Across into Wake, mid-action. The owning game object stayed put in every test. A nonexistent clip request left the previous action and the measured points unchanged. This is a hard restart for a rigid hierarchy. Use a different transfer when you want to keep the movement or blend between running poses.

[Plan](switch-plan.md) · [Harness](switch.gd) · [Helper](../../skills/realism-lab/scripts/rigid_player.gd) · [Recordings](switch-runs.json.gz) · [Report](switch.json) · [Scoring](switch_score.py)

These numbers describe one glTF design, two specific reader builds and direct runtime imports. They do not predict a different engine, editor conversion, geometry simplification, skinned animation, material rendering, perceived smoothness or memory use.
