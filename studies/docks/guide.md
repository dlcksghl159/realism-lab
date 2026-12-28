# Why did the waypoint cross the screen?

A player turning right could see the next objective jump all the way to the other side and back. We found two separate mistakes. The layout scored a box smaller than the cue and sometimes accepted a collision. The camera code reversed the projected direction for some points that were still ahead of the eye.

![Three adjacent projections on a wide screen. The target jumps from the bottom right to the top left at 156 degrees and returns at 159. Keeping the undivided direction fixes the excursion.](guide.svg)

These exact positions come from a keyboard layout on the tender at step 127. At 156° the objective was **1.22 cm ahead of the eye**, inside a 10 cm near distance. The original cue moved from (1667, 632) to (40, 53). With the correction it moved to (1667, 667). Units here are local HUD coordinates, before placement.

## First check the artwork

The [old marker](https://github.com/dlcksghl159/realism-lab/blob/6dc28ce/examples/harbor/src/dashboard.gd) tested four directions and five distances with a penalty for an overlap. Its diamond has a half extent of 29. The stroke reaches 32.5 and the tip reaches 39. We tested a conservative 39-unit half square even when the tip was absent. A conflict means crossing the screen boundary or overlapping a reserved rectangle, including the actor proxy. An overlap in a transparent corner can count.

The [replacement](../../examples/harbor/src/waypoint.gd) leaves three more units of breathing room. Expand each blocker by 42 units, then search the desired location and first legal integer on each side of every edge. Give the previous centre a weight of 0.42 against a weight of 1 for the new target. Clear history on target or viewport changes. If a connector would cover the player or a button, use a directional tip. Check the line separately as a segment against 5-unit expanded blockers.

| [Layout test](guide-plan.md) | Eligible | Conflicts at 29 | Conflicts at 39 | Blocked links | Large steps | Hidden after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First 4 screens | 17,280 | 32 → 0 | 793 → 0 | 942 → 0 | 506 → 325 | 0 |
| Next 8 screens | 34,560 | 91 → 0 | 1,575 → 0 | 1,691 → 0 | 969 → 673 | 0 |

All screen and device groups cleared the preset gates. On the second set, p95 displacement from the anchor fell from 23.14% of the shorter side to 18.15%. Large steps fell from 2.83% to 1.96% of 34,272 adjacent pairs. The worst remaining step still travelled **168%** of the shorter side. That was the clue to test the projection before touching damping.

Each pan uses the actual actor and task from the [key sequence](passage.gd). Steps 1, 80, 127 and 328 need a guide. Step 220 already has an interaction prompt. Sweep yaw in 3° increments at three tilts for keyboard, pad and resting touch layouts. Count consecutive visible samples within a pan, excluding the wrap. A large step exceeds 20% of the shorter side. These are camera samples, with no time scale or human comfort rating.

[Setup and thresholds](guide-plan.md) · [First observations](guide-initial.jsonl.gz) · [Additional observations](guide-held.jsonl.gz) · [All splits and movement statistics](guide-summary.json)

## Then check the direction

[Camera3D in Godot 4.8](https://github.com/godotengine/godot/blob/4.8-stable/scene/3d/camera_3d.cpp#L431-L435) tests depth against the **near distance**. The sign of a perspective divide changes at depth **zero**. Negating the divided coordinates on the wrong test reverses the bearing between these planes.

[Keep the direction before division](../../examples/harbor/src/bearing.gd). For this symmetric perspective camera, scale clip X and negated clip Y by half the matching viewport dimension. For an ordinary visible point divide by positive W. Otherwise extend that direction from the centre to the inset. Use a stable fallback for a zero-length direction. Off-axis cameras, stereo, jitter and orthographic views need their own projection checks.

| [Direction test](aim-plan.md) | Samples | Ahead but inside near plane | Direction errors | Large steps | Worst step after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original pans revisited | 51,840 | 168 | 168 → 0 | 998 → 656 | 64.55% |
| 6 new screens, reversed 1° sweep | 77,760 | 306 | 306 → 0 | 786 → 295 | 56.65% |

In the second row, 216 pans of 360 samples give 77,544 adjacent pairs. These include different screen sizes, pixel ratios, tilts and starting angles. The original set in the first row reuses the same views as the layout experiment. Do not add them as new views. All counts include repeated projections across input layouts. The [independent calculation](bearing_score.py) uses signed forward depth, vertical field of view and trigonometry. It flags a clipping-state mismatch or anchor error over 0.5 HUD units. The largest remaining projection discrepancy in the second row was under 0.0005 units.

Both corrected sets had zero conflicts, hidden placements and blocked links. They still contain abrupt movement. In the new set the largest remaining step used the 360 × 800 touch layout at step 328 near yaw 174.5°. A geometric test cannot choose a comfortable response to a fast turn.

[Revisited inputs](bearing-revisit.jsonl.gz) · [New inputs](bearing-reverse.jsonl.gz) · [Results](bearing-summary.json) · [In-game implementation](../../examples/harbor/src/dashboard.gd)

## What the checks cover

- The headless [fixture](orbit.gd) suppresses drawing, keeps the engine's fonts and projections and settles the boom at each pose. The touch stick is stationary. The eye resets for each pan.
- [Twelve browser poses](guide-browser.json) used the live follow filter with the keyboard route and three actual output sizes. Fixed reservations matched to five decimal places. During the first jump, vertical camera follow changed the actor reservation by up to 9.02 HUD units and the anchor by up to 5.16. All twelve live marker envelopes were clear. [Run this check](../../tests/hud_live.mjs) against the local website.
- The [installed JavaScript solver](../../skills/realism-lab/scripts/marker.mjs) was run on all 129,600 recorded inputs, using the preceding engine result as history. Three positions rounded to another centre. Their distances from the weighted optimum differed by under 0.001 units. The packaged Godot files match the game byte for byte.
- The diagrams enlarge dots for visibility. Link tests cover the selected clearance and reservations. They cannot check the exact character silhouette, an active thumb, a notch, an unlisted popup or whether a marker gives away too much information.

## Reproduce

Python 3.10+ with its standard library and Node 22 suffice for the archived data. Each line in a decompressed archive is one pan with screen, mode, timeline step, tilt, HUD dimensions and samples. Inspect [the recorder](orbit.gd) for the two row layouts.

```sh
python -S studies/docks/guide_score.py
python -S studies/docks/bearing_score.py
python -S studies/docks/guide_figure.py
node tests/waypoint.mjs
python -S -m unittest discover -s tests -p test_waypoint.py
```

For recapture use a full clone and Godot 4.8. The [staging script](orbit.py) reads the [original HUD plus test modules](https://github.com/dlcksghl159/realism-lab/tree/f1e2f7b/examples/harbor) from Git into a separate project. Files in the checkout stay in place. Local observations go to `.local/docks/orbit/`.

```sh
python studies/docks/orbit.py --godot godot
python studies/docks/orbit.py --godot godot --held
python -S studies/docks/guide_score.py --capture both
python studies/docks/orbit.py --godot godot --bearing revisit
python studies/docks/orbit.py --godot godot --bearing reverse
python -S studies/docks/bearing_score.py --capture
```
