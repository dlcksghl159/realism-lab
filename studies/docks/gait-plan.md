# Does a planted boot stay planted when the boat turns?

A collision body can ride perfectly while a boot skates. The [previous experiment](../landing/README.md) used a capsule. This one uses the imported 19-joint worker, with feet 0.112 m below the ankle, a 0.414 m thigh and a 0.420 m shin. The model has already been inspected in its rest pose and with sample joint rotations. This plan precedes the first motion-controller replay.

## Scope

Make one procedural gait and compare only foot placement. Drive the same kinematic root, facing, phase and contact schedule in Godot 4.8. Use the final skeleton pose after the two-link leg solve, before render interpolation. Record failures, reach limits and knee motion. No claim about how natural the motion looks follows from contact scores alone. Check full-speed clips and the playable route separately.

Use 8-second runs sampled at 24, 30, 60 and 120 Hz. Start from the origin facing −Z. Integrate the specified local velocity in the current local facing direction each sample after the initial one. Time t in seconds, yaw about +Y in radians. Use both a stationary deck and a deck with X = 1.9 sin(1.18 t), Z = 1.4 (cos(1.18 t) − 1), yaw = 0.91 t. Deck motion is extra to the local path.

| Path | Speed (m/s) | Local yaw |
| --- | ---: | ---: |
| Careful | 0.80 | 0 |
| Walk | 1.65 | 0 |
| Run | 3.60 | 0 |
| Vary | 2.05 + 1.19 sin(2.07 t) | 0 |
| Circle | 1.85 | 0.91 t |
| Weave | 2.40 | 1.13 sin(2.3 t) |

## Compare four placements

- **Fixed.** Use one authored distance for the stance sweep with the same cycle timing as the other treatments.
- **Stride.** Scale that sweep by actual relative speed and stance duration.
- **World.** Apply the stride method and keep the planted boot target fixed in the world. A deliberate frame error on the moving deck.
- **Deck.** Apply the stride method and store the anchor relative to the moving support. Update in its current frame. Limit reach without moving the root. An ankle target out of reach must still count.

Choose the stance and flat interval functions once for all methods. Restrict planted scores to the flat portion, excluding intentional heel roll, toe pivot and swing. Mark the interval before looking at the solved pose. Save the entire pose history of the measured boot and knee points, including swing. Define contact points in sole coordinates, verify their relation to the generated mesh and inspect held poses.

## Decision

For each foot and uninterrupted flat interval of at least two samples, measure the greatest XZ displacement from its first sample in deck coordinates and the largest absolute offset above or below the deck plane. Report isolated samples. Compute knee flexion from actual hip, knee and ankle points, with zero for a straight leg. Inspect the largest absolute change over one tick and the nearest-rank p95 over **all** consecutive knee samples, including release. Report each rate separately. Count range clamps and keep all paired regressions. Include a second read of marker positions through the skill's CSV tool.

The primary set is Vary, Circle and Weave, both decks, all four rates. To prefer Deck over Stride for flat contact, require at least 75% lower median peak XZ displacement, p95 below 20 mm and no more than a 20% increase in p95 knee flexion rate at **each** rate. At 60 Hz require a maximum flexion change below 40 degrees per tick. Report results on constant straight paths separately. If contact improves at the cost of release quality, retain the miss and test a named revision. This fixture cannot certify ledge detection, input comfort, animation quality for a different character or the clearance of a deformed sole over irregular ground.

Prior work includes [Kovar, Schreiner and Gleicher on footskate](https://graphics.cs.wisc.edu/Papers/2002/KSG02/), [Holden on inverse kinematics and locking](https://www.theorangeduck.com/page/inverse-kinematics-foot-locking), [Unreal stride warping](https://dev.epicgames.com/documentation/en-us/unreal-engine/pose-warping-in-unreal-engine) and [Godot skeleton pose space](https://docs.godotengine.org/en/4.8/classes/class_skeleton3d.html). The motions, conditions and tolerances here are independent design choices.
