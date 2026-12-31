# Did the marker clear the line?

[Play the rise](https://dlcksghl159.github.io/realism-lab/upbeat/#en/line/U/cubic/body/60/15/1/0/15/116) · [Play the fall](https://dlcksghl159.github.io/realism-lab/upbeat/#en/line/U/cubic/body/60/41/1/0/41/121) · [Controls and offline version](../../../web/upbeat/)

A courier crosses the gap in one second. The roof, landing and maximum height all agree. **Two marks along the way get opposite answers from the picture and the game.**

![At tick 15 the drawing clears a 116 px line while the game misses. At tick 41 the drawing misses a 121 px line while the game clears.](line.svg)

For this game the rule follows one reference point under the courier. If it reaches the line, it clears. The quicker rise in the illustration changes the timing of the whole body. The drawing hits its peak five ticks early. Both take exactly 60 ticks to land.

**Keep the original and try the quicker pose with its path unchanged.** Let the legs tuck early, then let the coat and scarf follow the pose. Leave the marker on the game's arc. If a weapon, foot or head owns the test, repeat it there. Protecting a point cannot protect a whole silhouette.

[Plan](before.md) · [Pose clock](../../../skills/realism-lab/scripts/retime.mjs) · [How to run the comparison](math.md) · [Human jump ratings](../)

## What smoothing buys

At 60 Hz, let both versions of the pose reach halfway on tick 25. Make the first version linear on each side. At that join the animation speed drops from 1.200× to 0.857×. The second version is a cubic that enters and leaves both legs at normal speed. Its fastest instant reaches 1.300×. The extra speed change has moved inside each leg.

When the **body** follows the pose, the smoother version cuts the number of wrong answers at 60 ticks from 484 to 437 in 8,614 probes. Yet its biggest gap grows from 13.26 to 14.07 px. The third version, a rational quadratic, gives 434 wrong answers and a 14.14 px peak. Keep both measurements.

## Does that survive shorter and longer flights?

Across 55 even lengths from 12 to 120 ticks, each edit below disagreed with the rule at least once in **every** flight. We tested each interior tick against all integer heights from 1 to 146. Percentages give each flight equal weight. Counts pool 521,950 probes per row. Trading a quicker fall for a quicker rise gives the same totals by time reflection. These are invented situations. Their frequency in play is unknown.

| What follows the edit | Picture alone clears | Game alone clears | Mean disagreement | Largest gap |
| --- | ---: | ---: | ---: | ---: |
| Unchanged or pose only | 0 | 0 | 0 | 0 px |
| Body, linear | 15,075 | 15,067 | 5.811% | 18.25 px |
| Body, cubic | 13,796 | 13,308 | 5.231% | 19.21 px |
| Body, rational | 13,723 | 13,377 | 5.226% | 19.33 px |

The smooth curves differ by **four** answers in the pooled count. Both fail the predeclared zero-change condition for moving the marker. Shifting poses alone passes for all three clocks. For a smooth pose edit we would show the cubic first. Its worst departure from normal speed is 0.429× versus 0.446× for the rational curve. This recommendation only covers the sampled timings. The [stress test](math.md#when-a-cubic-runs-backward) gives a reason to keep the other option.

## A late picture can pick a favorite

Delay the picture by three quarters of a tick without moving the test. Repeat the 60-tick flight, this time comparing the two directions of the **same cubic**. Even the original has 213 disagreements against the earlier game time.

| Edit | On time | Late picture vs original decision | Late picture vs equally late original |
| --- | ---: | ---: | ---: |
| Unchanged | 0 | 213 | 0 |
| Quicker rise | 437 | 646 | 435 |
| Quicker fall | 437 | 334 | 435 |

With identical sample times, the tie returns. If the question concerns the timing curve, compare drawings at the same instant. If it concerns the picture the player gets at a decision, record which instant actually reached the screen. These offsets simulate a draw clock. We have no device latency measurements here.

[All delays](delay.tsv) · [Per-duration results](aligned.tsv) · [First disagreement in each direction](examples.tsv) · [All selection checks](choices.tsv)

We chose the two marks in the illustration after scoring for a clear view of both errors. An [earlier study](../) uses published ratings of human motion. The comparisons on this page use a new arc, new goals and an original character. No one rated these edits.
