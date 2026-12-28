# Caught after reaching cover

[Close the shutter one tick early](https://dlcksghl159.github.io/realism-lab/sight.html#timing) · [Stay for the full 36 ticks](https://dlcksghl159.github.io/realism-lab/sight.html?length=36&period=12&phase=2&tick=72#timing) · [Use the meter](../../skills/realism-lab/references/detection.md#make-the-last-tick-count)

The shutter opens on tick 37 and closes on tick 72. A full view needs 36 ticks. The guard's last scheduled observation before the shutter shuts is tick 62. Hold keeps counting until the next check. It raises the alarm on tick 73, after the target disappears.

There are two different mistakes here. A guard can report an alert that should never exist. It can also report a genuine sighting too late. Measure **what was visible at the instant of detection** as well as whether the encounter should trigger at all.

## Fix the clock before tuning the delay

The [advance plan and design references](https://github.com/dlcksghl159/realism-lab/blob/106d518/studies/watch/notice-plan.md) set the evidence rule. The [clip builder](shutter.py) uses three meshes and eight views per mesh. At each of ten exposure lengths, six shutters produce a full view, two pulses, a slide, a low wall, a sweeping edge and repeated rails. Every 120 Hz step records a dense area measurement and the nine [Spread points](sight.md#when-the-guard-turns).

The dense reference fills from zero in 300 ms of uninterrupted full view and cools from full in 600 ms of complete cover. This is a chosen game rule. It assigns no special weight to a face or a light.

We replayed each of 1,440 clips at every phase of periods 1, 3, 6, 12 and 24 ticks. This gives 66,240 trials per policy, with 19,964 desired detections. Long periods contribute more phases. The timing-only Clock control applies the same sampling delays to dense area. Every other policy gets nine point checks per period plus any explicit confirmations.

| Policy | Alert at zero area | Extra | Lost | Early | Exact | Late | Mean absolute ticks | 95th percentile |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Clock control | 6,684 | 3,442 | 608 | 378 | 1,830 | 17,148 | 8.36 | 22 |
| Hold | 7,053 | 5,524 | 856 | 3,090 | 1,644 | 14,374 | 8.17 | 23 |
| Confirm | 0 | 1,677 | 3,782 | 2,983 | 1,640 | 11,559 | 8.99 | 31 |
| Stagger | 1,823 | 1,217 | 3,272 | 1,840 | 593 | 14,259 | 11.03 | 34 |
| Stagger and confirm | 0 | 866 | 4,586 | 1,789 | 591 | 12,998 | 12.35 | 43 |

An extra alert belongs to a clip with no reference event. A loss lacks an intended event. Early, exact, late and timing error include only trials in which both triggered. Zero-area alerts can overlap with extra or late alerts. These are first detections per encounter.

- **Hold** refreshes all nine points together. **Stagger** refreshes three at a time, unless the period is one tick. Both spend 18,662,400 checks. Stagger lowered the number of clip-period combinations where phase changed the existence of an alert from 749 to 233 out of 7,200. It also produced more losses.
- **Confirm** refreshes any stale points on the proposed first alert. It recomputes that tick once from the preceding charge. This added 231,561 checks to Hold, 1.24% more. Stagger and confirm added 163,932. Both can use all nine checks on one tick, including where ordinary staggering uses only three.
- A current check cannot recover exposure missed at the start. Even when every tick is measured, nine probes produced 37 extra detections across the 1,440 clips through spatial error alone.

| Sample period | Trials | Hold alerts at zero | Confirm losses | Confirm extra alerts |
| --- | ---: | ---: | ---: | ---: |
| 1 tick | 1,440 | 0 | 0 | 37 |
| 3 ticks | 4,320 | 207 | 75 | 95 |
| 6 ticks | 8,640 | 654 | 290 | 186 |
| 12 ticks | 17,280 | 2,110 | 802 | 390 |
| 24 ticks | 34,560 | 4,082 | 2,615 | 969 |

[Counts by period, geometry and clip](notice.json) · [Clip inputs](shutter.json.gz) · [Policy outputs](notice-runs.json.gz)

## React to a world change

A level-operated shutter can signal a change without sending information about a target. The [follow-up plan](https://github.com/dlcksghl159/realism-lab/blob/3261508/studies/watch/edge-plan.md) uses the same clips. We force a complete refresh on that signal, keep the scheduled clock and confirm any stale points before the first alert. This is a diagnostic replay motivated by the preceding failures.

The full and split clips repeat the same clock across all 24 views. Count them once. Of 920 distinct timing trials, 460 should trigger. A synchronous signal marks every visibility change in this deliberately binary subset. Its perfect match is an integration check, not evidence of general recognition.

| Signal delay | Lost | Extra | Exact detections | Mean absolute ticks on shared hits | Checks |
| --- | ---: | ---: | ---: | ---: | ---: |
| No signal | 125 | 28 | 49 | 10.59 | 264,600 |
| Same tick | 0 | 0 | 460 | 0.00 | 285,030 |
| 1 tick | 41 | 0 | 50 | 3.71 | 285,651 |
| 3 ticks | 84 | 0 | 50 | 5.47 | 285,759 |
| 12 ticks | 104 | 3 | 50 | 9.41 | 286,227 |

On the 44,160 partial-view trials, synchronous refresh corrected 448 classifications and made 629 worse. Losses fell from 782 to 335 but extra alerts rose from 1,005 to 1,633. The low wall alone accounted for 246 regressions. A more timely measurement of a biased silhouette is still biased.

Across the complete repeated grid, immediate refresh cost 20,088,207 queries against 18,893,961 for confirmation alone. None of the four signal delays caused an alert on a fully concealed tick. Each peaked at nine checks for one observer. Many guards sharing a doorway could produce a spike. We measured query counts, not elapsed time.

[All delays and paired changes](refresh.json) · [Additional responses](refresh-runs.json.gz)

## Use the result

Use the last known location for **search** and a current check for an action that explicitly requires sight. On a game-controlled door, process its collision change before asking observers to look. Do not send a secret player's crossing as the refresh event. For partial cover, display the sampled evidence beside the actual exposure and cost. Test a short peek shifted through the whole sampling period. Measure the owner's first warning, the first irreversible consequence and the player's opportunity to retreat separately.

The [interactive timeline](https://dlcksghl159.github.io/realism-lab/sight.html#timing) runs the installed meter on the first 144 steps of a single full opening. It allows additional lengths between the measured ones. Green shading marks exposure. Small baseline ticks mark observation calls. The replay plays at 30% speed.

## Reproduce

Python 3.10+ can score the archived data without third-party packages. The Node runs repeat all 264,960 original meter trials and the same number of follow-ups. For a complete rebuild of the clip inputs use the [mesh environment](sight.md#reproduce) and run `python studies/watch/shutter.py`.

```sh
python -S studies/watch/notice_score.py
python -S studies/watch/refresh.py
node studies/watch/notice.mjs
node studies/watch/notice.mjs --edges
```

Input rows hold model, yaw, pitch, exposure length, clip, unobstructed count and a stream beginning at tick 37. Each step contains the exposed pixel count and a nine-bit clear mask. Outside that stream both are zero. Each result holds first detection (−1 if none), total queries, extras above the periodic schedule, peak queries in a step and refresh count above schedule. Policy order follows the tables with the Clock control excluded. Refresh order is 0, 1, 3 and 12 ticks.
