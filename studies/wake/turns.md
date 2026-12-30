# A focus ring can turn twice between samples

[Open the missed turn](https://dlcksghl159.github.io/realism-lab/wake/#en&test=marker&take=a&k=30&ink=1&view=2d&t=2.1061276238700866&path=0-0.2000000-1.2101000-0.2112000-0) · [Play the comparison](https://dlcksghl159.github.io/realism-lab/wake/watch.html#en/marker) · [Initial plans](peaks.md)

![The marker starts moving away from its new target at 2.101 seconds and returns to the route before the next sample at 2.117 seconds. The two measured samples at either end both read zero.](peak.svg)

The ring moves toward the lamp. At 2.101 s the player redirects it toward a fitting. The highlight keeps moving the other way. The same fitting gets another command just 11 ms later. Each command starts a new segment at the actual ring position.

The **selection itself changes immediately**. We measure how far the decorative response strays from the finite segment to its new destination. This is local motion on the model. It does not measure the accuracy of a click, the comfort of an animation or the fraction of players who would see it. Even a completely hidden turn can change the next position and velocity.

## How we missed it twice

In [14 schedules at 25 frequencies](peaks.tsv) the largest 60 Hz sample missed the peak by more than 1 mm in 199 of 350 cases. [Refining around sampled peaks](sampled.mjs) and probing just before switches brought that down to 25. The largest miss was 78.05 mm. Checking the end of the eight-second pass too cleared every case at that tolerance. In the [first comparison](microsecond.tsv) that simple change even cleared 0.001 mm. The simplest fix was a strong candidate.

Then we put two turns **inside** the replay. We changed how long a movement lasted and where it landed relative to a sample. We kept all 2,880 [timing histories](turns.tsv). They were constructed to stress a search routine.

| Keep the largest reading from… | Misses over 1 mm | Worst gap |
| --- | ---: | ---: |
| Samples at 60 Hz | 1,290 | 61.12 mm |
| Samples at 15 Hz | 1,927 | 72.87 mm |
| Refined search with endpoints, 60 Hz | 50 | 10.39 mm |
| Refined search with endpoints, 15 Hz | 214 | 23.17 mm |

[Checking the old search in another language](numeric-checks.md#which-side-of-a-change-does-the-marker-reach) exposed near-zero ties. At 15 Hz we could get 206 to 267 misses by varying the branch in each ambiguous case. One runtime need not realize either extreme. At 60 Hz all 50 remained. Keep cases where the first fix worked and state how the second test was selected.

## Two choices on a new command

For a trailing ornament, carrying velocity through a turn can give a continuous curve. For an indicator that has to remain between the old and new slots, project the incoming velocity onto the new segment. Drop the backward component. For a critical spring, cap the forward speed at `ω` times the remaining distance. The [response helper](../../skills/realism-lab/scripts/response.mjs) uses `alongSegment` for that step. The resulting velocity can change abruptly. Keep a stationary mark on the actual selection. Offer an instant presentation too.

For the free response, keep the original sample times for RMS. Find the worst instant separately and put it on the plot. The [player](../../web/wake/deck.mjs) does the extra search on a changed path. It uses the same motion at any display rate. A link can retain times between the microsecond entries in the edit list. At a switch the new response owns the timestamp. The old response is evaluated just to its left, within a few floating-point steps. This approximates a one-sided limit.

## Recover the extrema

The [critical response](https://www.ryanjuckett.com/damped-springs/) assumes the same positive angular frequency on every axis and a fixed target over each interval. For the following calculation write `D` for the starting point minus the target, `V` for incoming velocity divided by `ω` and `u = ωt` for elapsed time in dimensionless units. Relative to the target the point is

```text
R(u) = (D + u(D + V)) exp(−u)
A = D·D       B = D·V       C = V·V
M = A + B     K = (D + V)·(D + V)
```

Distance to a segment has three pieces. Compare each candidate against the **actual clamped segment**. Include both endpoints of the time interval. Squared distance has a continuous derivative at a projection boundary because the normal term agrees on both sides and the extra along-axis distance is zero there.

1. **Projection inside.** The normal component is proportional to `u exp(−u)`. Include `u = 1` when present. This also handles a segment of zero length.
2. **Beyond the target.** The projection `D·R` can be negative only if `M < 0`. Setting `R·R′` to zero leaves the quadratic `B + (C − A)u − Ku² = 0`. Keep any roots in the interval. The implementation uses the product of the roots to avoid a subtraction between nearly equal numbers.
3. **Behind the start.** This requires `B > 0`. Past `u = 1`, both the excess projection while positive and the normal distance decrease. Below one, multiply `(R − D)·R′` by `exp(2u)` to get `F = B + (C − A)u − Ku² + (Mu − B) exp(u)`. Its third derivative is `(A + 2M + Mu) exp(u)`, positive here. Bracket roots of the second derivative, use those to split the first derivative into monotone pieces, then split `F` in turn. The implementation evaluates small differences with `expm1`.

`segmentTimes` returns candidate **elapsed seconds**, including extra valid times from neighboring pieces. Evaluate them all with the same spring and segment. It is intended for ordinary game units. Do not apply it across a changing target, unequal per-axis coefficients or a nonlinear clamp.

## Check it

```sh
node tests/segment.mjs
node studies/wake/peaks.mjs --first-pass
node studies/wake/peaks.mjs
node studies/wake/turns.mjs
python -B -S studies/wake/numerical.py
```

The [general cases](../../tests/segment.mjs) include arbitrary 2D and 3D directions, incoming speeds and constrained velocities. For the display histories, [the audit](numeric-checks.md) rotates the problem into the fittings’ plane, then checks positions, the jump target and the recorded dense comparison. These checks cover sampled data and implementation agreement. They do not prove floating-point completeness.
