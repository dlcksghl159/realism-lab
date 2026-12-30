# What can one shared heading promise?

[Design recorded before the run](turn-plan.md) · [Replay code](turn.py) · [Return to the field test](README.md)

Both couriers move five units on a flat floor. One stick has been held through a camera turn. The other starts after it. Score the **next straight segment**, with the camera now stationary. The 2D and 3D views show the same run.

We used 14 turns, two choices of which stick was held and four pairs of left or right deflections. This gives **112 mixed pairs**. For each, we replayed each command alone on the same camera path. For **112 controls** both commands had already started or both started fresh. Each case counts once. The chosen angles tell us nothing about how often players encounter those turns.

## World trails

A command promises the world heading it had at the instant of deflection. At the end of its segment, each courier must be within 1.25 units of its own promised destination. The disk is called a gate. We compare endpoint centers, with no collision, drag, extra input, occlusion or screen-edge clipping.

First keeps the oldest starting heading for everyone. Last takes the newest. Half splits the angle at full speed. Own retains a separate heading per command. Live uses the current view. Every policy except Live uses the starting heading when only one command is active.

| Policy | Both solos | Both gates | One gate | Neither | Held misses | Fresh misses | Mean squared error |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| First | 112 | 8 | 104 | 0 | 0 | 104 | 16.01 |
| Last | 112 | 8 | 104 | 0 | 104 | 0 | 16.01 |
| Half | 112 | 24 | 0 | 88 | 88 | 88 | 10.80 |
| Own | 112 | 112 | 0 | 0 | 0 | 0 | 0.00 |
| Live | 8 | 8 | 104 | 0 | 104 | 0 | 16.01 |

**Both solos** counts pairs where each command succeeds in isolation. The other counts come from the simultaneous run. Mean squared error averages **224** squared world distances, one per courier per pair.

- First and Last both lose 104 of their 112 successful solo pairs. Every miss under First belongs to the fresh command. Under Last it belongs to the held command. Swapping roles keeps the timing of each command separate from the controller slot.
- Half loses 88 successful solo pairs. It brings both couriers home together more often than First, yet gives **48 individual arrivals**, down from **120**.
- Own matches all world destinations by construction. Live loses no successful solo pairs because the same 104 already failed in isolation.

## Why even the best compromise can miss both

Write **E** for the old right vector, **R** for the new one and **v** for any single unit right vector shared by both commands. A left input reverses both the intended and actual displacement, so it has the same squared error. For the older command the error is

```text
|5v − 5E|² = 50(1 − v·E)
```

The newer one uses R in place of E. Each dot product must reach **31/32** to fit inside a gate, since 1.25² = 25/16. The smaller dot product cannot exceed their average. For the [halfway direction](turn-plan.md) (a, b) the bound is

```text
min(v·E, v·R) ≤ v·(E + R)/2 ≤ |E + R|/2 = a
```

Half attains that bound and minimizes the sum of squared errors. At 180° the sum is the same in every direction and the selected perpendicular gives equal errors. Both gates are possible with a shared unit vector exactly when **a ≥ 31/32**. In our list that leaves zero turn and the two 22.84° turns. Hence **3 × 8 = 24** pairs can pass, and **88 cannot**. The result assumes full speed and a common direction throughout the measured segment.

At the illustrated 73.74° turn, E = (1, 0), R = (7/25, 24/25) and Half = (4/5, 3/5). First gives squared errors of 0 and 36. Half gives 10 and 10. Both 10s exceed 25/16.

## What if holding right should keep moving right?

Keep every trajectory and change the target. Each gate now sits five units along **current camera right** or its negative, even for the older command. This defines the screen task on the floor. It fixes world distance, allowing perspective to change projected speed.

| Policy | Trail controls | Screen controls | Both screen solos | Both screen gates | One screen gate | Neither |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First | 112 | 60 | 8 | 8 | 0 | 104 |
| Last | 112 | 60 | 8 | 112 | 0 | 0 |
| Half | 112 | 60 | 8 | 24 | 0 | 88 |
| Own | 112 | 60 | 8 | 8 | 104 | 0 |
| Live | 60 | 112 | 112 | 112 | 0 | 0 |

The first two columns count pairs reaching both gates in the 112 controls. The remaining columns cover the 112 mixed pairs. No control pair ever split its results. A control with two fresh starts is easy for every policy. With two old starts, Last can no longer rely on a new gesture to align the group with the current camera. Live alone covers every screen case, controls and solo runs included.

## What the two pictures change

For each endpoint we take squared pixel distance from its projected trail target, then sum across the pair. In the rotating chart this is exactly 400 times the squared world error. In the 3D view the camera is 24 units behind and 32 above the floor center with an 800-pixel focal length. The [checker](check.py) also projects from the world-space eye independently of the floor formula in [the plan](turn-plan.md).

Each row shows how the sign of **A’s error minus B’s** changes from the chart to perspective. Lower means A has less error. Ties use exact arithmetic.

| A compared with B | Lower in both | Tied in both | Tie to lower | Tie to higher | Strict reversal |
| --- | ---: | ---: | ---: | ---: | ---: |
| Half vs First | 96 | 8 | 4 | 4 | 0 |
| Half vs Last | 96 | 8 | 4 | 4 | 0 |
| First vs Last | 0 | 8 | 52 | 52 | 0 |

Perspective breaks some ties. We found **no strict ordering reversal** for these three comparisons. The four cases in each direction involving Half at a chart tie all come from the 180° turn.

### Horizontal travel

Now look at Own, which gets every world trail right. Let R = (c, d), starting position (0, z) and stick sign s = +1 or −1. A held command ends at (5s, z). With both depths positive, the horizontal differences in pixels are

```text
2D    Δx = 100s c
3D    Δx = 4000s (40c + 3z/5) / (depth_start × depth_end)
```

The extra term comes from the depth change of a point away from the optical axis. With c = 41/841 and z = −7 the first signed factor is positive and the second negative. The projected path still reaches the center of its own gate.

| Horizontal motion relative to the stick | Held commands | Fresh commands |
| --- | ---: | ---: |
| Agrees in both views | 80 | 112 |
| Opposes in both views | 24 | 0 |
| Agrees on chart, opposes in perspective | 8 | 0 |
| Opposes on chart, agrees in perspective | 0 | 0 |
| Stationary horizontally in either | 0 | 0 |

The eight disagreements are two signed 87.21° turns, one starting lane and four sign combinations. **A change in horizontal sign says nothing by itself about which direction a player expects.** Most of the movement in this example is vertical on screen.

## Checks added after the run

1. Increasing only the gate radius from 1.25 to 1.5 admits the two 32.52° turns under Half. Both-gate passes rise to 40. First still has eight. At radius 2 the counts reach 56 and 24 respectively. Gate width belongs to the scene.
2. The sampled angles leave an empty row for opposite motion on the chart and aligned motion in perspective. Reflect the 87.21° case about 90° using (20/29, 21/29) as the halfway direction. For a positive held input at z = +7, the chart now moves **4.88 px left** while perspective moves **6.15 px right**. That extra trial stays outside all main counts.

### From two measured displacements

The [calculator](turn.py) was added after scoring. Use two **rightward** commands of equal length L. Translate the starts to the same point without rotating either trail. Call the straight distance between the two destination centers D. It must lie between zero and 2L. With gate radius r,

```text
a² = 1 − D²/(4L²)
a ≥ 1 − r²/(2L²)
```

The first line follows from the isosceles triangle with equal sides L and base D. The second is the shared-heading test above. If the right side is nonpositive, every gap is feasible. Otherwise we can square both sides. Both gates are possible exactly when **L²D² ≤ r²(4L² − r²)** in that branch. Root-finding and rounded angles never enter the decision.

At L = 5 and r = 1.25, disks overlap for both D = 2.48 and D = 2.49. The latter overlap sits just too close to the origin for a full-length step. Shortening the step would change this test. If measurement uncertainty spans the boundary, report both outcomes.

The [offline check](check.py) verifies the tables and both figures. No controller, display, game build or human response was measured.
