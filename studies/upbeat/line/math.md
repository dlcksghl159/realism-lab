# A clock for poses

[Hsu, da Silva and Popović](https://people.csail.mit.edu/jovan/assets/papers/hsu-2007-gtw.pdf) study timing constraints in motion editing. Here we have a single known turning point. We map normalized playback u to normalized source time F(u). The three anchors are departure, apex and landing.

```js
import { jumpClock, poseClock } from './skills/realism-lab/scripts/retime.mjs'

const clock = jumpClock(60, 'U', 'cubic')
const u = 15 / clock.ticks
const phase = clock.at(u)
const speed = clock.speed(u)
const height = t => 584 * t * (1 - t)
console.log(clock.apex, phase, speed, height(u), height(phase))

// The gesture can lead or lag. The game keeps the original flight.
roof.draw({ u, phase, heightPhase: u, mark: true })

// A separate gesture with two marks, each [playback, source].
const reach = poseClock([[0, 0], [0.2, 0.3], [0.8, 0.65], [1, 1]], 'rational')
console.log(reach.at(0.5), reach.minSpeed, reach.maxSpeed)
```

[Create the roof renderer](../../../web/upbeat/roof/) before using the drawing line. The clock has no browser dependency. Clips that cross a sound or a gameplay event need their own agreement about when it should fire. Decide that before changing the sampling time.

## Which curve?

`jumpClock` takes even lengths of 2 through 1,000,000 ticks. Use `N` for the original pose, `U` for a quicker rise, `D` for a quicker fall. The source divides evenly. The [two playback labels](../ticks.tsv) are 1.19× and 0.84×. Normalize the two proposed durations to the same total n. The new apex for U is `round(n × 84/203)` and D swaps 84 for 119. N keeps n/2. The helper always uses the same endpoints. A very short clip can round back to normal.

With `poseClock`, supply strictly increasing pairs from [0, 0] to [1, 1]. Inside each interval let w be the width in playback time, h the change in source time, d = h/w, t the local playback fraction and f = t(1−t). Add the following increment to the source value at the left anchor.

| Curve | Source increment | Speed at center |
| --- | --- | --- |
| Linear | h t | d |
| Cubic | w t + (h−w) t²(3−2t) | (3d−1)/2 |
| Rational | h (d t² + f) / (d + (2−2d) f) | 2d²/(d+1) |

The last row specializes [Gregory and Delbourgo’s rational quadratic](https://arxiv.org/pdf/1906.04032#page=13) to unit derivatives at both ends. The linked appendix by Durkan and colleagues presents the general construction. The formulas use normalized time on the **full** clip. A speed of one advances one source second per playback second when the two clips have the same duration.

The cubic speed is `1 + 6(d−1)f`. The rational speed is

```text
d² (1 + 2(d−1)f) / (d + 2(1−d)f)² .
```

For d > 0 both terms in the fraction are positive. As f grows from 0 to ¼ the numerator increases and the denominator decreases when d > 1. The inequalities reverse when d < 1. So the extrema occur at an endpoint or the center. Both smooth clocks match speed across joins. Their accelerations may jump. The linear clock can have two speeds there. Use `speed(u, 'left')` and `speed(u, 'right')` to inspect the join. The default is the right-hand segment where available.

## When a cubic runs backward

With d = ⅓ the cubic stops at the midpoint. Below ⅓ it reverses for part of the interval. Ask a 60-tick clip to reach source tick 10 at every interior playback tick in turn. At 30 it stalls. At 31–59 it reverses. The helper rejects all 30 requests including the equality case, with four machine epsilons of margin at that boundary. Repeat with source ticks 20 and 30. All of those pass. The linear and rational clocks keep positive speed throughout all 177 mappings each. In a game, also inspect the fastest pose change. A mathematically legal clock can skip a gesture at display rate.

[Stress table](stress.tsv) · [Speed limits for every regular clip](speed.tsv)

## Count the answers

Use H(u) = 584u(1−u) pixels above the roof. At tick k use u = k/n. The game checks H(u) ≥ y. The displaced drawing shows H(F(u)) ≥ y. No velocity, capsule or swept contact enters this rule. For each threshold count any disagreement once. The main test includes y = 1…146. It encounters 55 exact ties in the game and 55 in the drawing per take and curve.

[measure.mjs](measure.mjs) uses the shipping helper and directly tests every integer height with a 0.000000001 px allowance at equality. [check.py](check.py) independently evaluates the curve with exact fractions and a reflected second leg. If a and b are the two heights, every integer between the lower floor **plus one** and the higher floor disagrees. This counts equality as clearing. The two procedures agree on the directional totals for each case. Absolute pixel errors use a small tolerance for the printed eight decimals.

## Does the ordering change?

The sparse test keeps 4, 12, …, 140 px. The far test excludes marks at or within 2 px of either height. Its denominator depends on the curve. These rows show either edit with the body following its pose.

| Curve | All probes pooled | Sparse marks, equal lengths | Far marks, equal lengths | Far probes retained |
| --- | ---: | ---: | ---: | ---: |
| Linear | 5.775% | 5.690% | 3.432% | 495,104 |
| Cubic | 5.193% | 5.119% | 3.033% | 496,196 |
| Rational | 5.192% | 5.086% | 3.025% | 496,187 |

All three orderings agree with the [main comparison](README.md). The mean absolute error in pixels switches the smooth pair. The cubic averages 7.627 px and the rational 7.630 px, giving each duration equal weight. These differences are small. The numbers establish no threshold of human sensitivity.

## Repeat

From the repository root run either command. Python 3.10+ uses only the standard library and the saved tables. Node runs the JavaScript implementation and compares fresh results. For an intentional change, the `--write` option writes the respective derived files. Run Node first and check the helper digest when changing the clock.

```sh
python -B -S -X utf8 studies/upbeat/line/check.py
node studies/upbeat/line/measure.mjs
```
