# The cleanest footprint had the fastest jump

One reversal in our miniature walker has **zero** planted drift, zero gap to the floor and a 22.39 mm jump of a swinging ankle in one tick. That is almost half the length of the entire machine. Pause the film during stance and you could miss the problem completely.

[Use the rig logic in your game](../../skills/realism-lab/references/stride.md) · [Check the controller](slide.md) · [Run the experiments](README.md#replay-the-walk)

## Where will a foot be needed?

Picture a turn in place. The body centre hardly moves while the outside ankle travels in a circle. Fix that ankle to the floor and the knee eventually runs out of length. Placing the foot ahead buys time, unless a reversal makes that prediction stale.

We used the [actual six legs](rig.json) of this beetle with level hips, alternating banks of three and a 100 ms swing. Each of 768 routes combines a course, intensity, physics rate, input offset and leading bank. These are repeated conditions on eight synthetic courses. A clean run means **no planted sample needed a reach clamp**. All five versions freeze their stance target and measure the ankle **after** the reach solve. Each has 1,742,400 such samples after warm-up.

| Swing destination | Clean runs / 768 | Clamped samples | Worst drift, mm | Peak swing, cm/s |
| --- | ---: | ---: | ---: | ---: |
| Neutral foot follows the body | 320 | 80,773 | 15.27 | 98.20 |
| Extend the last displacement to mid-stance | 378 | 214,536 | 19.32 | 134.81 |
| Extend the turn to mid-stance | 420 | 76,715 | 17.84 | 134.69 |
| Extend the turn only to touchdown | 280 | 124,193 | 19.52 | 108.63 |
| Refresh the mid-stance turn each tick | 625 | 7,509 | 15.17 | 537.29 |

Extending a turn here means rotating and translating the neutral marker with constant yaw rate and body-space velocity. Refreshing the guess reduced the clamped count on 316 matched routes and increased it on none compared with a turn fixed at liftoff. It increased peak swing speed on 162. The opening example is `reverse`, intensity 3, 240 Hz, 25 ms offset, leading bank 0. Multiplying a per-tick change by 240 yields a dramatic speed. Dividing back shows a visible-sized jump even at a high rate.

[Plan and references](tripod-plan.md) · [All route splits](tripod.json) · [3,840 rows](tripod-runs.json.gz) · [Replay](tripod.mjs) · [Scoring](tripod_score.py)

## Use a duration for history

At the end of a swing the curve gives the new destination almost full weight. A sharp turn in the last tick then moves the endpoint itself. We held the prediction time fixed within the stride and varied how long we observed the root to estimate its motion. A window of 1/30 s uses two ticks at 60 Hz and eight at 240 Hz. The first comparison above uses half a second of warm-up. This comparison uses 0.6 s to keep complete cycles.

| Swings/s | History | Clean / 768 | Peak swing, cm/s | Peak knee, cm/s | Max turn in a tick |
| ---: | --- | ---: | ---: | ---: | ---: |
| 10 | One tick | 625 | 537.29 | 357.61 | 97.8° |
| 10 | 1/30 s | 610 | 103.86 | 131.74 | 99.6° |
| 15 | One tick | 731 | 349.86 | 248.84 | 52.4° |
| 15 | 1/30 s | 720 | 106.83 | 125.26 | 53.0° |
| 15 | 2/30 s | 698 | 108.17 | 125.26 | 53.6° |
| 15 | 3/30 s | 693 | 109.47 | 132.47 | 54.0° |

Knee speed is relative to the body. Turn is the horizontal bearing change of the hip-to-ankle segment in the body frame. The shorter swing and 1/30 s history met our inspection limits of 150 cm/s and 60° per tick. That means 7.5 full cycles per second per leg, compared with five at the slower cadence. There were still 486 ticks outside the triangle of the three supporting ankles. This test uses the projected origin, with no mass distribution or dynamics.

[Plan](stride-plan.md) · [All eight conditions](stride.json) · [6,144 rows](stride-runs.json.gz) · [Replay](stride.mjs) · [Scoring](stride_score.py)

## A better-looking stop can lose the game

Limit the change in horizontal velocity as one vector. At 18 cm/s, a ramp of 1/15 s from rest means 270 cm/s². This was the shortest ramp to leave all 768 runs clear of stance clamps and triangle misses under our other motion limits. On a full reversal the first backwards motion came **70.8 to 83.3 ms** after the switch. The same ramp cost **4.50 to 5.625 mm** of coasting after release. These are simulation distances and times.

In a stealth game the player may release a control just short of a light beam. We sampled eight available stopping distances, four physics rates and four input phases. Each cell below counts boundary crossings out of 128 tests. Zero brake duration takes effect on the next tick that receives the release.

| Speed | 270 cm/s² | 540 cm/s² | Stop on receipt |
| ---: | ---: | ---: | ---: |
| 6 cm/s | 0 | 0 | 0 |
| 12 cm/s | 31 | 11 | 1 |
| 18 cm/s | 82 | 34 | 5 |

Even an immediate stop left as much as 1.5 mm of travel at 12 cm/s before the receiving tick. We kept the ramp on direction changes and chose immediate release. A generous detection boundary or a slower approach can matter more than another animation adjustment.

[Ramp plan](brake-plan.md) · [Handling](brake.json) · [5,376 rows](brake-runs.json.gz) · [Replay](brake.mjs) · [Scoring](brake_score.py)

## Check the visible extremities

We marched into a wall head-on, slid along it and reversed out of a zigzag. With a 38 mm controller radius the visible front feet crossed the wall by more than 0.1 mm in 84 of 1,296 trials. All were at 18 cm/s. The worst depth was 1.44 mm. Shifting the same motion back to represent 41 mm removed those crossings but left a settled head-on gap of 7.91 mm instead of 4.91 mm. This shift is valid for a single flat wall.

At 6 and 12 cm/s, holding the turn rate to 5 rad/s left no such wall intrusion or stance clamps. We took that setting and a 38 mm disk into a [room with corners](slide.md). The wall result did **not** survive.

[Wall plan](wall-plan.md) · [Results](wall.json) · [Records](wall-runs.json.gz) · [Replay](wall.mjs) · [Scoring](wall_score.py)
