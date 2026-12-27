# A jump has two heights

[Wall and ledge follow-up](transfer.md) · [Study plan](ride-plan.md) · [Controller fixture](ride.gd) · [Raw observations](measurements) · [Recompute the tables](#replay)

A lift is travelling sideways and down. The player jumps for a stationary ledge. Should they reach the same height over the lift or the same window on the building? Decide before changing gravity.

In Godot 4.8, inheriting the entire platform velocity preserved our jump over the lift on **324 of 324 attempts** across two physics backends. Ignoring its downward component helped reach a fixed height, but the first movement still included one tick of descent. At 60 Hz that cost 29 mm against a jump from rest. Where the measurement starts matters.

## Watch the first tick

Here is one Jolt run at 60 physics ticks/s. The support moved right at 2.25 m/s and down at 1.75 m/s. We requested a 5 m/s jump. The last grounded character pose starts the ruler. Heights are measured from the sole of the collision capsule. The two axes in each pair are right and up.

| On leave | First displacement (mm) | Stored speed (m/s) | Rise above last world pose | Rise above moving lift | Landing miss |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full | 37.5, 54.8 | 2.25, 3.25 | 0.567 m | 1.318 m | <0.1 mm |
| Upward only on Y | 37.5, 54.8 | 2.25, 5 | 1.289 m | 2.353 m | <0.1 mm |
| None | 37.5, 54.8 | 0, 5 | 1.289 m | 2.353 m | 3.113 m |
| Add it twice | 75.3, 25.4 | 4.5, 1.5 | 0.128 m | 0.567 m | 1.538 m |

The first three characters rose by the **same** distance on takeoff. They had three different velocities ready for the next step. A debugger that only reads `velocity` misses this distinction. With no inheritance, the moving mark travelled over three metres away while the character was in the air. [Godot's movement code](https://github.com/godotengine/godot/blob/4.8-stable/scene/3d/physics/character_body_3d.cpp) handles the platform step and the [leave policy](https://docs.godotengine.org/en/4.8/classes/class_characterbody3d.html) separately.

### Two design tests

Each cell reports **one backend**. The counts matched on Jolt and Godot Physics 3D. We matched speed, tick rate, engine and method to a stationary run. The test requires landing within 20 mm of the original mark and reaching within 20 mm of that run's peak rise. The first column includes the stationary controls. The last two use only downward travel.

| Method | Keep lift height, all 162 | Keep world height, 54 descending | Same test if the ruler moves one tick |
| --- | ---: | ---: | ---: |
| Full | 162 | 0 | 0 |
| Upward only on Y | 108 | 27 | 54 |
| None | 18 | 9 | 18 |
| Twice | 18 | 0 | 0 |

The [plan](ride-plan.md) did not fix the exact sample for the world origin. We use the last grounded pose before the jump command. The sensitivity column moves that origin by the measured lift displacement on takeoff. This is the world height above the departure surface at the end of the takeoff step, preserving the prior sole offset. It changes the ruler, never the trajectory. Upward-only passed the original test at 90, 120 and 144 Hz and missed at 24, 30 and 60 Hz. The difference followed 1.75 metres per second divided by tick rate. Keep the ruler attached to what the player is trying to reach.

| Worst errors in mm, larger of both backends | Lift rise | XZ landing | World rise on descent | XZ landing on descent |
| --- | ---: | ---: | ---: | ---: |
| Full | 0.007 | 0.008 | 1,039.6 | 0.007 |
| Upward only on Y | 1,310.9 | 0.008 | 72.9 | 0.007 |
| None | 1,310.9 | 3,843.8 | 72.9 | 3,843.8 |
| Twice | 1,142.4 | 3,844.0 | 1,768.2 | 2,344.1 |

All 1,296 jump attempts left the floor on command and returned. The first subsequent floor flag ends the flight. No air steering, ceiling, change in acceleration or rotation during a jump was tested. Jumping off a spinning ride is a separate problem.

### Why an ideal parabola gives the wrong verdict

For a stationary support, take the launch speed squared and divide by twice gravity. At 24 Hz a 6.5 m/s jump in this fixture exceeded that continuous reference by about 137 mm. The first step has a kick with no gravity. The following steps subtract gravity before moving. Even the **stationary** control would fail a 20 mm comparison to the ideal parabola.

A second calculation used the command plus the deck step on departure, applied the chosen inheritance once for subsequent velocity (twice for the deliberate error), then subtracted gravity each tick. It predicted both peaks within 1.1 mm of every recorded jump. See the [independent predictors](../../tests/test_landing.py). We still compare the measured poses to the matched stationary reference.

## Stand still on a turntable

At 60 Hz a rider 2.4 m from the centre of a turntable rotating at 1.125 radians/s moved **76.7 mm** from the painted mark over three seconds, with no player input. The floor flag stayed on. If that drift already exists on the collision capsule, pinning an animated foot can hide it only until the leg runs out of reach.

For each ride, take the largest horizontal distance between the sole and the original mark in deck coordinates. The table covers the preselected rotating tracks, three off-centre radii and six rates, with physics sync on. Each row has 54 paired cases. P95 uses nearest rank. All distances in mm.

| Backend | Who moves the player | Median | P95 | Worst | Worst on rest and straight controls |
| --- | --- | ---: | ---: | ---: | ---: |
| Jolt | Engine | 41.376 | 194.574 | 296.018 | 0.026 |
| Jolt | Origin translation | 2,022.74 | 4,800.00 | 4,800.00 | 1.394 |
| Jolt | Explicit rigid step | 0.005 | 1.070 | 1.537 | 1.400 |
| Jolt | Engine plus rigid | 2,115.50 | 7,090.95 | 7,469.31 | 5,622.52 |
| Godot Physics 3D | Engine | 41.534 | 194.573 | 296.017 | 0.026 |
| Godot Physics 3D | Origin translation | 2,022.74 | 4,800.00 | 4,800.00 | 1.392 |
| Godot Physics 3D | Explicit rigid step | 0.012 | 1.068 | 1.540 | 1.397 |
| Godot Physics 3D | Engine plus rigid | 2,115.53 | 7,090.58 | 7,469.29 | 5,622.52 |

Use the **current** player point each step. Map it back through the previous physics transform and forward through the current transform. Send the resulting displacement through collision resolution exactly once. An absolute target stored when boarding would also drag the player back after a deliberate step or a block.

```text
local_point = inverse(previous_deck) * player_world
carried_point = current_deck * local_point
carry = carried_point - player_world
```

Why can the engine drift? The [point velocity](https://github.com/godotengine/godot/blob/4.8-stable/scene/3d/physics/character_body_3d.cpp#L50-L92) is tangent to the circle. Taking a finite step along a tangent grows the radius. For the constant turntable, multiply the starting radius by `hypot(1, angular_speed / tick_rate)` once for each committed step. The first sample is at rest, giving `3 * tick_rate - 1` steps. This predicted the final radius at 2.4 m within 0.05 mm at all six rates on both backends. This explanation is specific to that trajectory.

### Cases that would change the choice

- **Straight travel.** For rigid vs engine, horizontal error increased on 22 of 24 ferry rides in Jolt and 23 of 24 in Godot Physics 3D. The largest extra error was 1.388 mm and 1.384 mm respectively. All other synchronised rides improved or tied on XZ. Keep the simpler path when it meets the target.
- **Vertical contact.** No lost floor flags in 1,920 rides. Peak absolute Y error still grew on 70 of 120 synchronised rigid rides in Jolt and 65 of 120 in Godot Physics 3D compared with engine handling. Worst absolute Y on the 54 primary rigid rides was 0.961 mm in Jolt and 15.385 mm in Godot Physics 3D. The latter was penetration on the reversing deck at 24 Hz. Seven of its 120 synchronised rigid cases exceeded 2 mm vertically. The horizontal candidate passes the planned XZ test. It fails a 2 mm three-dimensional requirement on this backend.
- **Time alignment.** With [sync](https://docs.godotengine.org/en/4.8/classes/class_animatablebody3d.html) off, the node was one target ahead in this callback. The rigid peak measured against it reached 191.3 mm on each backend. All physical peak values stayed unchanged. A node transform is only one sample of the pipeline. For displayed slip, capture interpolated meshes and camera at presentation time too.
- **Contact ownership.** These riders stand still on a single, known, unobstructed, horizontal box. The explicit step intentionally disables engine floor carry and omits vertical travel. In a [follow-up](transfer.md) we tested walls, stepping between supports, inherited momentum and leaving the floor.

## Replay

The plan was [committed before acquisition](https://github.com/dlcksghl159/realism-lab/commit/6fece0d). Godot 4.8 stable official build `6b1d9928` on Windows x86-64, standard precision. Jolt and Godot Physics 3D were identified from the live physics state. The 444 fresh scenes share platforms among isolated characters. The attempts are a deterministic grid with shared conditions. Two acquisitions here returned the same 12 JSONL content hashes. They do not estimate a population of players or guarantee identical floats on other builds.

From the repository root, Python 3.10+ with no packages can read and check the published data.

```sh
python -S studies/landing/score.py --csv
python -S -m unittest discover -s tests -p test_landing.py
```

[ride.json](ride.json) describes the order and fields of the compressed [columns](measurements). Each block is little-endian binary32. [Packing](traces.py) checks every numeric value against engine JSON before writing it. Checksums cover the expanded bytes. `.local/landing/rides.csv` and `jumps.csv` include every method, with distance in metres, speed in m/s and time in ticks. `steps` counts the departure and landing moves. `normal` is the peak absolute Y offset from the deck. `mark` indexes the XZ points in the manifest. `miss` is horizontal distance at the first return.

To run the physics again, pass the path to the [official Godot 4.8 executable](https://godotengine.org/download/archive/4.8-stable/) in place of `godot`. On Windows use the console executable. These steps write only to local scratch space.

```sh
python -S studies/landing/acquire.py --godot godot
python -S studies/landing/traces.py --pack
python -S studies/landing/score.py --local --csv
```

The controller fixture is [MIT](../../LICENSE). The notes and original data are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
