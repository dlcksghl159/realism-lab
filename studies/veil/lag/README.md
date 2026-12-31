# The train went too far. What should we change?

**Check the age of the stop command before changing the fog.** Keep the event timestamp, the time its handler ran and the position used to score the stop. Record which side of the mark the train reached.

[Try stopping after 20 m in Tideway](https://dlcksghl159.github.io/realism-lab/veil/#en/guess/front/depth/0/4/11/20). The [experiment below](https://github.com/dlcksghl159/realism-lab/blob/2c70949bd53644977283b54af932a9e0383da575/studies/veil/lag/before.md) uses scripted commands and modeled displays. Device latency and player judgments need separate measurements.

![A press 1% late and an on-time press delayed 50 ms share a stop at 20.20 m. In a second comparison at 20 m, the closer press changes from on time to early across all 16 drawing schedules. At 40 m the on-time press still wins 14 and ties two.](stops.svg)

## When a wait rewards an early press

At 4 m/s the 20 m trip takes five seconds. Pressing 1% early saves 50 ms. A wait of three frames at 60 Hz uses up exactly that lead. In the picture above the draw at 5.05 s counts. Moving the command just across a draw boundary can change the score by 6.67 cm.

We crossed four offsets of the drawing clock, a regular schedule or one missed draw near the target, and two ways to resolve a tie between drawing and scoring. This gives **16 schedules** per comparison. We score the last position drawn when the handler runs. Without an extra wait the on-time press wins all 16 at each distance.

| Target | On time closer with 50 ms added | Early closer | Tied |
| --- | ---: | ---: | ---: |
| 12 m | 0 | 16 | 0 |
| 20 m | 0 | 16 | 0 |
| 28 m | 0 | 14 | 2 |
| 16 m | 0 | 16 | 0 |
| 40 m | 14 | 0 | 2 |

The last two targets form a separate pair. Their 24 m separation repeats both the 6 m deck pattern and the 8 m post spacing. At 40 m, pressing 1% early saves 100 ms. The same wait now covers only half that lead. Both 40 m [ties](wins.tsv) occur when a draw lands exactly on the boundary and counts. In a [button timing experiment](https://doi.org/10.1145/3290605.3300790), added delay also reduced some errors. The authors suggest anticipation mattered.

## Keep the sign

For the on-time press at 20 m with the extra wait, compare [means across the 16 schedules](scores.tsv). A positive error means the train went too far. Positive log gain means it stopped short.

| Position used | Signed error | Absolute error | Mean ln(target / stop) |
| --- | ---: | ---: | ---: |
| Continuous position at command time | 0 | 0 | 0 |
| Last draw when handled | +16.67 cm | 16.67 cm | −0.00830 |
| Last draw at command time | −6.25 cm | 6.25 cm | +0.00313 |
| Screen two frames behind at command time | −16.67 cm | 16.67 cm | +0.00837 |

An absolute score hides the difference between the second and fourth rows. In both screen models the on-time press stayed closer at every distance. The [timing of a browser callback](https://peerj.com/articles/9414.pdf#page=23) cannot tell us exactly which image reached a display.

## What a third distance can resolve

Fit `stop = scale × target + speed × offset` through the 12 and 28 m stops. [Bury and colleagues](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0241087) explain why several delays can contribute to the offset. Even our on-time script with no wait gives [fitted offsets](fits.tsv) from −29.17 to 0 ms as drawing changes.

We built three pairs of rival explanations. By construction the handlers receive identical times at both endpoints. The middle check asks whether a stop at 20 m tells them apart.

| Compare the two histories | Identical 12 and 28 m stops | Separated by 20 m |
| --- | ---: | ---: |
| Press 1% late or wait 1% of trip time | 32 of 32 | 0 |
| Same pair with two more frames of wait only at 20 m | 32 of 32 | 32 |
| Press 50 ms late or wait 50 ms | 16 of 16 | 0 |

The first two rows include both extra wait settings. A proportional wait and a late press both give slopes of 1.00833 to 1.01250. The middle stop falls within 3⅓ cm of the fitted line in either case. With the hitch it lands 10.00 to 16.67 cm beyond the line. The [separate 16 and 40 m fit](fits.tsv) leaves all 80 endpoint pairs tied as well.

## One extra measurement

Subtract the event timestamp from the handler time on the same clock. The command ages separate **all 160 matched pairs** when we use both endpoints, even after rounding each timestamp separately to 1 ms or 100 ms. At 100 ms the shorter endpoint alone separates only 32 pairs. The longer endpoint separates all 160. These counts depend on the chosen lengths and rounding halves up. The event positions and both modeled screens already distinguish [every pair](rivals.tsv).

[Event timing](https://www.w3.org/TR/event-timing/) can identify waiting after a timestamp. It leaves earlier parts of the action unknown. For apparent speed, [show two short rides](https://cdn.elifesciences.org/articles/00031/elife-00031-v1.pdf#page=3) in random order and ask which looked faster. Include a clear speed difference to check the task. A [VR study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12289190/) found that earlier stops tracked higher reported speed across people who felt the illusion of moving. The association was uncertain when people recognized the simulated movement without feeling it. The [distance task itself](../stars/) can also change the result.

## Replay

Run `python -B -S studies/veil/lag/check.py` from the repository root with Python 3.10 or newer. The [checker](check.py) compares exact fractions with a second replay at 6,000 ticks per second. It verifies four tables and the [diagram](figure.py) offline. Add `--cases` for all 960 exact cases on standard output or `--write` to rebuild the tables and SVG.

In the tables, wait means **extra** wait. The four clocks are `event`, `drawn`, `shown0` and `shown2` in the order used above. Each range covers 16 schedules. In [scores.tsv](scores.tsv) the metre columns summarize errors and the log columns summarize ln(target / stop). Distances are in metres, offsets in milliseconds. Exact means zero error. A dash marks an unused middle test. In [rivals.tsv](rivals.tsv), each split count applies only to identical endpoint pairs.
