# Can the cast see the turn?

[Doorway geometry](../sources/turn.md) · [Test plan](plan.md) · [Follow-up](follow.md) · [Godot probe](probe.gd) · [Independent geometry](model.py) · [Replay](#replay)

A player turns a parcel by just one degree during a physics tick. Hold the angle fixed for a straight sweep and the rounded parcel clips the jamb. Let it rotate as commanded and it clears. **The collision query can answer its own question correctly and still stop the wrong move.**

![Case B over a 60 Hz tick. A turning parcel keeps a positive gap. At fixed yaw it touches the jamb 13.77 ms into the tick.](cast.svg)

The lines show modeled separation for a rounded parcel and sharp posts. The dark bar shows the two fractions returned by a Godot 4.8 Jolt cast, converted to time. The plot starts 116.67 ms before the parcel center crosses the wall. The start angle is 26.53°.

## Try the smallest diagnostic first

Reproduce one disputed input without collision response. Log the intended start and end transforms, any initial overlap, and the motion actually passed to the query. Draw a corner in world space at the start, midpoint and end. If all three marks were computed using the first angle, the preview already lost the turn.

Godot's [2D](https://docs.godotengine.org/en/4.8/classes/class_physicsshapequeryparameters2d.html) and [3D](https://docs.godotengine.org/en/4.8/classes/class_physicsshapequeryparameters3d.html) shape queries have one transform and a displacement. [ShapeCast2D](https://docs.godotengine.org/en/4.8/classes/class_shapecast2d.html) and [ShapeCast3D](https://docs.godotengine.org/en/4.8/classes/class_shapecast3d.html) take a local target. Convert the intended world endpoint with `to_local`. In the [2D implementation](https://github.com/godotengine/godot/blob/4.8-stable/scene/2d/physics/shape_cast_2d.cpp#L282-L311) and [3D implementation](https://github.com/godotengine/godot/blob/4.8-stable/scene/3d/physics/shape_cast_3d.cpp#L372-L400), the node transforms that vector for a translation and checks for contacts. Neither call supplies an end angle.

We ran three controls with both the node and direct query in GodotPhysics2D, GodotPhysics3D and Jolt. Query and shape margins were zero. Each full trip translates a fixed pose by 4.5 units.

| Start and motion | Initial overlap | Direct and node fractions | Node reports a collider |
| --- | --- | --- | --- |
| Straight, full trip | No | Both 1 | No |
| Widest pose, full trip | No | Enclose 0.5468074 | Yes |
| Widest pose at wall center, moving out | Yes | Both 1 | Yes |

The last row matters when resuming a carry or spawning beside a wall. The [direct 2D](https://docs.godotengine.org/en/4.8/classes/class_physicsdirectspacestate2d.html) and [direct 3D](https://docs.godotengine.org/en/4.8/classes/class_physicsdirectspacestate3d.html) cast contracts exclude existing overlaps. Check the start separately. We use `intersect_shape` with zero motion before `cast_motion` and read direct state in [the physics callback](https://docs.godotengine.org/en/4.8/tutorials/physics/ray-casting.html).

## Put depth back into the doorway

The [reference path](../sources/turn.md) moves a parcel of half-sizes `a = 0.60`, `b = 0.20` through an opening of half-width `c = 0.62`. Keep its center at `x = 0, z = Vt`. Start the turn at `−L − α/ω`. A larger lead L moves the same turn earlier.

```text
R = hypot(a, b)                 α = atan2(b, a)
ω = π/3 radians per second      θ = clamp(α + ω(t + L), 0, π/3)
x = u cos θ + v sin θ           z = Vt − u sin θ + v cos θ
```

Each jamb is one unit wide with `−h ≤ z ≤ h`. Use `h = 0.002` except in thick C, where `h = 0.05`. In 2D, +z points down, the rotation is −θ, and one unit spans 1,000 pixels. In 3D use +θ about +Y. All boxes are one unit tall, centered at y = 0. The carrier has no collider in this test.

For sharp boxes, touch counts. A slice at `z = s` shifts the effective lead to `L + s/V`. Taking the union of the thin-wall blocking intervals gives the exact condition

```text
q = √(R² − c²)
|L| ≤ acos(c/R)/ω + (q + h)/V
```

At unit speed the limit moves from **0.316731 s** to **0.364731 s** in the thick control. C uses L = 0.35 s. Changing wall depth alone reverses its verdict.

For the positive leads here, the near face sets the minimum lateral gap. Solve `(d + h)/V + asin(d/R)/ω = L` and subtract `√(R² − d²)` from c. This gap measures sideways room within the wall. The chart above uses a different measure. It takes the closest distance between the two cores and subtracts the rounding radii.

**First contact comes earlier than maximum reach.** No point can arrive before `−(q + h)/V`. From then until the worst pose at `−(d + h)/V` in our hit cases, the angle magnitude is at least α and the parcel spans the jamb. At x = −c, its leading edge extends `(a − c cos θ)/sin θ` ahead of center. At x = +c the extension is `(b − c sin θ)/cos θ`. The former starts larger at α and increases, while the latter decreases. Bisect the time when the first extension plus Vt reaches −h. For mirrored yaw exchange sides and use the angle magnitude.

## What a 60 Hz test misses

The following sharp-box results agree across all three backends. B uses `L = 0.10 + asin(0.10/R)/ω`. B-half shifts only the observation clock by half a tick. The numbered rows start turning that many ticks before center crossing. A negative time means the parcel is still approaching the center line.

Use `t = (n + phase)/60` for ticks −16 through 16 inclusive. This covers every possible hit because `|Vt| ≤ q + h` is necessary. The main trials use unit speed and zero phase except B-half. We query the prescribed motion even after a hit.

| Input | Minimum gap | First hit (ms) | Hit ticks | Midpoints inside | Guards flagged | Adaptive calls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| B | −0.004626 | −107.424 | −6 | 9 | 11 | 20 |
| B-half | −0.004626 | −107.424 | none | 9 | 11 | 20 |
| C | +0.002779 | clear | none | 0 | 0 | 41 |
| 35 | −0.003014 | −114.787 | none | 7 | 8 | 17 |
| 36 | −0.001829 | −119.771 | −7 | 5 | 7 | 19 |
| 37 | −0.000573 | −124.731 | none | 3 | 5 | 27 |
| 38 | +0.000753 | clear | none | 0 | 1 | 56 |
| C thick | −0.001141 | −170.526 | −10 | 10 | 18 | 22 |

One translation per tick plus the sampled overlaps gives the right binary answer on all eight rows. Timing is a different test. For 37, holding the angle at tick −8 gives first contact at −121.090 ms, over 3.6 ms later than the commanded turn.

Keep both observations in the log. A cast alone gives no signal on thick C in any of the three runs. For 36, all three report a stationary overlap at tick −7. Only GodotPhysics3D also returns a changed cast pair from that tick, `[0.359375, 0.36328125]`. Treating that pair as the onset of contact would put the event after a measured overlap.

## Where the rounded parcel changes the answer

Set only the query margin to 0.001 units and clear 38 acquires **two** midpoint overlaps in every backend. Set that margin back to zero and change only the parcel's [3D shape margin](https://docs.godotengine.org/en/4.8/classes/class_shape3d.html) to 0.04. GodotPhysics3D retains the sharp results. All eight Jolt rows now have zero midpoint hits, yet B still trips the one-tick cast. B-half does not.

[Godot's Jolt guide](https://docs.godotengine.org/en/4.8/tutorials/physics/using_jolt_physics.html#collision-margins) describes a shrunken core with rounded corners and unchanged outside dimensions. For this box the [4.8 adapter](https://github.com/godotengine/godot/blob/4.8-stable/modules/jolt_physics/shapes/jolt_box_shape_3d.cpp#L35-L40) uses the **smallest half-extent** times the [configured fraction](https://github.com/godotengine/godot/blob/4.8-stable/modules/jolt_physics/jolt_project_settings.cpp#L90-L95), capped by the requested margin. Here `r = min(0.04, 0.20 × 0.08) = 0.016`. The [box support code](https://github.com/godotengine/godot/blob/4.8-stable/thirdparty/jolt_physics/Jolt/Physics/Collision/Shape/BoxShape.cpp#L96-L117) has several modes. We test an ideal rounded model against the measurements, without assuming every solver operation uses identical geometry.

For that model let `S = hypot(a − r, b − r)` and `β = atan2(b − r, a − r)`. Every parcel point is within `S + r` of center. Its sideways reach is at most `S cos(θ − β) + r`. These two bounds give a necessary condition for a positive lead to hit a sharp jamb.

```text
L ≤ (√((S + r)² − c²) + h)/V + (β + acos((c − r)/S) − α)/ω
```

For B the ceiling is **0.245426 s**. The commanded lead is **0.251624 s**, so the rounded turn clears. Freeze yaw at tick −7 and the core ends that step only 0.015412 units from the post, inside the 0.016 radius. The fixed path reaches contact 13.7727 ms into the tick, within Jolt's reported 12.50–14.06 ms interval. Freeze half a tick later and even the full rounded half-width is only 0.619825. A different sample phase changed the surrogate path.

## Spend extra queries only where they help

An enclosing box, called a guard here, can reject a whole interval. At its midpoint use the actual orientation and center. Let D be half the interval duration and Δ the largest angle change from the midpoint to either end. The center moves by at most VD along z. Any corner can move another `e = 2R sin(Δ/2)` from rotation alone. Project the center motion onto the local axes.

```text
guard half-width = a + VD |sin θ| + e
guard half-depth = b + VD |cos θ| + e
```

The table checks a midpoint and guard in each of 16 parts per tick. The 32 tick intervals cost 1,024 stationary queries for this comparison. **Treat a guard hit as a reason to inspect the motion.** Using it as a stop would block clear 38.

The [follow-up](follow.md) starts with one guard per tick. On a miss, skip that interval. On a hit, test the actual midpoint. A midpoint overlap settles the binary question. Otherwise halve the interval and repeat through eight splits. Report unresolved if any final guard still overlaps and no witness was found. In the rounded runs, hold the guard radius at 0.016 while enlarging it. The original fixed grid keeps the margin setting constant, which can change the effective radius.

Adaptive search settled 38 in 56 queries and rounded B in 89, or 86 with rounded posts too. These counts exclude calibration, ordinary tick samples and casts. A parent midpoint may be found before an earlier child. For first contact, keep investigating earlier possible intervals.

### A separate challenge

We froze both tests before opening the mirrored runs. Increase speed to 1.25, shift the clock by a quarter tick and take leads one millisecond either side of the new limit, 0.291351 s.

| Lead | Exact gap | 60 Hz | Tick casts | Midpoint hits in 2D / 3D / Jolt | Guards | Adaptive result in all three |
| --- | ---: | --- | --- | --- | ---: | --- |
| 0.290351 | −0.00008593 | none | hit | 1 / 1 / 0 | 3 | hit in 19 calls |
| 0.292351 | +0.00008623 | none | hit | 0 / 0 / 0 | 3 | clear in 101 calls |

Both frozen translations end inside the wall at tick −6. One commanded turn clears. On the blocked turn the sole ideal midpoint hit at −100.521 ms has just **0.000000113** units of horizontal overlap. Jolt reports none there. Adaptive search samples −101.042 ms, where the overlap is **0.0000681**. The measurements do not isolate the cause of the numerical difference.

For a carry preview, keep a separate indication for unresolved motion. For a pass or stop rule, decide how to handle tangency and collision allowances before tuning the artwork. The enclosure argument assumes straight center travel, monotone yaw here, an unchanged pivot, static posts, and exact overlap tests. A swinging door or a parcel offset from a character needs bounds for its own trajectory. A finite-precision engine miss alone cannot certify separation. These are selected edge cases, with no estimate of player frequency or runtime cost.

## Replay

Run from the repository root with Python 3.10 or later. The first two commands read the saved [main](main.jsonl) and [challenge](challenge.jsonl) traces. The third runs an installed official Godot 4.8 stable executable in temporary projects under `.local/gate-engine/`. Replace the last argument with the executable path if needed.

```sh
python -B -S studies/threshold/engine/check.py
python -B -S studies/threshold/engine/check.py --timeline
python -B -S studies/threshold/engine/acquire.py --godot godot
```

[Acquisition](acquire.py) compares the complete traces, including the reported build and direct-space classes. Add `--capture` to keep fresh data in the private scratch directory for comparison. The reference run used official Windows x64 4.8 stable, revision `6b1d9928`. Another build may differ.

[The checker](check.py) verifies the fixture fingerprints, labels, controls, plotted curves and recorded exception. [The independent model](model.py) projects both boxes onto all four face normals and, for separated cores, finds the closest vertex to the other box. It subtracts the rounding radii and tests the query margin as an allowed separation. It repeats the adaptive traversal on an integer clock. The cast fractions remain engine observations.

Each motion row contains the backend, input, margin profile, hit ticks, changed cast triples `[tick, safe, unsafe]`, midpoint indices, guard indices and adaptive result `[verdict, calls, witness]`. The fixed grid uses signed indices i with start time `(i/16 + phase)/60`. Midpoints add half a grid step. The adaptive witness index uses 512 parts per tick. The timeline lists the first sampled times and the starts of flagged intervals.
