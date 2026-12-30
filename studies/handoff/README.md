# Why does the cursor keep going right after I press left?

A player taps across a row of items and immediately returns. Focus is already on the first item. A bright underline still travels towards the second. At 80 ms in a 240 px move it can travel **another 17.98 px** in the old direction before turning around. A spring at critical damping can do this.

Keep the real selection, accessible name, click target, confirmation and a stationary focus indicator together. This page experiments with the **extra motion** that leads or follows them. For scene props, try the same idea with a decorative pointer attached to a control panel.

[Use the small JavaScript module](../../skills/realism-lab/scripts/response.mjs) · [Replay the numbers](#reproduce) · [Check menu focus](../../skills/realism-lab/references/menus.md)

## Which velocity should survive an interruption?

[Apple’s spring animation session at 14:27](https://developer.apple.com/videos/play/wwdc2023/10158/?time=867) shows a control changing destinations while keeping its velocity. [Android’s spring examples](https://developer.android.com/develop/ui/views/animations/spring-animation) illustrate targets and velocity as parts of an animation. We tested our own continuous model. Neither platform was benchmarked.

| Action at the interrupt | Trips outside the interval | Instant speed edits | Mean magnitude of the edit | Largest excursion |
| --- | ---: | ---: | ---: | ---: |
| Keep all velocity | 796 / 1,440 | 0 | 0 px/s | 31.79 px |
| Set velocity to zero | 0 | 1,440 | 951.86 px/s | 0 px |
| Keep the nearest allowed velocity | 0 | 802 | 456.25 px/s | 0 px |

The interval runs from the **current** position to the new target. We counted either going back out through the start or passing the destination. Excursions below 10⁻⁸ design pixels count as zero. Speed edits use the same numerical tolerance in px/s. Six edits suppressed excursions too small for that count. These are balanced stress cases, including mirrored directions. They do not estimate how often a player sees a problem. No motion preference was measured.

- A compass flourish can keep momentum. A player may even want that slight reversal.
- A direction pointer can give up momentum to stay inside the interval. That changes velocity abruptly. When a player reverses direction immediately, a cut to zero can still be necessary.
- For an instant read, show the final state on the first eligible frame. Provide a way to remove unnecessary movement. See [W3C’s explanation of animation from interaction](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

## A bound an animator can use

Take the new fixed goal `g`, current position `x`, incoming velocity `v` and angular frequency `w > 0` in inverse seconds. For the critically damped spring let `d = x − g`. The error obeys `e'' + 2w e' + w² e = 0`. The double root gives this [standard solution](https://www.theorangeduck.com/page/spring-roll-call).

```text
r = v + w d
position(t) = g + (d + r t) exp(−w t)
velocity(t) = (v − w r t) exp(−w t)
```

For a goal to the right, the motion must start with `v ≥ 0`. It stays nondecreasing exactly when `r ≤ 0`. Otherwise the velocity eventually turns negative. Reflect both signs for a goal on the left. At equal positions the only stationary answer is zero.

**Clamp the initial velocity to the interval with endpoints 0 and `w(g − x)`.** This is the smallest absolute change of velocity that keeps this spring monotone to a fixed goal. Apply the clamp when the target changes. Avoid snapping the position or reapplying a new ease on every display update.

```js
import { critical, approach } from '../../skills/realism-lab/scripts/response.mjs'

const omega = 16
const incoming = critical({ x: 0, v: 0 }, 240, omega, 0.080)
const goal = 96
const rebased = approach(incoming, goal, omega)
const next = critical(rebased, goal, omega, 1 / 60)
```

The incoming position is 87.858 px and speed is 1,366.609 px/s. For a fixed goal at 96 the cap is only 130.272 px/s. For 320 keep the entire velocity. With the original velocity the first future extreme is at `v / (w r)` when that quantity exists and is positive.

| New goal | Time to turn with full velocity | Position there | Initial velocity after limiting |
| ---: | ---: | ---: | ---: |
| 0 px | 30.81 ms | 105.84 px | 0 px/s |
| 96 px | 69.09 ms | 121.58 px | 130.27 px/s |
| 144 px | 182.38 ms | 145.58 px | 898.27 px/s |
| 320 px | No turn | — | 1,366.61 px/s |

Adjust `w` in a quiet move first. From rest, about 95% of the trip is complete when `wt ≈ 4.744`. Use the actual display distance to choose a resting tolerance for position **and** speed. Stop updating once both are small enough. An interrupted move can take a different time.

## The projected cursor can still turn around

In a perspective view, a decorative marker moves from `(X, Z) = (1, 2)` to `(2, 3)` with incoming velocity `(0, 16)` and `w = 16`. The camera looks down positive Z. Each axis moves strictly within its own interval. But initially the projection `f X/Z` moves left because depth increases faster in proportion. At `f = 540 px` the sampled detour is **24.16 px** at 29.17 ms.

| Step along the path | Escaped the projected interval | Accumulated backward motion | Worst sampled excursion |
| --- | ---: | ---: | ---: |
| Limit each axis independently | 112 / 600 | 112 / 600 | 61.63 px |
| Limit along the common segment | 0 / 600 | 0 / 600 | 0 px |

For displacement vector `D` project the velocity onto `D`, clamp the coefficient `dot(v,D) / dot(D,D)` between 0 and `w`, and multiply it by `D`. For zero displacement return zero velocity. Use the same frequency and elapsed time on every axis. This is `alongSegment` in the module. It discards sideways motion. Avoid it on a deliberate arc or on a simulation body whose velocity affects play.

Now each coordinate shares one progress value `a` that increases from 0 to 1. The derivative of `(X + a Dx)/(Z + a Dz)` with respect to `a` has numerator `Dx Z − X Dz` and positive denominator `(Z + a Dz)²`. Its sign cannot change while depth stays positive. Check the result after projection if the view, target, focal length, attachment or depth range changes. A camera cut or a position behind the eye needs its own reset policy.

## Keep the time of the press

For uninterrupted fixed goals, splitting a 280 ms span at seven render rates agreed within 10⁻⁸ in each state variable in 30,240 comparisons. Then we moved the target change to the next display tick while still inspecting the same instant 50 ms after the real press. The mean absolute discrepancy at 60 Hz was **6.37 px**, reaching **21.37 px**. At 120 Hz it was 3.18 px on average, reaching 10.82 px. These are simulated phase errors. The UI and display latency of a device were not measured.

Advance the old motion to the timestamp of each accepted action, change its destination, then advance the remainder. If the input arrives late, choose how much state can actually be replayed. Only compare timestamps in a shared clock domain. Keep navigation repeat, sound and confirmation independent of the spring. Test a held key, a pointer release and a change to reduced motion mid-flight.

## Reproduce

From the repository root, run the following offline. The first command rebuilds both tables in memory and separately integrates the four examples with fourth-order Runge–Kutta. The Node commands exercise the same module shipped in the skill.

```sh
python -S studies/handoff/check.py
node studies/handoff/measure.mjs
node studies/handoff/screen.mjs
```

- [Scalar results](results.json) and [generator](measure.mjs). Six rates from 8 to 32 s⁻¹, 12 interruption times from 8 to 352 ms, ten new destinations and two mirrored directions. Each policy uses the analytic extreme and 256 independent time samples per case. The scheduling control uses four goals and each integer millisecond from 1 to 300 at seven display rates.
- [Perspective results](screen.json) and [generator](screen.mjs). Four starts, six destinations and 25 velocity pairs. One second sampled at 240 Hz, rounding projected distances to five decimal places. Sampled maxima can miss a peak between frames. A lateral and depth slice suffices to expose the issue. The module also accepts three-component vectors.
- [Independent check](check.py). The numerical example checks and the tabulated rounding concern the formulas. Compare the actual scene in motion with players before choosing a policy. Ask which item will activate during the turn and whether they saw the change.

[More studies](../) · [Focus and controls](../../skills/realism-lab/references/menus.md)
