# The turn a screen window can miss

[Motion and follow](README.md) · [Solver](track.py) · [3,024 comparisons](results.md#screen-window)

Let one marker move freely inside a horizontal band. Translate the camera only as far as necessary when the marker pushes an edge. No spring, recentering, shake or lead. After a dropped frame, the marker can be inside the band in both recordings yet **stay in two different places**. A short excursion changed the camera's position in just one recording.

Itay Keren's [GDC slides on side-scrollers](https://media.gdcvault.com/gdc2015/presentations/Keren_Itay_ScrollBack.pdf#page=20) distinguish a window from snapping, smoothing and projected focus. Here the free zone and hard limits coincide. [Cinemachine's composition guide](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachinePositionComposer.html#shot-composition) also allows a soft region between them. The following calculation covers the hard version only.

## A 2D reversal

Use 100 pixels per metre, an eye at zero and a band of ±60 px around the screen centre. The character starts at 0.55 m with speed 3 m/s and acceleration −60 m/s².

| Time | World X | Marker if the eye stays still | Eye following the edge | Marker with that eye |
| ---: | ---: | ---: | ---: | ---: |
| 0 ms | 0.550 m | 55.0 px | 0.000 m | 55.0 px |
| 50 ms | 0.625 m | 62.5 px | 0.025 m | 60.0 px |
| 100 ms | 0.550 m | 55.0 px | 0.025 m | 52.5 px |

At 50 ms velocity passes through zero. The camera has moved 0.025 m. It stays there as the character comes back inside. Sampling only at 0 and 100 ms loses the push. If the character stops at 100 ms, the **2.5 px** difference persists. A camera tracking only displayed samples may intentionally ignore that excursion. A replay expected to keep the same framing at the same simulation time needs the turn.

For a fixed symmetric window this is the stateful clamp called a *play operator* in the [hysteresis notes by Martin Brokate, equations 2.1–2.4](https://mediatum.ub.tum.de/doc/1701112/1701112.pdf#page=7). Process the position extrema in order. In 3D the limits themselves can turn.

## A 3D climb with no reversal in X

Use fixed camera axes, X to the right, Y up and Z positive into the scene. Move the eye horizontally only. Take a centred perspective lens with focal length 540 px, equivalent to a 90° vertical field of view on a 1080 px high image with square pixels. Set the band to ±216 px.

```text
X(t) = 1.59 + t
Z(t) = 4 + 25*t²
Y(t) = (Z(t) - 4) / 2
```

The marker travels on a slope for 100 ms. X increases at exactly 1 m/s. The projected coordinate is `540*(X-eye)/Z`. To keep the marker at or left of +216 px, the eye must be at least

```text
X - 216*Z/540 = -0.01 + t - 10*t²
```

That lower limit is −0.01 m at both ends but **+0.015 m at 50 ms**. A check for an X reversal finds nothing. Following the moving limit leaves the marker at 212.824 px at the end. Sampling just the endpoint leaves it at 214.729 px, **1.906 px** farther right. Both are inside.

This example uses velocity `(1, 0, 0)` approaching `(1, 2.5, 5)` m/s with an acceleration budget of `hypot(25, 50)` m/s². The [replay](check.py) checks the full vector, the grade, the point of reaching speed and the coast. Y drops out of the horizontal projection for this fixed lens.

**Transfer to another slope.** For a walkable plane with normal `n` and a horizontal request `(vx, vz)`, setting `vy = -(nx*vx + nz*vz)/ny` preserves the requested plan-view heading and speed. Renormalising this tangent to the original speed instead preserves distance per second *on the slope*. On this grade, 6 m/s along Z becomes 6.708 m/s over the ground under the first convention. A 6 m/s ground speed gives 5.367 m/s along Z under the second. Check slope eligibility before dividing by `ny`. Use the resolved displacement on steps, moving supports and walls. [Godot 4.5's CharacterBody3D](https://docs.godotengine.org/en/4.5/classes/class_characterbody3d.html#class-characterbody3d-method-get-real-velocity) documents why the real velocity on a slope can differ from the request.

## Solve the two limits

Take the desired interval `[left, right]` in pixels relative to the principal point. Let `u` be world metres per pixel at the marker. For orthographic projection use the reciprocal pixel scale. For perspective use `Z/f` with positive depth and focal length in pixels.

```text
left <= (X - eye) / u <= right
X - right*u <= eye <= X - left*u
```

This is one simple instance of [Gleicher and Witkin's idea of controlling a camera through image features](https://graphics.cs.wisc.edu/Papers/1992/GW92/camera.pdf). The interval proof below uses one translating axis. Their framework also treats more general camera controls.

1. Start a new segment at each input, acceleration or contact change. Represent `X` and `u` by their value, velocity and constant acceleration at the start. Check depth throughout the segment, including any interior minimum. Verify actual clip planes separately.
2. For each screen edge `b`, find where the derivative of `X - b*u` vanishes. The time is `-(Xv - b*uv)/(Xa - b*ua)`. Skip a zero denominator and times outside the interval.
3. Sort the two endpoints and any interior times. At each time clamp the previous eye into the current allowed interval. For an intermediate render, solve up to that time from the start state. Keep query results separate from the simulation.

**Why this is sufficient.** Between those times each limit is monotone. If both move right, only the lower limit can push an initially valid eye. If both move left, only the upper can push. An expanding interval leaves the eye alone. A shrinking interval nests inside all previous intervals, so clamping once at its end gives the same result as following every contraction. This proves that inserting extra samples cannot change the final eye on those pieces. The algorithm needs no search for the instant of first touch when only the ending state is required.

The following example runs in Python from this directory.

```python
from math import isclose
from track import Curve, window

x = Curve(1.59, 1)
unit = Curve(4 / 540, 0, 50 / 540)
eye = window(0, x, unit, 0.1, -216, 216)
assert isclose(eye, 0.015)
```

**Check the pose between updates.** If the renderer linearly blends the two correct eye positions while sampling the actual curved actor path, the mid-frame marker exceeds the limit by 1.25 px in 2D and 0.997 px in 3D. If both actor and eye are linearly interpolated in these fixed axes, the linear inequalities hold between valid endpoints, but the actor follows a different path. Record which pose actually reached the screen.

## How often did the endpoint differ?

Use both sides, initial margins of 0, 0.25, 1, 3, 5 and 12 px inside the band, and outward speeds of 0.25, 0.5, 1, 1.5, 2, 3 and 4 m/s. Repeat over 1/60 s, 1/24 s and 100 ms. The 2D trials use inward acceleration of 20, 40 or 60 m/s². The 3D trials use constant lateral speed, initial depth 4 m, depth speed −1, 0 or 1 m/s and depth acceleration 10, 20 or 50 m/s² on the same grade.

At 100 ms, endpoint sampling changed the final marker by more than one pixel in **64 of 252** 2D cases and **34 of 756** 3D cases. At the two shorter intervals there were differences but none that large. [All counts and maxima](results.md#screen-window). These cases deliberately start close to an edge. They do not estimate incidence in a game.

Every case also repeats after splitting at 37% of the duration. The final eye agrees within 1e−10 m. A separate check uses 256 uniform steps, clipping the projected marker in pixels and translating the eye by the excess. Its largest discrepancy from the analytic answer is under 0.000051 px.

To check that approximation, replace each eye limit by straight segments of duration `d = h/256`. Each limit differs from its curve by at most `(abs(Xa) + abs(b*ua))*d²/8` metres by the [chord bound](README.md#how-much-can-the-line-miss). A clamp is the middle of its three arguments. If every argument changes by at most this bound, so does the middle. Apply that fact at the combined breakpoints of both paths. The errors do **not** add 256 times. The check allows the larger limit bound plus 1e−12 m for arithmetic.

Retest with the actual projection after a zoom, orbit or shoulder change. Rotating axes, lens distortion and animated offsets can invalidate the quadratic assumption. Multiple markers can make the allowed interval empty. Check [group framing](../../skills/realism-lab/references/camera.md#frame-two-or-more-actors), obstruction and the projected extent of the actor separately.
