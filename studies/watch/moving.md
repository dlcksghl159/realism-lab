# The route that survived a reset

In 96 delayed resets a guard with no target started walking again. The old path arrived after the encounter ended. The guard walked a median **7.44 m**. Checking the request number reduced that movement to zero. Both policies passed the [hidden route comparison](README.md). Neither needed hidden information to make the mistake.

## From a report to a moving body

The [advance plan](https://github.com/dlcksghl159/realism-lab/blob/c2e314e/studies/watch/moving-plan.md) and [fixture](moving.gd) describe a solid glass case that becomes opaque halfway through the first second. A target splits left and right behind the case. The moving guard sees a point through a real physics query and takes a real navigation path around the case. The first return is delayed by either a tick or a second. The delay is injected **after** a synchronous engine query. It does not measure engine latency.

We ran six simulation rates, two physics backends, four starts, four scripts, two turn directions, two delivery schedules and three policies. That gives 2,304 five-second paths and 898,560 body steps. We used aligned integer ticks. A scheduled event between ticks runs at the first step at or after it. The reset revokes the entire target, including future sight. The footfall supplies a measured position. The other two scripts use no sound.

| Policy | Pairs diverging before a different cue | Stale paths activated | Steps moving on a stale path | Resets with motion |
| --- | ---: | ---: | ---: | ---: |
| Select live hidden point, check ticket | 384 / 384 | 0 | 0 | 0 / 192 |
| Select last report, accept any answer | 0 / 384 | 2,556 | 34,816 | 96 / 192 |
| Select last report, check ticket | 0 / 384 | 0 | 0 | 0 / 192 |

The live control first diverged on the selected goal in every pair. The last-report policies each had 48,168 eligible comparison steps. For those policies the marker stayed on the last measured X, while the guard could move to investigate. In the live control the marker also stayed put, hiding the goal discrepancy from a UI-only check. New observations can depend on that movement, so the live control has a different comparison length.

### What the ticket changed

- The guarded policy discarded 2,556 superseded returns and accepted 1,344. A changed location or round invalidated both steering and earlier work. Reobserving exactly the same location kept its existing ticket. All 187,456 sight or sound steps selected their measured point on that step.
- In the delayed reset group, accepting an obsolete route caused 7.224 to 7.655 m of post-reset travel in all 96 attempts. This is cumulative movement of the recorded body centre at millimetre precision. Checking the serial kept all 96 still. Fast resets were stationary with both policies.
- On all 96 delayed footsteps the earlier answer overwrote the newer one without the check. Median first reacquisition was at 2.361 s from start. With the check it was at 1.854 s. The change is between group medians.
- Every policy reacquired and reached within 35 cm of the stopped target in all 576 non-reset runs. All ended at the target to recording precision. There were no slide collisions or invalid path endpoints in this first complete grid. Using only arrival would miss both faults.

[Raw traces](moving) · [Independent checks](moving.py) · [All results](moving.json)

### Limits and a counterexample

One point and unlimited gaze test obstruction, not human recognition. Reconstructing the ray against the box from rounded positions disagreed on eight of the ticket policy's 112 rays within 3 mm of a projected edge and on none outside that band. We kept the engine answers. GodotPhysics3D and Jolt had identical recorded decision and movement rows at each rate. They share the navigation system. The case was avoided without exercising contact response.

After seeing the first 60 Hz path, we added a diagnostic for a visible target more than 35 cm away while the guard stays still. It includes initial delivery latency. On the quiet fast ticket runs the longest such stop ranged from 7 to 300 ms. A target can move again before the prior path arrives, cancelling that path. The target stops in this experiment, giving the controller time to recover. [Keeping it moving](follow.md) changes the result.

## A second failure at startup

The first full grid passed the initial route check. On a repeat, two of twelve launches changed. In the GodotPhysics3D 30 and 90 Hz launches, **all 192 initial results per launch were empty**. Twelve preparation steps and a nonzero map iteration had elapsed. [First manifest](moving/manifest.json) · [Second manifest and two changed captures](boot)

We retained the first run and the failures, then [specified a readiness test](https://github.com/dlcksghl159/realism-lab/blob/6380d6d/studies/watch/ready-plan.md). Require a route from each start with the correct endpoints and a detour round the case. Retry for at most 120 extra ticks before simulated time starts.

| Check | Result |
| --- | --- |
| 120 fresh Godot processes | 118 had all four paths at the first eligible step. Two had zero at iteration 1, then all four one step later. |
| 24 full launches with the connection check | All 24 produced the original uncompressed trace digest for their backend and rate. |
| Timeouts | Zero on this machine. |

[Probe code](ready.gd.inc) · [Probe driver](ready.py) · [Observations and repeats](ready.json)

Neither iteration 2 nor one extra tick is a portable rule. Test the actual dependency and set a timeout. If the route is genuinely disconnected, provide a fallback. See the engine's [synchronization model](https://docs.godotengine.org/en/stable/tutorials/navigation/navigation_using_navigationservers.html). The two failures do not establish a rate or backend effect.

## Reproduce

From the repository root. The first two checks need only Python 3.10 or newer. The next two use a Godot 4.8 console executable. Replace `godot` with the local path. The original startup replay intentionally retains its unreliable gate and reports a changed capture. The last command replays the additional check.

```sh
python -S studies/watch/moving.py
python -S studies/watch/ready.py
python -S studies/watch/acquire_moving.py --godot godot
python -S studies/watch/ready.py --godot godot
```

Each gzip file starts with configurations in ID order. The following JSON arrays are `id, tick, target X, sight, noise, round, mode, marker X, goal X, requested path length in points, serial, fresh returns, stale activations, stale discards, active serial, endpoint X, body X, body Z, slide contact, next point, point count`. Coordinates are millimetres. The target and destinations have fixed Z = 6 m. X = 99999 marks an empty point. A request count of −1 flags an invalid path. The last line identifies the physics state class, rate and runtime.
