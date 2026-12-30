# Why does the camera follow more closely at 24 Hz?

[Reference code](track.py) · [Measured differences](results.md) · [A screen window on a slope](window.md) · [Reproduce](#reproduce-the-comparison)

Run right at 6 m/s on a flat stretch. Mark the character's chest and the centre of the screen. Turn off shake, lookahead and camera limits. Use an 80 ms half-life and 100 pixels per metre. After a long run the chest should settle **69.25 px** ahead of this camera. With a common update it settles at **57.50 px** at 24 Hz and **67.19 px** at 144 Hz. A test against a stationary target passes at both rates.

The update uses the right decay factor. It gives the target's **last position** credit for the whole interval. At a lower frame rate the character travelled farther during that interval.

| What changes first? | Test |
| --- | --- |
| The actor stops at a different spot in the world | [Integrate the speed ramp](#stop-at-the-right-position), including the instant it ends. |
| World positions match but the framing changes | [Follow the moving target](#follow-the-moving-target). Keep the two last resolved positions. |
| The view moves forward through a reversal | [Separate lead from prediction](#separate-lead-from-prediction). Check what happens when the command changes back. |
| A locked sprite jiggles at 144 Hz only | [Match the two pose times](#match-the-two-pose-times) before rounding. |
| A missed frame leaves a persistent offset | [Look for a turn in the screen limits](window.md), even if world X never turns. |
| A slow pan stalls only far from spawn | [Translate the entire test](#translate-the-entire-test) and inspect position storage. |

## Stop at the right position

Start at +6 m/s and request zero with a 40 m/s² limit. Over 200 ms the character brakes for 150 ms and stands still for 50 ms. The area under the speed curve is **0.45 m**. Using the final speed for the whole interval gives 0 m. Averaging the two speeds gives 0.60 m. All three finish at rest.

The same split handles a diagonal change or a reversal. Let `v` be the current velocity vector, `u` the requested velocity, `A` a positive acceleration limit and `h` elapsed seconds. Use one budget for the whole vector.

```text
reach = length(u - v) / A
t     = min(h, reach)
a     = (u - v) / reach             if reach > 0, otherwise zero
dx    = v*t + a*t*t/2 + u*(h - t)
v1    = u                            if reach <= h, otherwise v + a*t
```

This gives the velocity of a bounded step such as [Unity's Vector3.MoveTowards](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Vector3.MoveTowards.html) applied to velocity with allowance `A*h`. Computing displacement is an additional integration. See [Glenn Fiedler on integrating velocity](https://gafferongames.com/post/integration_basics/). With a request for −6 m/s instead, the actor reaches zero at 150 ms, then returns to the starting point at 300 ms. A sweep along the single end-to-end displacement would see **no travel**. A post 0.30 m ahead lies on the outbound path.

For a free move, split at each accepted input change and at `reach`. For a collision, also split at impact and continue from the resolved velocity. A curved path may need subdivision or a suitable continuous query. Use the [collision tests](../route/handling.md) and [active contact planes](../../skills/realism-lab/references/stride.md#when-two-walls-disagree). Never commit an untested free move because the camera used it for prediction.

## Follow the moving target

Use a fixed axis, with actor coordinate `x` and camera coordinate `c`. Subtract any constant composition offset first. Define the camera by its velocity `dc/dt = k(x - c)`, where `k = ln(2) / halfLife`. This first-order filter has one state. A [damped spring](https://www.ryanjuckett.com/damped-springs/) also stores velocity and has a different response.

For a fixed target, [Rory Driscoll's exponential interpolation](https://www.rorydriscoll.com/2016/03/07/frame-rate-independent-damping-using-lerp/) removes the per-frame dependency. With `E = exp(-k*h)`, the gap shrinks by `E`. But if the actor moves at constant speed `v` and we filter toward the **newest** sample, the gap evolves as

```text
gap1 = E * (gap0 + v*h)
steady gap = v*h / (exp(k*h) - 1)
```

The continuous model gives `v/k` in steady motion. This accounts for the opening numbers. The actor can be exactly on time in every frame.

### If you have two positions

Connect the two resolved samples with a line, called the chord here. Integrate the camera along that line. Both samples are available when finishing the interval. This requires no access to future controls. [MathWorks' conversion notes](https://www.mathworks.com/help/ident/ug/continuous-discrete-conversion-methods.html) describe the distinction between holding an input fixed and interpolating it between samples.

```python
from math import exp, expm1, log

def follow_line(c, x0, x1, seconds, half_life):
    if seconds == 0:
        return c
    z = log(2) * seconds / half_life
    f = -expm1(-z) / z
    return x1 - exp(-z) * (x0 - c) - f * (x1 - x0)
```

Supply a positive half-life, increasing times and unrounded coordinates. [`expm1`](https://docs.python.org/3/library/math.html#math.expm1) retains precision for small steps. Repeat per axis in a fixed basis. If three physics ticks ran before drawing, consume their segments in order. A single line across all three can cut through a corner. On a cut or teleport, reseed both poses and the camera. A zero-duration update above holds the camera.

### If you know the acceleration

Take the gap `e = x - c`. It obeys `de/dt + k*e = v`. Multiply by `exp(k*t)` and integrate over a segment with `v(t) = v0 + a*t`. The two weights below come from integrating the constant and linear terms.

```text
z  = k*h
E  = exp(-z)
F  = (1 - E) / z
G  = (1 - F) / z
e1 = E*e0 + h*v0*F + h*h*a*G
c1 = x1 - e1
```

At zero duration use `F = 1`, `G = 1/2`. [track.py](track.py) evaluates a short series for `G` near zero. Its `drive` function applies the equations to the ramp, then the coast. Splitting either piece again gives the same solution up to rounding. That statement assumes the same command times, free movement, fixed basis and constant filter rate. Changing how input gets sampled or how contacts get resolved can change the path itself.

### How much can the line miss?

With continuous velocity and acceleration bounded by `A`, the chord's position error is at most `A*h²/8`. [Florida State's interpolation notes, equation 9](https://people.sc.fsu.edu/~jpeterson/interpolation.pdf#page=69) give the smooth case. For this motor let `d` be path minus chord. Both `A*t*(h-t)/2 + d` and `A*t*(h-t)/2 - d` have nonpositive second derivative on each piece and continuous first derivative at the joins. Both are concave with zero endpoints. Thus both stay nonnegative, including through a change of command.

The camera inherits a bound. Start with zero error and carry `B1 = E*B0 + (1-E)*A*h²/8` in metres. The filter gives its old state weight `E` and the intervening path positive weights totalling `1-E`. Even the longest-step bound at 60 Hz is only **0.139 px** here. A 100 ms gap raises it to **5 px**. An instantaneous velocity change breaks the continuous-velocity premise. Split there or measure against another reference.

## Try the same path in JavaScript

[follow.mjs](../../skills/realism-lab/scripts/follow.mjs) supplies a straight segment, a constant acceleration segment and a vector speed ramp. Pass a half-life in seconds and zero lead. The [camera guide](../../skills/realism-lab/references/camera.md#follow-a-target-between-samples) covers the call signatures. Run `node tests/swell.mjs` from the root to check steady motion at nine rates, exact stops, diagonal changes and reversals. It also checks [points on a moving wave](../ripples/inverse.md).

## Reproduce the comparison

From the repository root with Python 3.10 or newer, the first command recomputes all tables offline and fails on a mismatch. The others print the 224 paired runs or one frame-by-frame trace as CSV.

```sh
python -S studies/tracking/check.py
python -S studies/tracking/check.py --runs
python -S studies/tracking/check.py --trace reverse gap 15
```

The [replay](check.py) starts from rest at the origin and runs for two seconds. `reverse` holds +6 m/s, requests −6 at 515 ms, releases at 959 ms, then makes a shorter run. `pulse` includes a 22 ms neutral interval and several interrupted accelerations. Shift all inputs by 0 through 15 ms. The clock uses 72,000 units per second. Five uniform schedules run at 24, 30, 60, 120 and 144 Hz. `uneven` repeats 8, 17, 11, 33, 12, 27 and 9 ms, shortening the last step. `gap` removes five samples between ticks 26 and 32 at 60 Hz.

All motors receive the same exact command times and velocities. The first two columns of errors below change only how displacement is integrated between commands and display times. Both camera alternatives receive the **exact actor positions** at display times. We measure absolute deviation from the specified motion, converted at 100 px/m. Each figure is the largest over that column's 32 runs.

| Schedule | End speed | Mean speed | Newest target | Chord |
| --- | ---: | ---: | ---: | ---: |
| 24 Hz | 15.1164 | 1.3547 | 11.4501 | 0.5294 |
| 60 Hz | 5.2653 | 0.3033 | 4.7677 | 0.0855 |
| 144 Hz | 2.1391 | 0.0614 | 2.0145 | 0.0148 |
| Uneven | 6.9640 | 1.0300 | 6.4412 | 0.1882 |
| Gap | 11.0809 | 0.3033 | 16.8360 | 0.7447 |

At 533.333 ms in the trace above, the reference camera is at 1.983439 m. The newest-target update gives 2.151799 m and the chord gives 1.983396 m. The chord's worst miss is elsewhere. [All schedules and bounds](results.md#motion-and-follow)

**A reversal that favours the newest sample.** Start at 3 m/s with the camera centred. Accelerate at −40 m/s² for 100 ms. The actor reaches 0.1125 m and comes back to 0.10 m. The correct camera ends at 5.2192 px. The newest sample gives 5.7955 px, the line just 3.3111 px. The line loses the excursion. Its lower peak in every one of the 224 paired runs leaves room for failures like this.

**Cross-check.** A second calculation constructs acceleration changes with rational times, independent of the display schedule. For a change `da` made `r` seconds ago, add `da*r` to velocity, `da*r²/2` to position and `da*(r²/2 - r/k + (1-exp(-k*r))/k²)` to camera position. Sum from rest at each query. The incremental solution agrees at all 31,744 display samples within 1e−10 m and 1e−10 m/s. The check also evaluates the filter weights with 70-digit decimal arithmetic. These are synthetic trajectories and analytic projections. No hardware latency, rendering cost or player comfort was measured.

## Separate lead from prediction

Put `x + L*v` into the filter, with `L` in seconds. The gap equation becomes `de/dt + k*e = (1-k*L)*v`. Multiply the two motion terms in the update by `1-k*L`. For a camera starting centred, this mixes a fraction `q = k*L` of the raw position with `1-q` of the ordinary filtered position. This identity assumes the actual derivative of the same continuous target.

At **115.42 ms** of lead here, the gap disappears. So does all attenuation of a moving target. For a sinusoid of angular frequency `w`, substituting into the differential equation gives an amplitude ratio of `hypot(k, q*w) / hypot(k, w)`. At 8 Hz the ratio rises from 0.170 with no lead to 0.521 with half that lead, then 1.000 with full compensation. [Cinemachine Position Composer](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachinePositionComposer.html) warns that lookahead can amplify animation noise. These numbers describe our filter. Inspect the animation bone and the resolved body separately.

**Prediction asks a different question.** At +6 m/s, request −6 and predict 200 ms ahead. Continuing the old velocity gives +1.20 m. Integrating the current command gives +0.40 m. If the request lasts only 50 ms before switching back, the actual displacement is +1.10 m. The errors are now 0.10 m and 0.70 m. [Eight interruption times](results.md#lead-and-motion-prediction)

Keep composition offsets separate from player motion. The [Japanese Siv3D camera tutorial, §49.10](https://siv3d.github.io/ja-jp/tutorial3/camera2d/#4910-2d-カメラの制御) demonstrates a separately smoothed offset when a car changes direction. In a game, log the offset, requested velocity, resolved velocity and forecast error. Include a blocked move. Use a projection of the actual pose for hard screen limits and [check clearance](../../skills/realism-lab/references/camera.md#fit-the-projection) at the final eye.

## Match the two pose times

Turn the filter off. At 60 physics ticks per second, draw the actor between the last two poses using the [accumulator fraction](https://gafferongames.com/post/fix_your_timestep/). If the camera locks to the newest physics pose, the marker offset is `(fraction - 1) * 10 px` at the test speed. At 60 Hz with aligned clocks it is a constant −10 px. At 144 Hz it ranges from −10 to −0.833 px and visits **ten rounded positions** in one second. Following the same rendered time gives one position at zero. [Timing table](results.md#mixed-clocks)

This replay uses exact rational times and rounds the relative coordinate once with `floor(value + 0.5)`. A stable pixel can still be a tick late. Matching the delayed pose retains the interpolation delay. In [Godot 4.5's manual camera example](https://docs.godotengine.org/en/4.5/tutorials/physics/interpolation/advanced_physics_interpolation.html), check the interpolated target transform and inheritance from moving parents. Keep simulation queries on their authoritative clock.

After time alignment, try [Rooftop Post's four pixel grids](../pixel/) to isolate raster rounding. For a camera that should stay still until the actor pushes an edge, try [the hidden turn](window.md) before adding damping.

## Translate the entire test

Run straight at 6 m/s for one second. Separately, let the camera settle for one second on a stationary marker a metre ahead. Move both tests far from the origin without changing any distances. The camera should have about 0.0173 px left to travel. This time, store the updated position after each step as a [32-bit float](https://docs.python.org/3/library/struct.html#format-characters), keeping intermediate calculations in Python's usual double precision.

Starting at 4,096 m, the actor covers 6.0059 m at 60 Hz and 5.9766 m at 144 Hz. At an intentionally extreme 1,048,576 m, consecutive positive positions are 0.125 m apart. A 60 Hz advance of 0.10 m rounds up to 0.125 m. A 144 Hz advance of 0.0417 m rounds to zero. Even the camera approaching its **stationary** target freezes there at 144 Hz. Its first correction is smaller than half that spacing. [Nine storage tests](results.md#position-storage)

Try local state relative to a stable origin. Subtracting two already rounded world positions cannot recover a lost step. During a rebase transform the actor, previous and current samples, camera and any retained limits together. Verify the actual engine and renderer. For example, [Godot 4.5's large world notes](https://docs.godotengine.org/en/4.5/tutorials/physics/large_world_coordinates.html) distinguish vector precision, double-precision physics and limits of the 2D renderer. This experiment isolates storage alone.
