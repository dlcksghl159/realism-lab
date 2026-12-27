# Keep the next stop off the parcel

A first recording of the keyboard routes shows the distance plate crossing the parcel during a jump. Earlier HUD checks covered text contrast and a few static layouts. A moving label introduces two other risks. It can hide the player, and it can avoid an obstacle by jumping abruptly. We have already seen the keyboard takes, menu layouts and ordinary camera tracks. Use them for development. The following simultaneous label and camera tests are new combinations in the same depot.

## Decision

Compare the original projected guide and one placement rule on identical frames. The main outcome counts eligible frames in which the **plate or arrow** overlaps the player or carried parcel's projected rectangle. Evaluate the union of screen bounds of the avatar's transformed mesh vertices in front of the near plane, clipped to the viewport. This is intentionally conservative around empty corners and ignores intervening walls. Also count intrusions into other visible controls and notices, and any part outside the viewport. Use measured browser rectangles, including the transformed arrow's bounds. A positive intersection on both axes counts.

- Require at least 90% fewer overlapping player frames in aggregate, no increase on any size and no overlay or viewport violations by the new marker.
- Count abstentions in the denominator. Require a visible marker on at least 95% of eligible frames overall and 90% at each size. The persistent task name stays visible. Report all hidden frames.
- For consecutive eligible, visible instances of the same target, measure displacement of the plate center per frame as a fraction of the shorter dimension. Allow a 0.05 increase over the original pooled nearest-rank p95. Count steps over 0.25, give the maximum and report the cost in distance from the original center. Do not compare across a change of waypoint or a hidden frame. The two targets at the fork are different.
- Keep the original if any condition fails. Frame fractions measure layout coverage. A suppression can still be confusing and an arrow can point at an invisible place. Confidence about attention, comfort and route comprehension needs people.

## Sequence

Use the shipped 120 Hz courier and camera with the jump, bridge and recovery drivers, measuring the ordinary player's HUD even on those scripted paths. Step at 30 presentations per second from 1/30 s until the terminal state. No ghost. Keep the timer, guide, sound controls and usual messages. Ignore frames where guidance is already suppressed by loading, proximity, reset or completion. Use keyboard at 1248 × 702 and 1706 × 960, touch at 320 × 568, 393 × 852, 700 × 350 and 906 × 412 CSS pixels. Use device scale one throughout.

Run each combination with the automatic driver gaze and two manual looks. With time `t` in seconds, set (yaw, pitch) in radians after each simulation update, before camera constraints.

| Look | Yaw | Pitch |
| --- | --- | --- |
| Sweep | `0.37 + 1.96 t + 0.22 sin(2.74 t)` | `0.34 + 0.364 sin(1.71 t + 0.15)` |
| Check behind | `2.89 sin(1.34 t + 0.28) + 0.19 cos(4.54 t)` | `0.56 + 0.45 cos(2.69 t)` |

Freeze the two algorithms, camera, geometry, measurement and decision code before acquiring the 54 runs. [The work of Bell, Feiner and Höllerer on view management](https://blainebell.org/bell05_bookchapter.pdf) motivates representing occupied space explicitly. [Research on temporally stable boundary labels](https://dcgi.fel.cvut.cz/wp-content/wpallimport-dist/publications/pdf/publications-2020-bobak-cag-tsbl-paper.pdf) motivates inspecting temporal stability. The costs and thresholds here are our own design choices.
