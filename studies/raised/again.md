# Two looks can disagree before anything moves

The [main comparison](README.md) uses a majority. It gives 11–9 the same weight as 20–0. What if the designer sees one response at each angle? We tried this additional calculation after seeing the main result.

Take the recorded answers from **one person**. Pick a starting picture. Draw one answer at random and draw another at a specified angle. If the pictures are identical, draw **two distinct trials**. Count how many of these possible pairs disagree. Give every person and each starting picture equal weight.

| Separation | Experiment 1 | Experiment 2 |
| --- | ---: | ---: |
| Unchanged picture | 22.09% | 24.92% |
| 15° | 23.77% | 26.46% |
| 60° | 37.59% | 37.68% |
| 120° | 59.12% | 54.33% |
| 180° | 70.97% | 61.51% |

Just changing the drawing by 15° raises this measure by less than two points. We would keep the unchanged repeat in a playtest. If a designer gets two different descriptions, the change between pictures might explain only part of that disagreement.

Change the starting picture and the ordering can still reverse. At the [chosen example](origins.tsv) of 255°, a 60° clockwise offset gives **55.03% and 59.55%** disagreement. The half-turn gives 45.97% and 40.69%. Two looks at 255° itself give 32.84% and 34.19%. Of 24 starting positions, two in experiment 1 and four in experiment 2 have higher disagreement at +60° than at +180°. These are exact enumerations of pairings of recorded answers, with percentages rounded for display. They cannot estimate a particular player's probability of changing their mind.

## Reproduce the calculation

For two different pictures let `x` of `n` and `y` of `m` answers say convex. The number of disagreeing pairs is `x(m − y) + y(n − x)` out of `nm`. For one picture take `2x(n − x)` out of `n(n − 1)`. We never pair the same trial with itself. There are at least two valid responses at every heading for every included observer. The [script](twice.py) fails on a file that violates that assumption.

[disagreement.tsv](disagreement.tsv) reports all 13 separations as exact fractions, the repeat rate averaged over both endpoints, the difference from that repeat rate and the range over starting positions. That range describes different **pictures**, not a confidence interval. [origins.tsv](origins.tsv) also gives the counts of opposite and unresolved majorities for each starting picture. With the same heading on both ends, its majority is either the same or unresolved, even if two single trials disagree.

Run from this directory with Python 3.10+. The first command is offline. The second reads the same two verified [public files](methods.md) into memory. Omit `--verify` to regenerate the two extra tables. The final command draws the [figure](origins.svg).

```sh
python -X utf8 -B -S check.py
python -X utf8 -B -S twice.py --verify
python -X utf8 -B -S picture.py
```

We ignore trial order. We do not count the pairings as independent measurements, infer uncertainty from them, or infer a switch while watching an animation.
