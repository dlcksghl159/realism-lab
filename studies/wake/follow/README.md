# Which camera is closer?

At 24 Hz, **A keeps the follower closer to the buoy along the travel axis. B tracks the intended camera motion more closely.** Both statements hold on every tick. At the turn, a third question gives a split decision. The buoy sits nearer the middle of the 2D image with A and nearer the middle of the 3D image with B.

[Pause Wake at the turn in 2D](https://dlcksghl159.github.io/realism-lab/wake/#en&test=camera&view=2d&rate=24&ink=1&t=2) · [Try the same instant in 3D](https://dlcksghl159.github.io/realism-lab/wake/#en&test=camera&rate=24&ink=1&t=2) · [Replay the measurements](#replay)

![Buoy center at two seconds. In 2D A is 8.91 pixels right of center and B is 14.78 right. In 3D A is 15.26 left and B is 8.79 left.](turn.svg)

## Choose the question before changing the controller

A designer reports that the camera trails too far. What should change?

- **Keep the approved delay across machines.** Measure departure from a reference trajectory as the tracking rate changes.
- **Tighten the follow.** Decide how much of the distance between subject and follower to keep.
- **Leave room for a hazard.** Project both subject and hazard into the shot. Check the intended safe area. Here we test a simpler framing request, horizontal centering.

[Godot 4.5 Camera2D](https://docs.godotengine.org/en/4.5/classes/class_camera2d.html) exposes the target and screen center separately. [Cinemachine 3.1 Position Composer](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachinePositionComposer.html) separates screen position, dead zone and damping. All measurements below come from Wake or the stated mathematical controls.

## Give both methods the same journey

The buoy starts at −1.75 m, accelerates at 8 m/s² for 0.25 s, coasts at 2 m/s for 1.5 s and brakes for 0.25 s. It returns along the same path. The prescribed camera follows the entire trajectory with a 125 ms half-life. For target coordinate `x` and follower coordinate `c`, its velocity is `k(x − c)` with `k = ln(2)/0.125` per second.

**A** holds the latest target position over the interval just finished. **B** traces the segment between samples. Wake’s readout compares each to the prescribed curve. At the 2 s turn, select **Now** to see A miss by 20.90 mm and B by 0.87 mm.

| Tracking rate | A to curve | B to curve | A to buoy | B to buoy |
| ---: | ---: | ---: | ---: | ---: |
| 12 Hz | 66.53 | 1.89 | 245.27 | 311.77 |
| 24 Hz | 34.64 | 0.47 | 277.15 | 311.78 |
| 30 Hz | 27.93 | 0.30 | 283.85 | 311.78 |
| 60 Hz | 14.19 | 0.08 | 297.59 | 311.78 |
| 120 Hz | 7.15 | 0.02 | 304.63 | 311.78 |

Values are [root mean square horizontal distances](scores.tsv) in millimetres before composing the shot. The rankings held on all [984 ticks across five rates](track.tsv), even at 30 Hz where acceleration changes halfway through some intervals. The second four seconds repeat this horizontal movement exactly.

### Why one result is built in

Write `g = x − c` at each tick. For a constant interval `h` let `z = kh`, `E = exp(−z)` and `F = (1 − E)/z`. Applying the [two follow updates](../../tracking/#follow-the-moving-target) to a target displacement `Δx` gives

```text
gA_next = E gA + E Δx
gB_next = E gB + F Δx
q       = E/F = z / (exp(z) − 1)
```

Subtract `q` times the second line from the first. The movement cancels and `gA − q gB` shrinks by `E` each tick. In periodic steady state this difference must be zero. It also stays zero if both cameras start on the target. Since `0 < q < 1`, A is closer whenever the gap is nonzero. **Changing the route alone cannot overturn this result.** The 984 observations check one relation. Variable intervals, cuts and camera limits need separate checks.

### Keep the tighter framing deliberately

At 24 Hz, A places the follower 11.108% of the way from B toward the target. At 12 Hz that fraction grows to 21.33%. If the 24 Hz result is the approved one, try holding its fraction fixed while tracking with B.

```js
state = followLine(state, previousX, currentX, seconds, 0.125)
const displayX = state + 0.111079844 * (currentX - state)
```

Keep `state` for the next update. This [exploratory blend](blend.tsv) held the RMS target gap between 277.139 and 277.146 mm at the five rates. At 12 Hz individual positions still missed the same blend of the ideal camera and target by up to 3.84 mm. This is a tuning option derived after seeing the run.

## Put the buoy in the frame

At 1.75 s, when braking starts, A puts the buoy nearer image center in both views. At 2 s the views disagree. For a 1,030 × 726 image the [2D section](../../../web/wake/section.mjs) puts the follower at 46.3% of the width. The [perspective lens](../../../web/wake/space.mjs) aims 0.226 m to its right along world X.

Across eight seconds at 24 Hz, A was nearer center in **180/192** side views and **172/192** perspective views. The winner changed on eight ticks. Removing the composition offsets gave A all 192 ticks in each view. The [signed distances](screen.tsv) use the base center at its changing height before clipping and shading. The guide circle sits higher. Other image sizes can change the result.

## Can B miss the intended delay by more?

Try a constructed 250 ms interval. Start together at rest. Move the target for 125 ms and hold it still for 125 ms. Accelerate at 8 m/s² for half the move and brake equally for the other half. Both trips end 31.25 mm away at rest.

| Travel during the interval | Intended camera position | A miss | B miss |
| --- | ---: | ---: | ---: |
| First half | 20.09 mm | **3.35 mm** | 5.75 mm |
| Last half | 8.93 mm | 14.51 mm | **5.41 mm** |

[Both estimates](interval.tsv) see identical endpoints. A advances 23.44 mm and B advances 14.34 mm in both runs. Only the early move gives the camera an extra half-life to close the gap. If the game records substeps, process them in order or [split at known acceleration changes](../../../skills/realism-lab/scripts/follow.mjs).

## Replay

Run from the repository root. Each command reads the checked-in results and fails on a mismatch. The Python check runs alone with Python 3.10 or newer.

```sh
node studies/wake/follow/capture.mjs
python -B -S studies/wake/follow/check.py
```

The [plan](plan.md) records the initial finding before the follow-up. [Capture](capture.mjs) reads [Wake’s trial](../../../web/wake/motion.mjs) with 65% compression and no crossing waves, and checks the graph and both readouts. [Python](check.py) reconstructs the path and integrates `k exp(−k(t − s)) x(s)` over the previous four seconds, dividing by `1 − exp(−4k)` to include earlier periods. It repeats this with each assumed input history.

[Composite Simpson integration](https://dlmf.nist.gov/3.5#E7) splits at the changes of acceleration. Doubling subdivisions from 64 to 128 per piece changed positions by at most 3.76 × 10⁻¹¹ m. The finer run agreed with the recorded coordinates within 5.17 × 10⁻¹¹ m. This checks arithmetic against a prescribed trajectory. Comfort and hazard visibility still need trials in the intended game.
