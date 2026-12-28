# Why a chasing guard never takes a step

A target crosses the far side of a glass case. The guard can see it the whole time. Each new position cancels the path to the previous one. We issued **438,048** path requests with this rule. The guard accepted **zero**. The target finally stopping had concealed the problem in our [first chase](moving.md).

![Four floor plans and separation over time for one recorded chase. Only joining ahead reaches within 35 cm in this 24 Hz example. The totals below include the full grid.](follow.svg)

## A change of target and a change of position

Clear steering when an encounter ends. While following the same target along a valid corridor, keep walking while the next result is pending. When it arrives, start from a legal connection to the **current** pose. Returning to the start of the old request can make a guard retrace every step.

The [advance plan](https://github.com/dlcksghl159/realism-lab/blob/946b2a5/studies/watch/follow-plan.md) compares four policies. Godot 4.8 computes a real path on a flat navigation mesh. We delay delivery in our own queue. The first two policies cancel the old route on submission. The other two permit one pending request per engagement and keep the active route. They ask again after 10 cm of goal motion or a change after arrival. The final policy joins the furthest waypoint visible to a **walkability** check against the expanded obstacle. The shortcut assumes continuous level ground.

| Policy | Reached within 35 cm | Median first reach on hits | Median late distance | Requests |
| --- | ---: | ---: | ---: | ---: |
| Cancel on every changed point | 0 / 576 | — | 6.121 m | 438,048 |
| Cancel after 30 cm | 288 / 576 | 3.775 s | 1.271 m | 52,256 |
| Keep walking, restart path at its old origin | 152 / 576 | 4.600 s | 5.712 m | 60,886 |
| Keep walking, join a clear leg ahead | 576 / 576 | 3.458 s | 0.257 m | 63,714 |

Each late distance averages the separation between the end-of-step pose and that step's target over seconds 6 through 10. It includes misses. Arrival only asks whether the guard ever came close enough. In a companion game use the intended follow distance and time in that band.

### Where it matters

| Target speed | Return delay | Cancel after 30 cm | Restart | Join ahead | Median late distance with join |
| --- | --- | ---: | ---: | ---: | ---: |
| 0.9 m/s | 1 tick | 96 | 88 | 96 | 0.021 m |
| 0.9 m/s | 125 ms | 96 | 0 | 96 | 0.178 m |
| 0.9 m/s | 250 ms | 0 | 0 | 96 | 0.352 m |
| 1.8 m/s | 1 tick | 96 | 64 | 96 | 0.094 m |
| 1.8 m/s | 125 ms | 0 | 0 | 96 | 0.382 m |
| 1.8 m/s | 250 ms | 0 | 0 | 96 | 0.728 m |

Each entry counts approaches out of 96. Millisecond delays round **up** to a physics tick. With one-tick delivery the simpler 30 cm rule reached every target. It required fewer total queries than joining. At 1.8 m/s the moving point travels 45 cm during a 250 ms delay, enough to invalidate a 30 cm request before it returns. Even when a request succeeds, stopping to wait too often can consume the time needed to catch up.

- Compared with the 30 cm rule, joining reduced late distance in 446 matched trials, tied in 66 and increased it in 64. Its largest disadvantage was 22.49 mm. Against restarting from the origin it improved 520 and worsened 26, by at most 17.91 mm. It beat strict cancellation in every pair.
- Returning to the old origin spent a median 4.5 s moving away from the current target, versus 0.083 s for the join. Some detours around a case require moving away. Beyond the case, the median was zero for restarting and 0.067 s for joining. Many restart trials never got that far. This measure cannot replace reach and separation.
- No policy recorded a slide collision, a wrong-engagement activation, an invalid or blocked returned path or motion during the required pause. Joining applied 63,112 results and rejected 200 cancelled results. Another 402 were still outstanding at the ten-second boundary.

## What to take into a game

[The installed queue](../../skills/realism-lab/scripts/route_queue.gd) owns a pending ID and the active corridor. [The fixture](follow.gd) supplies a cheap, level-specific segment test. On terrain with cliffs, doors, links, stairs or costs, use a proper corridor update or validate floor support, swept clearance and allowed areas before skipping any points. See [Recast's corridor approach](https://recastnav.com/classdtPathCorridor.html) and the [path guide](../../skills/realism-lab/references/path.md).

This benchmark has a single transparent case, instant turns, a kinematic guard, two lateral speeds and a target that never collides. It counts queries, not wall-clock cost. Mirrored and repeated-rate trials stress a fixed course. They are not independent maps or player tests.

## Reproduce

[Scores by speed, delay and switch](follow.json) · [Per-trial data and input digests](follow.json.gz) · [24 Hz body traces](follow-24.jsonl.gz)

The first two commands need Python 3.10 or newer. They check source digests, rescore all 384 archived 24 Hz runs, aggregate 2,304 paths and regenerate the figure in memory. The last two need the Godot 4.8 console executable on PATH or its file path. They rebuild all six rates under `.local/watch/follow` and compare the full captures. A second local run reproduced all six uncompressed digests.

```sh
python -S studies/watch/follow.py
python -S studies/watch/figure.py
python -S studies/watch/acquire_follow.py godot
python -S studies/watch/follow.py --full
```

Each trial stores its physics rate, start X, direction, target speed, delay ticks, engagement switch, policy and measurements. Positions and speeds use mm and mm/s. Raw trace fields are `id, tick, target X, engagement, issued, accepted, dropped, wrong engagement, invalid, blocked, contact, body X, body Z`. The [scorer](follow.py) verifies the target waveform and maximum motion before comparing outcomes.
