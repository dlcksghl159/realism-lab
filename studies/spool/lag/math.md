# The sign changes on the way back

[Two close drops](README.md) · [Fixed replay contract](before.md) · [Earlier shadow and grip searches](../prior.md)

## One segment of a moving target

Work in one screen coordinate. The goal goes from `a` to `b` in `T` seconds at constant speed. The follower starts at `x`. Write `k = ln(2) / halfLife`, with both times in the same units. For `dx/dt = k(g − x)`, subtract the moving goal instead of a stationary one. During this interval the signed error `e = x − g` obeys

```text
de/dt = −k e − (b − a)/T
e(T)  = exp(−kT) e(0) − (b − a) (1 − exp(−kT))/(kT)
```

Add back `b`. With `u = kT` and `p = 1 − exp(−u)`, the result is

```text
x(T) = x + p (a − x) + (1 − p/u) (b − a)
```

When `T` is zero return `x`. When `a = b` this reduces to the [stationary-goal rule](https://www.rorydriscoll.com/2016/03/07/frame-rate-independent-damping-using-lerp/). A jump to a new target at time T leaves the follower at the position it reached on the old path. A discontinuity in the follower itself, such as a new pickup, needs a separate state change.

[follow.mjs](../../../skills/realism-lab/scripts/follow.mjs) uses `−expm1(−u)` and a short series for the weight `1 − p/u = u/2 − u²/6 + u³/24 − …` near zero. At large u it retains the `1/u` part of a moving target's lag. All three weights on `x, a, b` are nonnegative and sum to one. One way to see it is to integrate the two nonnegative linear basis functions against the positive exponential kernel. The helper clamps rounding overshoot to that hull. Use a meaningful local origin and scale. Tiny displacements at a large coordinate can round away before a call.

```js
import { followLine } from './skills/realism-lab/scripts/follow.mjs'

// A freely moving end of thread. Times in seconds, positions in CSS pixels.
// Initialize once at pickup, then call after every received point, in order.
let old = { x: 104, t: 0 }
let thread = old.x
function arrive(point) {
  thread = followLine(thread, old.x, point.x, point.t - old.t, 0.04)
  old = point
  return point.x + Math.max(-5, Math.min(5, (thread - point.x) / 4))
}
```

The [earlier camera helper](https://github.com/dlcksghl159/realism-lab/blob/74374438a0d432f59cdb5ee5cba2c38c3c75125f/skills/realism-lab/scripts/follow.mjs) already integrated the same goal. For a stress test with `x = a = 0`, `b = 1` and `T/halfLife = 10⁻¹⁶` its subtractions returned zero. The current expression retains about 3.47 × 10⁻¹⁷. A roundoff improvement at this scale has no visible effect on these drops.

For a two-dimensional offset, cap the length of the vector. This example has horizontal travel only. The second endpoint becomes available when it arrives. The helper cannot make the last display frame aware of input the game has yet to receive. Use the same projection if following in pixels. A moving camera can turn a straight world path into a curved screen path.

## Could a value between 5 and 10 work?

We asked this **after** seeing the five planned settings. For one tick of duration `D` write `w = kD`, `r = exp(−w)`, `S = r + r² + r³ + r⁴ + r⁵`. The first five ticks cover 93 mm at 18.6 mm per tick. From 51 the last tick returns to q. The delayed foot just before lowering is

```text
x(q) = q + (1 − r)/w × ((51 − q) − 18.6 S)
```

Early in the move the foot trails left. At release, for the rim, the last bracket is `3 − 18.6 S`. For a very fast follower, `r` and `S` tend to zero. The error is small and **positive**. It takes the ideal foot outside an inclusive edge. With a smaller numerical displacement than the desk's 0.000000001 mm boundary allowance, actual code can still accept the drop.

As half-life grows, `S` increases strictly. At its unique crossing of `3 / 18.6`, the rim foot reaches 48 mm. The outside foot remains above 48 by `0.25 × (1 − (1 − r)/w)`. After this point both brackets are nonpositive and decreasing. The positive factor `(1 − r)/w` increases because it equals the average of `r^s` over `0 ≤ s ≤ 1`. Both feet therefore move left. Once the second reaches 48 it lands too. When it later leaves by the left edge, the first has already left. The separation of the two feet stays between zero and 0.25 mm.

[check.py](check.py) bisects those two crossings. With an ideal edge the two decisions are both correct at half-lives from **5.8522 to just under 6.1099 ms**, approximately. Even in this narrow band, the grip still slips during the move. And replaying the same gestures one and a half times as fast moves that interval to roughly 3.9015–4.0733 ms. Changing gesture speed differs from subdividing the same input more finely. Neither interval is a recommendation.

## Reproduce

From the repository root, use Python 3.10+ and a modern Node.js. No dependencies or network are needed.

```sh
python -X utf8 -B -S studies/spool/lag/check.py
node studies/spool/lag/run.mjs
python -X utf8 -B -S studies/spool/lag/precision.py
```

- [check.py](check.py) rebuilds the paths in 240 Hz integer steps. It integrates the signed error in millimetres and applies analytic camera scales. It checks all 1,440 rows, the decision sets, both time scales and the [drawing](figure.py).
- [run.mjs](run.mjs) uses the production [placement solver](../../../web/spool/desk/carry.mjs), the [test cameras](../pin/bench.mjs) and an independent ray intersection. It compares every step with composite Simpson integration of the original exponential kernel against the two endpoint weights, with 1,024 subintervals. It checks 750 corner comparisons, 53,370 sample times across replays, both sides of each branch and all 5,760 final grabs of the supplied material point. This last check constructs a known surface hit. It cannot test [occlusion](../pin/).
- [precision.py](precision.py) compares 7,504 Node evaluations with a 100-digit decimal calculation, including short intervals, stationary ends and extreme scales. The largest absolute error divided by the largest magnitude of the three input positions was below 5 × 10⁻¹⁶ in our run. This says little about relative accuracy near a zero crossing.
- To deliberately regenerate the tracked files, give `run.mjs` the `--record` option, then `check.py` the `--figure` option.

## Reading [drops.tsv](drops.tsv)

One row covers four deliveries. `all` includes every turn. `regular` keeps only the grid and terminal event. `old` and `new` hold the first and last position respectively across an interval. `ms` is half-life. `want`, `at` and `difference` are the direct and delayed proposals in mm and their absolute separation. `direct` and `follow` give the number of commits. `changed` marks any difference. `end`, `easedEnd` and `endGap` give both final X positions and their separation including resets. Catch up and Thread share Direct's outcome. All seated Z values are zero to tolerance.

`priorPx` and `peakPx` are absolute delayed grip gaps on the preceding sample and at the maximum. `lastPx` is signed at the terminal sample. Catch up shares these errors and then corrects at full lift by `catchMm` before lowering. A cancellation has no catch-up step. `threadPx` and `threadMaxPx` are signed terminal and absolute peak displacements of the decoration. `directMaxPx` is the maximum grip gap shared by Direct and Thread. `limits` sums samples that touched a table stop across the deliveries. `passes` lists one bit for each version in order, Direct, Follow, Catch up and Thread. `1001` means that only Direct and Thread kept every contract.
