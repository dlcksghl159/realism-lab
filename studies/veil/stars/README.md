# Would you know where to stop?

A dash feels too short. The distance counter says it is right. Before changing the camera or adding scenery, try **three densities of landmarks at two speeds**. Ask someone to stop at a remembered position. In a separate run, move them a fixed distance and ask them to mark where they think they went.

Those two jobs gave different clues in a [public VR study by Bansal, McManus and Harris](https://doi.org/10.1371/journal.pone.0333039). We went back to their [Experiment 4 files](https://github.com/ambikabansal/Virtual-Environments/tree/c9a4acd6acf976178a270b2bbef4b616498a1772/Data_Density) with a new question. If the amount of visible detail helps at a walking pace, does it still help when the camera travels ten times as fast?

![Errors for stopping or adjusting a marker at three speeds. For stopping, 100 rather than 10 stars reduces mean error at 1 m/s but increases it at 10 m/s. Comparing 1,000 with 10 never reverses the average in these complete records.](distance.svg)

## The first comparison did not reverse

In this headset experiment the observers stayed in place while the view moved forward. The scene contained white and pale blue stars. Target distances ranged from 10 to 40 metres. We measured how far each response was from the target **as a factor**. Stopping at half the intended distance costs the same as stopping at twice the distance. Smaller is better. [Definition and exclusions](method.md).

For each comparison below we used the **same 14 complete files**, with six matched distances in each. A negative difference means less error with more stars. The authors report a separate analysis of gain. This is our descriptive reanalysis.

| Change and task | 1 m/s | 5 m/s | 10 m/s |
| --- | ---: | ---: | ---: |
| 10 → 1,000 · stop | −0.343 | −0.016 | −0.021 |
| 10 → 1,000 · adjust | −0.063 | −0.040 | −0.080 |
| 10 → 100 · stop | −0.367 | −0.018 | **+0.143** |
| 10 → 100 · adjust | +0.092 | +0.079 | **−0.077** |
| 100 → 1,000 · stop | +0.024 | +0.001 | −0.165 |
| 100 → 1,000 · adjust | −0.155 | −0.120 | −0.003 |

Our [first comparison](before.md) tested 1,000 against 10. The mean stayed negative at both ends in both tasks. In the stopping task it moved toward zero by 0.322 log units. Removing one file at a time gives changes from +0.196 to +0.399. Removing one distance at a time gives +0.285 to +0.379. For the marker task the change was −0.017 and either omission range straddles zero.

The mean hides disagreement. On stopping, **eight of the 14 files** changed which density gave the smaller average error between the slow and fast runs. Five changed toward fewer stars and three toward more. On adjustment, five changed, three toward fewer and two toward more. In the complete files there is just one observation at a given combination. A change of sign does not establish a stable individual preference.

## What the middle setting showed

For 100 against 10, the **stopping** comparison went from smaller to larger error as speed increased. That result survived removing each file or distance in turn, using every available pair and repeating the comparison with exclusions. At 10 m/s, six of 14 complete files still favored 100 stars. The **adjustment** average moved the other way, and its slow end changes sign under some exclusions.

Two cautions matter in a game.

- **Which error matters?** Measuring ordinary distance from a gain of 1 instead of log error reduces the fast stopping difference for 100 against 10 to +0.006. The mean can then switch sign with the omission of one file. If overshooting a ledge costs a life and stopping early costs a step, measure each outcome and its distance in game units.
- **Who is included?** At the highest speed the 1,000 against 10 stopping difference is −0.021 in the complete set, −0.032 with all available pairs and +0.005 after exclusions. Even the direction of that small contrast depends on the analysis.

The [source notes](method.md#which-records-are-here) flag a participant count we could not reconcile with the publication and an inconsistent plot label. The figure shows how the file means move when one is omitted. Its lines are not confidence intervals.

## What to carry into a game

1. In a side view, vary fence spacing or repeated marks at one layer depth. In a forward view, use near posts and a separate distant landmark. Lock field of view, collision, movement curve, target visibility and input mapping. Keep a clear reference and a middle level of detail. Compare at actual play speed.
2. Start with a visible target and remove it before motion. Record the press and the eventual resting point separately. At 10 m/s even a 50 ms coast adds 0.5 m. Replay a fixed trip without the stop button, then ask for a distance. Balance which task comes first and include practice.
3. Keep longer travel and faster travel separate. For a fixed distance, changing speed changes viewing time. Change starting phase so the nearest post cannot always mark the answer. Record stutters and several time offsets. Keep an option to stop the test.
4. Only then try a new texture, fog curve or lens. Adding stars also changes coverage and brightness. A different task, density, speed, display or input latency could change the result. Nothing here sets a universal object budget or a fog preference.

[Plan](before.md) · [How to check it](method.md) · [All paired comparisons](effects.tsv) · [Slow and fast in the same files](switches.tsv)
