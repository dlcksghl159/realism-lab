# Can an old route take over a new search?

The stationary [shutter test](memory-plan.md) compares requested destinations. It cannot catch a late result moving a guard after a reset, or prove that pursuit works around a corner. This plan precedes the first moving trial.

## Course

Use Godot 4.8 in 3D, its navigation server and CharacterBody3D motion, both Jolt and GodotPhysics3D. Test 24, 30, 60, 90, 120 and 144 Hz. The 1.8 m tall glass case occupies X = ±1.8 m, Z = 3 ± 0.1 m. A flat navigation mesh with a rectangular hole at X = ±2.25 m, Z = 3 ± 0.55 m leaves space for a radius 0.3 m guard. Allow the guard to move at up to 2.5 m/s, with no acceleration or turning delay. Use floating mode in XZ. The target is a non-colliding sample point, Z = 6. The case remains solid even when the glass lets a ray through.

Spawn the guard at X = −0.9, −0.15, +0.15 or +0.9 m and Z = 0. See the target on the centreline. At 0.5 s switch the glass to opaque. From then on, the target moves left or right at 2.4 m/s to X = ±1.8 m and stops. At the switch the target is still centred. Use a ray from the guard's current eye at Y = 1.6 to the chest point at Y = 1.2. Ignore gaze and range in this test. Sight persists in memory for three seconds from the last observation. Hearing persists two seconds. Use one of four scripts, all five seconds long.

- **Quiet.** Wait for the guard to see around the case.
- **Step.** At 0.75 s deliver the footfall at the actual point.
- **Reset.** At 0.75 s clear the encounter without teleporting. Do not provide another target.
- **Clear.** Restore transparency at 1.5 s and keep it. Do not make the case traversable.

## Delivery

Follow a path to the selected point. On a change of goal or encounter cancel current steering and advance a request serial, even if the goal is now empty. Query only when the selected destination changes or a new encounter first has a target. Do not keep changing the serial on every fresh observation of the same point. Keep the final point on file after arrival to avoid resubmitting every tick.

[NavigationServer3D](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationpaths.html) supplies real paths. Wait for the initial [navigation update](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationservers.html). Introduce latency in our own delivery queue. In the fast schedule all results return one tick later. In the delayed schedule only the first request returns after one second. Subsequent ones still take one tick. Process cues, invalidate requests, receive due routes in issue order and then move. This intentionally tests arriving out of order. It does not measure the pathfinder's latency.

Cross both schedules with three policies.

1. **Ticket.** Request only the remembered location. Reject a result whose serial no longer matches.
2. **Unguarded.** Use the same observation policy but accept any returning route, even if another goal replaced it.
3. **Live.** As a fault control, refresh the point from the hidden transform while searching. Keep ticket checks.

## Checks

Run both halves of every pair. Count attempts even if the paths diverge. Keep identical controls, compare decisions through the last tick before the first differing allowed observation, and include goal, marker, route request, activated route and resulting body position. As in the first test require a hidden change within this prefix. Do not condition the comparison on matching poses after the fork. Record poses at 1 mm resolution.

The ticket policy should pass every eligible pair, never activate a stale route, never advance after reset, and respond on the same tick as a fresh report. The live control should fail every eligible pair. The unguarded control should expose late activations after the delayed reset and delayed footfall even if the paired comparison passes. Count interrupted and stale results, motion after reset, first reacquisition after loss, frames moving toward an obsolete point and the last distance to the target. For each non-reset path check whether the guard ever gets within 0.35 m of the stationary target by the end. Report any failed approaches, stalled paths and collisions. These are fixture thresholds, not a promise that chasing is desirable. Retain failures and reruns separately.
