# Which side of the swing was safe?

Protocol recorded before scoring. The eventual target is an action game in which the player must decide whether to parry or step out. This study measures space and time in a single active swing. Enjoyment and legibility need different tests.

## Question

An attack has already started, a blade rotates through an opponent, then both endpoints of the frame are clear. Does a straight cast from the old tip to the new tip solve the player's problem? Try to break a replacement both ways. A player just outside the arc must also be safe.

An [animation developer's report](https://forums.unrealengine.com/t/fps-independent-animation-swings/358674) suggests varying frame rate and animation phase. [Unity's sweep notes](https://docs.unity3d.com/6000.0/Documentation/Manual/sweep-based-ccd.html) and [Box2D's time of impact discussion](https://box2d.org/documentation/md_collision.html) identify rotation as a separate problem. [Godot's direct shape cast](https://docs.godotengine.org/en/stable/classes/class_physicsdirectspacestate3d.html) and [Unity's CapsuleCast](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Physics.CapsuleCast.html) motivate a deliberate start-overlap check. These observations justify the fixtures. None of the comparisons below benchmarks an engine.

## Frozen panel

Metres and seconds. A straight capsule rotates at a constant angular speed in a horizontal plane. Its axis extends from radius 0.19 to 1.09. Its own radius is 0.016. Its direction moves from −68° to +68° about the pivot. The target's axis extends 0.18 m above and below its centre, vertically.

Cross all of the following.

- Durations 0.100, 0.186 and 0.330 s.
- Target radius 0.035 and 0.105 m. Let `R` be the combined radius.
- Centre heights 0, `0.18 + 0.60 R` and `0.18 + 1.01 R`. The last is a deliberate vertical miss.
- Radial distances `0.19 − R ± 0.002`, 0.19, 0.355, 0.64, 0.875, 1.09 and `1.09 + R ± 0.002`. Take both signs where shown.
- 61 azimuths from −96° to +96° in steps of 3.2°, then shift all by +0.317°.
- Sample at 24, 30, 60, 120 and 144 Hz. Insert interior samples at `(integer + phase) / Hz` for phase 0, 0.23, 0.50 and 0.79. Include both active boundaries once. A start overlap counts immediately.

That makes 9,882 geometries and durations, with 20 schedules each. Repeated schedules share a ground truth. Do not present them as independent participants.

## Independent answer

In Python, remove the height miss from the combined radius by Pythagoras. For a surviving horizontal allowance `q`, target distance `d` and possible contact radius `r` along the blade, the edge of contact is at cosine `(r² + d² − q²) / (2rd)`. Minimize this expression over the blade by clamping `sqrt(max(0, d² − q²))` to its two endpoints. Use the resulting angular interval to obtain first contact or a miss. Include ends. This answer never samples a pose. Test tangent and zero-duration boundary policies separately.

## Challengers

1. Check the whole capsule at discrete instants.
2. Sweep a single sphere at the tip along each chord.
3. Sweep seven spheres including both ends, uniformly along the blade.
4. Expand those seven spheres by half their spacing plus the maximum tip sagitta in the interval. Keep this generous rule separate from the exact radii.
5. Subdivide the rotating interval. At each split, use the projected motion bound on a separating axis to exclude a time span, and an actual overlapping pose to confirm a hit. Keep exhausted or numerically unresolved spans visible. [Conservative advancement](https://graphics.ewha.ac.kr/projects/details/c2a/TVCG13.pdf) motivates bounds on closing motion. [Tight Inclusion](https://github.com/Continuous-Collision-Detection/Tight-Inclusion) motivates reporting tolerance and conservative positives. Our model has a different motion law.

Each chord method gets the exact first intersection on its own straight path, including endpoints. Keep the target's height. For a method with no precise hit time, use its first positive sample. On a shared endpoint count a single contact. No movement, cooldown, damage amount, reaction pause or camera effect may affect the ground truth.

## Decision

Report missed contacts, false contacts, schedules changing the verdict, unresolved rows and timing errors for shared hits. Keep worst cases alongside medians. Split results by rate, duration, radial region and height. Report work as geometric evaluations separately from elapsed time. Save every outcome and the code to regenerate it.

Use the rotating method for this panel only if it returns every expected contact, rejects every miss and places first contact within 0.05 ms. Count unresolved results against that decision. Require an explicit answer on budget exhaustion. Check rotation of the entire case, translation of both objects together, reversed motion, a stationary blade, a moving target and initial overlap separately. A planar pass cannot establish correctness for arbitrary animation or for an engine's broad phase.
