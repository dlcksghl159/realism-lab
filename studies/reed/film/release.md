# A bead carried by a feather

[Watch the dive](https://dlcksghl159.github.io/realism-lab/reed/film.html) · [Run the example](../../../skills/realism-lab/references/release.md) · [Initial plan and sources](release-plan.md) · [Follow-up plan](precision-plan.md)

At the front of a splash the frame is full of particles. A moment later the bird is already well above them. We wanted a little of that water to come along. What does the motion of a single feather contribute?

## Set up a handoff

We used [321 points](../../../web/reed/beads.mjs) on the [moving mesh](../../../web/reed/actor.mjs). A fixed seed selects 185 on the head and 136 on the trunk. The anchors sit just above the centerline of individual vanes with a small normal offset. At an assigned time between 367.49 and 505.37 ms after launch, each bead leaves with the velocity of its point plus a small outward kick. The departure times, shrinkage, wind, gravity and drag are authored. This is a test of moving coordinates and timing. It cannot establish which drops would stick to a real bird or when they would come off.

The game precomputes releases once, in seconds and millimetres, from the motion of the head and trunk. The check animates the bird itself, reads the selected vertex and normal from its geometry and transforms the result. At the handoff, **all 321 centers agreed within 0.0000001 mm**. We replayed the preceding and following times out of order and obtained the same positions, velocities and radii. The surfaces are rigid in their respective local frames. For skinning, deformation would need to be sampled too.

## Check the position 100 ms later

Each row changes one source of error, except the last which combines two. All rows use the same wind and constant drag. The comparison is with a ±0.25 µs centered difference on the animated mesh and an analytical flight. We report Euclidean distance from that comparison in millimetres. Values are sorted by distance, taking index `floor(q × count)` with the first index zero.

| Variant at normal speed, 60 updates/s | Paths | Median | 95th | Worst |
| --- | ---: | ---: | ---: | ---: |
| Body translation only, same kick | 321 | 14.01 | 27.71 | 33.84 |
| World point, ±1 µs | 321 | <0.001 | <0.001 | <0.001 |
| World point, previous update to release | 321 | 12.29 | 26.96 | 30.42 |
| Reference start, semi-implicit Euler | 321 | 16.74 | 21.58 | 23.69 |
| Spawn on next update, reference velocity | 5,136 | 12.46 | 24.49 | 32.57 |
| Late spawn and previous update velocity | 5,136 | 13.32 | 32.17 | 47.78 |

In the last two rows we test 16 midpoints of possible delays within a tick. The emitter keeps moving during the delay. The particle has less time to fly before measurement. The two errors can partially cancel or amplify. At 30 updates per second, the worst combined error was 87.73 mm at full speed and 35.91 mm at quarter speed. A slow preview can make a bug look smaller. [All rates](rates-final.csv) · [All release points](anchors-final.csv)

The [flight helper](../../../skills/realism-lab/scripts/release.mjs) evaluates the integral with constant wind, gravity and linear drag directly. It also returns `null` before the handoff so the caller can use the moving anchor during a backward seek. We tested a rotating tip separately from this animation. A [numerical integration](../../../tests/release.mjs) in position and velocity checked the formula, including zero drag and values close to zero. The largest difference in the six-component vector was 3.60 × 10⁻¹² in those test units. The model has no fluid coupling or collision response. In the shot, the water plane clips returning drops.

## A smaller interval made the wrong case worse

In the [first run](anchors.csv) a ±250 µs step compared with ±25 µs gave a median position error of 0.00086 mm and a **worst of 0.493 mm**. The bird's heading uses positions on either side of a key. Even when the center moves smoothly, a point on the head can have a sharp change in velocity. Our [second test](precision.mjs) puts another 528 probes near both sides of two of those keys. It covers offsets of zero and ±3, 15, 60, 130 and 900 µs from each of the four sample boundaries. With double-precision motion the worst disagreement at the new times was 1.318 mm at ±250 µs, 0.0812 mm at ±15.625 µs and 0.00396 mm at ±1 µs. We used ±1 µs for this analytical animation.

Here is the counterexample. We change only the **velocity estimate** for the original 321 starts. The same initial position is restored before each flight. Each table entry is the maximum distance in mm.

| Half interval | Double | Single | Single at +1 km in X | Subtract origin before rounding |
| --- | ---: | ---: | ---: | ---: |
| 1,000 µs | 4.101 | 4.100 | 3.711 | 4.101 |
| 250 µs | 0.493 | 0.487 | 9.495 | 0.493 |
| 62.5 µs | 0.060 | 0.036 | 37.939 | 0.060 |
| 15.625 µs | <0.001 | 0.153 | 157.525 | <0.001 |
| 0.977 µs | <0.001 | 2.202 | **2,549.780** | <0.001 |

At a million millimetres the spacing between adjacent single-precision X coordinates is 0.0625 mm. A stationary rounded coordinate, followed by one such step, gives a very large apparent change in speed at a short interval. The last column subtracts a **fixed** high-precision point near the release *before* rounding both positions. The origin stays fixed throughout the difference. The raw [precision sweep](precision.csv) includes the other intervals and percentiles. This is a simulation of precision loss with `Math.fround`. [Godot's discussion of large worlds](https://docs.godotengine.org/en/stable/tutorials/physics/large_world_coordinates.html) and [Unreal's rendering notes](https://dev.epicgames.com/documentation/en-us/unreal-engine/large-world-coordinates-rendering-in-unreal-engine-5) describe different approaches to preserving small offsets.

## Repeat it

Run from the repository root after `npm ci`. Omit `--record` to leave the tables alone. The original combination of intervals is preserved in [rates.csv](rates.csv). For visibility, end of life and cost including all of the other water changes, see [the surface tests](order.md).

```sh
node tests/release.mjs
node studies/reed/film/beads.mjs --original --record
node studies/reed/film/beads.mjs --record
node studies/reed/film/precision.mjs --record
```
