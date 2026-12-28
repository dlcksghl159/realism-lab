# Which came first, the blade or the guard?

[Raise a guard at 110 ms](https://dlcksghl159.github.io/realism-lab/arc/#parry). [The blade touches at 92.917 ms](https://dlcksghl159.github.io/realism-lab/arc/?case=8320). The 24 Hz test samples at 92.9167 ms, just too soon, then sees a hit at 134.583 ms. This move can deal damage or lose to a parry depending on which time the game uses.

There are two decisions here. **When did a shape enter? What was the game allowed to do at that time?** The [rule plan](window-plan.md) fixes an ordering rule, the [second test](tie-plan.md) changes how we handle a guard with unchanged geometry, and the [ports](ledger.md) repeat the integer cases in three more languages.

## Give one strike an identity

Treat each damaging beat as one activation. An eligible target can take damage once. When the blade reaches another actor, the earlier hit still counts. A wall or a successful parry ends the strike. If timestamps are exactly equal, a wall beats a parry and a parry beats a body. Ties within one category go to the lowest actor ID, then part ID. An actor already hit by this activation cannot later parry it. A closing or cancellation time itself is safe.

This is one possible cleaving attack. For a trade, a piercing projectile, or a weapon that stops at the first body, change the contract before comparing results. A different rule deliberately produces a different oracle.

## The order of the list

The Python reference advances **one unit at a time** on a 1,200 Hz clock. It tests occupied shapes and vulnerability at that instant. The JavaScript readers see only the first legal contact of each shape within a simulation slice. We tested 6,144 attacks on eight schedules. Every schedule was repeated with the input array reversed. These are synthetic overlaps with many deliberately difficult ties.

| Treatment | Wrong event trace | Wrong damage counts | Different terminal | Changed on reversal | Changed across schedules |
| --- | ---: | ---: | ---: | ---: | ---: |
| Process in callback order | 27,111 | 12,351 | 6,295 | 36,854 | 3,964 |
| Prefer a wall or parry across a whole step | 10,385 | 10,216 | 3,389 | 0 | 2,608 |
| Process only new entries | 31,264 | 28,608 | 4,224 | 0 | 0 |
| Suppress repeats per part | 14,216 | 13,928 | 5,968 | 0 | 0 |
| Clip first, then time, then exact ties | 0 | 0 | 0 | 0 | 0 |

The first three columns count the 49,152 forward traces. Damage compares counts **per actor**. Terminal compares whether a wall or parry stopped the strike, the kind and which actor did it. Reversal compares 49,152 pairs. The last column counts attacks out of 6,144. All 49,152 reversed traces from the final reader also matched. A stable replay can still damage the wrong actor. Both of the last two failed approaches were independent of list order.

For example, in fixture 0, one step covers the whole attack. Actors 5, 3 and 4 take damage at units 3, 113 and 151. A parry on actor 4 at 199 comes too late. Giving parry priority over the entire step erases all three hits. Sending each piece of actor 5 its own damage event lets it be struck at both 3 and 112. Even with a 60 Hz period and an offset of seven units, callback order changed 4,697 of 6,144 traces on reversal.

## Move the guard across the boundary

The [arc panel](arc.md) supplied 3,014 hits at least 1 ms from both ends of the motion. Change defence from body to guard just before, just after or exactly at analytic contact. Here the actor keeps the same shape. The response changes and guard stays up. The frame tests start at offset zero. The continuous test clips each candidate separately at the boundary.

| Guard starts | Expected | 24 Hz wrong | 60 Hz wrong | 144 Hz wrong | Split query wrong | Split undecided |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 0.1 ms before | Parry | 1,414 | 695 | 232 | 0 | 0 |
| 0.1 ms after | Damage | 3,008 | 3,006 | 2,973 | 0 | 0 |
| Same instant | Parry | 1,414 | 695 | 232 | 0 | 3,014 |

A lost contact is also wrong. At 144 Hz with a late guard there were 232 lost contacts, 2,741 incorrect parries and 41 correct body hits. The small offset is a stress input. It is not a reaction-time recommendation.

The continuous result at equality deserves its own row. Every case stayed **undecided** when retried with a smaller tolerance and a higher sample budget. In 1,190 cases the reported contact interval touched the exclusive end. In 1,824 cases the solver could not exclude a sliver of earlier time. A smaller number in a tolerance field cannot supply a game rule.

## A guard that leaves the shape alone

With a fixed silhouette we can ask for contact once over the uninterrupted motion. Let its first-entry bracket be `[a, b]` and let `g` be the start of guard.

1. If `b < g` the body is hit. If `a >= g` the guard wins.
2. Otherwise the entry could be on either side. Refine if the bracket exceeds a chosen numerical tolerance.
3. When a bracket still straddles guard inside that tolerance, a game can grant the parry and **mark it as a tie**. It can also decline to decide. A missing witness never counts as a confirmed hit.

We compared 17 guard times for each selected target. The 51,238 probes include differences as small as a tenth of a nanosecond. The extremely close cases stress numerical decisions in a known model. They say nothing about the accuracy of animation playback, controller polling or a human's sense of fairness.

| Policy | Wrong against exact geometry | Undecided | Marked ties | Refined queries | Mean pose samples |
| --- | ---: | ---: | ---: | ---: | ---: |
| Require evidence on one side | 0 | 28,404 | 0 | 0 | 19.78 |
| Use the upper witness as the hit time | 12,714 | 0 | 0 | 0 | 19.78 |
| Grant ties up to 1 µs | 11,262 | 0 | 25,499 | 19,723 | 28.36 |
| Grant ties up to 1 ns | 2,132 | 0 | 7,268 | 28,404 | 37.43 |

Both tie policies awarded all 3,014 exact ties to the guard. Every decision at distances of 0.01 ms or more matched the reference. **All** mismatches for the two tie policies were marked grants within their explicit bounds. At one nanosecond, the mismatches came entirely from guards starting 0.1 ns late. Every saved bracket included the independent entry time to the Python reader's 1 ps cross-language tolerance. Work counts include the default query and a second one only when the reader requests it.

Keep the distinction between numerical doubt and a designed grace interval. Granting a defender a full tick after contact may be appropriate. Record and playtest that choice independently. A bracket that straddles guard is a different question. When a shield changes the geometry, the response-only shortcut no longer applies.

## Reproduce

[Rules](window-plan.md) · [Window scores](windows.json) · [Tie plan](tie-plan.md) · [Tie scores](ties.json) · [Portable code and integration](../../skills/realism-lab/references/strike.md)

```sh
python -S studies/impact/windows.py
node studies/impact/windows.mjs
python -S studies/impact/window_score.py
node studies/impact/ties.mjs
python -S studies/impact/tie_score.py
node tests/strike.mjs
```

The first Python job regenerates [cases](window-cases.json.gz) and [tick traces](window-truth.json.gz) for comparison. The first Node job verifies the [ordered logs](window-runs.json.gz) and [boundary rows](parry-runs.json.gz). A trace is a list of `[tick, kind, actor, part]`. Kinds in order are wall, parry and body. Logs use fixture, schedule, treatment and order as their outer indices. Boundary rows store geometry ID, analytic nanoseconds, guard shift in ms, the three frame answers, then initial and optional refined traces. Each trace stores decision, pose count and witness nanoseconds.

The second Node job verifies [continuous traces](tie-runs.json.gz). Each geometry stores the initial query and both possible refinements once. Per-opening flags identify which refinements would actually run. The second scorer regenerates analytic times directly in floating-point milliseconds. Use `--write` on study jobs only in a disposable checkout. Change the rule and the expected results together before extending the test.
