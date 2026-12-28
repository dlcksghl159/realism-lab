# Will anyone hear it around a corner?

The [four routes](hunt.md) produced 8,398 reports without a single turn around cover. We now have a delayed chime. Drop it, slip away, then watch the birds search the gap. It can put down a sound where a footstep cannot reach.

## Sample places where the beetle fits

Sample the whole bench at 2 mm intervals. Of 164,021 points, 79,972 have room for the player disk. Test each against two ears. Each row below accounts for the same 159,944 source-listener pairs. **Cut short** means the straight segment would fit the budget but the shortest allowed route is longer. **Outside** is already too far in a straight line.

| Rule | Direct | Via a bend | Cut short | Outside |
| --- | ---: | ---: | ---: | ---: |
| Footstep by surface | 22,998 | 0 | 0 | 136,946 |
| 22 cm everywhere | 38,490 | 2 | 101 | 121,351 |
| Bell at 36 cm | 82,974 | 20,602 | 1,009 | 55,359 |

A common 22 cm budget is almost enough to reach the far side. Both bent arrivals would go to the west watcher. On the actual surface those sources have only 10 cm of reach. This is why the level, actor footprint and action rules belong in the same test as the propagation algorithm.

| Bell | Source (cm) | Reported gap (cm) | Route (cm) | Bearing change |
| --- | --- | --- | ---: | ---: |
| West | (−24.4, −19.6) | (−13, −10.8) | 30.76 | 37.84° |
| East | (19.6, 16.8) | (12.5, 8) | 26.81 | 25.89° |

These are the largest changes in arrival angle on this grid. A listener receives the direction of the first bend, as specified by the [authored hearing rule](../../skills/realism-lab/references/hearing.md). Neither a physical acoustics prediction nor a measure of hearing accuracy follows from these angles.

## Leave a chime

In the [game clock](../../web/moon/night.js), a bell rings 180, 252 and 324 ticks after placement. It takes 720 ticks to recharge. The watcher remembers the latest accepted observation. Direct sight beats a simultaneous chime. The chime beats a simultaneous footfall within earshot. A ring during a sleeping watch can be heard by the player without drawing the guard.

[Integration tests](../../tests/night.mjs) put the beetle at each of the two example points, place a chime, then walk quietly to the left or right. The routes diverge by over 4 cm. No shell sample comes into sight of the tested watcher. In each pair the three reported gaps, memory, alert level and facing agree across all 490 ticks. The checks also exercise simultaneous reports, a sleeping watch, reuse and a restart. With the bell unused, the original 1,728 route outcomes replay unchanged.

A point can pass the footprint test without being reachable from spawn. The grid omits cooldown, patrol phase, time, other sounds, cover height and player choices. Do not turn this table into probabilities of winning or locating a sound. Test the actual bell with a player before claiming that its warning is clear.

[Plan](bell-plan.md) · [Grid](bell.mjs) · [Raw observations](bell-runs.json.gz) · [Counts](bell.json)

Run `python -S studies/moon/bell_score.py` to reconstruct the grid and rescore the stored routes. After `npm ci` run `node studies/moon/bell.mjs`, `node tests/night.mjs` and `node studies/moon/patrol.mjs` to check the paths and replay both games with and without the optional action.
