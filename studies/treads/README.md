# Kiln Run

[Open the comparison](https://dlcksghl159.github.io/realism-lab/treads/) · [Only one tire gets wet](https://dlcksghl159.github.io/realism-lab/treads/#narrow) · [Evidence](evidence.md) · [Plan](plan.md) · [Method and records](method.md)

A pottery cart crosses from wet clay to pale stone. The artist wants its prints to continue three times as far. **Where must the cart leave its last new print? How much of that trail must still be there when the camera cuts?** These two instructions call for separate controls.

[![Top view of the kiln yard. A short patch of clay under one wheel produces three groups of three terracotta prints. The lower lane stays clean.](kiln.webp)](https://dlcksghl159.github.io/realism-lab/treads/#narrow)

*Look for a tiny missing corner on the leading print of each group. The same tread block returns every two metres.*

## Try the shot

Choose **A** or **B** at the same instant. Press **Play** to run to seven metres, step by 0.05 s with the arrows or move the slider. **Watch fading** leaves the cart at seven metres. Start with ×3, then try ×1 to see which changes disappear. The small strips show the latest layer, including any part under the cart.

The [German question](https://forum.giants-software.com/viewtopic.php?t=79386) suggests that the vehicle stops leaving new prints. Its starting distance is a guess. Our [reading and access limits](evidence.md) explain why we tested both interpretations. The yard uses invented distances and materials.

## What the artist gets

For a full load, use travel to place new prints on the first six metres. Then check the first print at the intended camera cut. A new mark starts opaque and fades over its last second. This table counts **paired rows** at least half opaque when the axle reaches seven metres. The viewer counts **individual marks** across both tires. Half opacity is an art requirement.

| Full load at ×3 | Last new centre | Paired rows made | Paired rows at the cut |
| --- | ---: | ---: | ---: |
| 2 m/s, triple mark life only | 1.9 m | 10 | 10 |
| 2 m/s, three-second timer | 5.9 m | 30 | 30 |
| 2 m/s, six metres of travel | 5.9 m | 30 | 30 |
| 1 m/s, same timer | 2.9 m | 15 | 0 |
| 1 m/s, same travel | 5.9 m | 30 | 13 |
| 2 m/s with a two-second halt, same travel | 5.9 m | 30 | 22 |
| 1 m/s, same travel and triple mark life | 5.9 m | 30 | 30 |

At 1 m/s, **all fifteen timer rows have disappeared**. An empty road in the last frame could also come from a clean tire. Return to an earlier frame or log creation. The dry controls made zero marks and the stopped cart added none. At ×2 the slow distance rule printed 20 pairs, with only three pairs left at half opacity. [Full results](yard.tsv)

For this fade, add half a second to the age of the first print at the cut. The required life is 3.95 s on the quick run, 5.95 s with the stop and 7.4 s on the slow run, assuming enough space. The tested 12 s setting has slack.

## The road back

Reverse one metre over existing prints, then continue. At ×3, counting total travel spends clay on three visits to the same metre. The last new centre moves back to **3.9 m**. Giving each block three transfers also costs 30 prints per tire but leaves a metre-wide gap, then another five prints ending at **4.9 m**. A fixed road marker reaches **5.9 m** and spends 40 prints per tire. Pick that rule for a painted boundary, or use the block rule if the pattern identifies the cart. [Try reversing](https://dlcksghl159.github.io/realism-lab/treads/#back)

With the travel rule, the reversal creates 60 individual marks at 40 distinct locations. Holding the marks for 12 s, a 40-entry queue leaves 30 distinct marks at the cut. Refreshing the same road cell leaves all 40. In a straight run each scheme leaves 40 of 60. Refresh only if one new stamp can fully replace the preceding one. [Storage comparison](https://dlcksghl159.github.io/realism-lab/treads/#slots) · [Records](space.tsv)

## Reserved shot

Only the upper tire touches the final 60 cm of wet clay. At 2 m/s, ×3, both rules put the last new centre at 5.9 m. Their pictures tell different stories. Each five-character group spans one metre. `#` marks a cell at least half opaque at the cut.

```text
                      0     1     2     3     4     5     6     7 m
Whole tire, upper     ##### ##### ##### ##### ##### ##### .....
Three blocks, upper   ..... ..### ..... ..### ..... ..### .....
Lower, both rules     ..... ..... ..... ..... ..... ..... .....
```

A trace meant to lead the player along an unbroken strip might justify loading the whole tire. For evidence of which wheel crossed a small wet patch, keep the three wet blocks and their phase. [Reserved records](strip.tsv)

## Replay

Run `python -B -S studies/treads/check.py` from the repository root with Python 3.10 or newer. It rebuilds all six tables in memory and checks the saved files. The optional `node studies/treads/verify.mjs` uses local Playwright and Chromium. Open the HTML with its sibling scripts and stylesheet for the offline viewer. It starts paused and the language selector preserves the frame. Direct links accept a language and comparison together, for example [한국어](https://dlcksghl159.github.io/realism-lab/treads/?lang=ko#narrow).

The experiment checks authored positions, time, storage, opacity and painted coverage. It establishes no real clay behaviour or player detection threshold. Original code under the [MIT license](../../LICENSE). Original illustration, prose and observations by Realism Lab contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
