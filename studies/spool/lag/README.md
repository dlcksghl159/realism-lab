# Two drops a quarter millimetre apart

A hand carries a spool a little too far, turns back and lets go. One drop is exactly on the rim. The other is **0.25 mm outside**. Ease the whole piece with a 5 ms half-life and both miss. Make that 10 ms and both land.

![On a magnified ruler the two releases should straddle the acceptance edge. The five millisecond follower puts both outside the stand and the ten millisecond follower puts both inside.](rim.svg)

**Decide which point belongs to the hand.** In a direct manipulation game, keep the grip and the landing rule attached to the same input. Try the delay on something free to move, such as a length of thread. For a crane or a heavy tool the delay may be the control the game wants. Show which part has to reach the mark.

[Try the original desk](https://dlcksghl159.github.io/realism-lab/spool/#en/3d/grip/turn) · [Replay plan before calculation](https://github.com/dlcksghl159/realism-lab/blob/74374438a0d432f59cdb5ee5cba2c38c3c75125f/studies/spool/lag/before.md) · [Solver](../../../skills/realism-lab/scripts/follow.mjs) · [Results](drops.tsv)

## What can the last frame tell us?

We used the [desk's grip solver](../../../web/spool/desk/carry.mjs) from overhead and across the table. The mark on the cap should stay under the pointer. The spool stays 12 mm up until release. We test the foot where the object would sit after lowering. A foot between 36 and 48 mm along this line lands on the stand, including both edges. Any other drop returns to −42 mm.

At the planned **40 ms** half-life, the hand moves from −42 to 51 mm in five ticks and comes back to 48 on the sixth. The delayed proposal reaches only **13.74 mm**. Each tick takes 1/60 second.

| Version | Last held picture from overhead | Drop on the rim |
| --- | --- | --- |
| Direct | The ink stays under the hand. | Lands at 48 mm. |
| Follow | The ink trails by 205.54 px. | Misses. Returns to −42 mm. |
| Catch up | Same picture as Follow. | Needs a 34.26 mm correction at full lift to lower onto 48 mm. |
| Thread | The ink stays under the hand. A free point trails by 5 px. | Lands at 48 mm. |

Across the table that gap is 193.73 px. The corresponding correction while lifted is 31.79 mm. Perspective changes the size of a move at height. The lowered proposals agree in both views.

The Thread control displaces a virtual point by a quarter of the lag, capped at five pixels. The desk itself has no lag switch. These are measurements of a replay. They say nothing about which motion players would enjoy or whether a tiny gap would be visible.

## Give the hand time to settle

Here are all six paths with the linear target, all turns preserved and a 40 ms half-life. The pixel column shows the delayed grip relative to the pointer in the **last held sample**, at the terminal event but before lowering or resetting. A minus sign means left.

| Path | Requested mm | Delayed proposal mm | Gap from overhead | Follow |
| --- | ---: | ---: | ---: | --- |
| Stop at center for 150 ms | 42 | 40.25 | −10.47 px | Lands off center |
| Pause, pull away, cancel | 24 | 25.08 | +6.47 px | Cancels |
| Approach slowly | 42 | 39.02 | −17.90 px | Lands off center |
| Correct near the edge | 40 | 37.81 | −13.16 px | Lands off center |
| Turn and release on the rim | 48 | 13.74 | −205.54 px | Misses |
| Turn and release just outside | 48.25 | 13.78 | −206.84 px | Misses |

On the pause, 150 ms is 3.75 half-lives. Enough to land, yet the grip still trails by 1.75 mm on the table. At 80 ms the same pause leaves the foot at 31.12 mm. At 5 ms the endpoint agrees within 0.000001 mm, though the earlier peak reached 18.18 px overhead. Review the whole hold.

Across all **1,440** combinations of path, view, delivery of samples, update rate, target model and half-life, Direct and Thread kept the mark and the placement. Catch up preserved the outcome and final point. Both versions with a delayed grip broke the hold tolerance at some time on every run. All 240 pause and retreat pairs agreed through tick 20. Every cancellation restored the original pose, all final points supported another simulated grab and no table stop intervened.

## Vary the clock and the information separately

We kept the trajectory's corners and subdivided at 30, 60, 120 and 240 Hz. For the linear goal the solution at each original corner agreed to within a millionth of a pixel and a millionth of a millimetre. **All five tested half-lives changed at least one decision on the six paths** in each view at every rate. Here are both reversals.

| Half-life | Foot at rim release | Foot at outside release | Changed decisions on all six paths |
| ---: | ---: | ---: | --- |
| 5 ms | 48.371 | 48.523 | Rim |
| 10 ms | 44.723 | 44.825 | Outside |
| 20 ms | 33.213 | 33.273 | Rim |
| 40 ms | 13.743 | 13.776 | Rim |
| 80 ms | −6.536 | −6.518 | Rim, pause, slow, correction |

**Remove just the turn.** A 30 Hz sampler sees ticks 0, 2, 4 and 6. It can connect tick 4 at 32.4 mm to tick 6 at 48 mm without ever reaching 51. At 5 ms, the follower now ends at 44.578 mm and the rim drop lands. The outside release lands too at 44.775 mm. At 40 ms the rim drop still misses, this time at 11.390 mm. No integrator can recover the excursion from those endpoints alone.

**Keep the turn and change the target model.** During an interval the hand might stay at the first point, slide along the line, or already be at the second point. All three can use an exact exponential. At 40 ms on the rim drop, the foot reaches the following positions in mm.

| Rate with corners supplied | Hold first | Slide | Hold second |
| ---: | ---: | ---: | ---: |
| 30 Hz | 4.471 | 13.743 | 21.515 |
| 60 Hz | 8.559 | 13.743 | 18.453 |
| 120 Hz | 11.211 | 13.743 | 16.157 |
| 240 Hz | 12.492 | 13.743 | 14.965 |

At 20 ms holding the second endpoint makes the outside drop land at 30 and 60 Hz. At 120 and 240 Hz it misses the rim drop instead. Use the actual event times. If a button sets a new destination instantly, give the old destination its time up to the button event.

[Derivation, an exception between 5 and 10 ms and how to rerun](math.md) · [Landing without a lagged grip](../settle/)
