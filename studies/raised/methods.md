# Comparing two views of the same relief

Start a review with a half-turn and keep a 60° control. In both experiments, people more often gave opposite majority answers for views 180° apart. This met the [decision rule set before opening the files](before.md). The paper had already described an orientation effect.

| Experiment | People | Opposite at 60° | Opposite at 120° | Opposite at 180° | 180° minus 60° |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 25 | 182/600 | 374/600 | 240/300 | +49.67 points |
| 2 | 22 | 141/528 | 262/528 | 162/264 | +34.66 points |

All 25 people in the first experiment had a positive difference. In the second, 19 had a positive difference and three had zero. Omitting one person at a time gave ranges of 48.96–50.87 and 33.33–36.31 percentage points respectively.

## From trials to pairs

The [codebook](https://osf.io/download/nb26s/) assigns **down to convex** and **up to concave**. We required a nonblank participant field, one of those responses, a clockwise heading from 0° through 345° in steps of 15°, and a finite time. The clock started half a second before the picture appeared. We excluded earlier responses and kept 0.5 seconds exactly. We ignored dates and used participant keys only within each experiment.

[Trial counts](trials.tsv) show 11,970 of 12,000 and 10,545 of 10,560 eligible. The only exclusions were 30 and 15 early responses. The invalid and early columns can overlap. Everyone with an eligible response contributed, including people whose answers may fit the paper’s model poorly.

At each [heading](headings.tsv), take the strict majority for each person. Missing headings and ties stay unresolved. We found 19 and 22 ties respectively. No person had fewer than ten eligible answers at any heading. The heading table gives trial counts in `convex` and `concave`, then counts of people for each rule.

Count each unordered pair once by the shorter circular distance. Each person contributes 24 pairs at 60°, 24 at 120° and 12 at 180°. A reversal requires opposite resolved judgments. Keep unresolved pairs in the denominator. Compute each person’s reversal share, subtract the 60° share from the 180° share and average the differences within each experiment.

## How much hinges on unresolved pairs?

The [turn table](turns.tsv) gives exact fractions. The main share equals the opposite count divided by all possible pairs because everyone contributes the same number. For resolved pairs only, `resolved_share` pools the pairs and `mean_resolved_share` weights each person equally among those with at least one resolved pair. The latter count is `people_resolved`.

The [difference table](differences.tsv) uses exact percentage points. Each turn’s lower bound counts only observed reversals. Its upper bound adds every unresolved pair. Subtract the highest 60° share from the lowest 180° share and vice versa. These outer bounds allow shared headings to resolve differently across pairs. They describe possible sensitivity and carry no statistical confidence level.

| Rule | Experiment | Difference | Outer bounds in points |
| --- | ---: | ---: | ---: |
| Majority | 1 | +49.67 | +43.50 to +56.00 |
| Majority | 2 | +34.66 | +26.33 to +42.99 |
| At least 75% of ten or more answers | 1 | +39.00 | −0.67 to +79.00 |
| At least 75% of ten or more answers | 2 | +25.57 | −23.30 to +77.46 |

The stricter check left 144 of 600 and 184 of 528 person-by-heading judgments unresolved. Its bounds include zero in both experiments. A zero reversal count can reflect the same answer throughout or insufficient agreement. The pictures were presented separately. This comparison cannot establish a change during a continuous turn, correct depth, player preference or a safe route in a game.

## Reproduce

From this folder with Python 3.10 or newer, run the [offline checks](check.py) first. The [generator](generate.py) verifies the file sizes and SHA-256 from the [OSF metadata](https://api.osf.io/v2/nodes/aknj2/files/osfstorage/5f8f92ecb11ee9003f5a975d/). The second command streams both files into memory and compares all tables. Omit `--verify` to write the aggregates.

```sh
python -X utf8 -B -S check.py
python -X utf8 -B -S generate.py --verify
```

Source data by Kobayashi, Zavagno and Morikawa, [*Distinct processes of lighting priors for lightness and 3-D shape perception*](https://doi.org/10.1167/jov.21.6.1) (2021). [OSF archive](https://osf.io/aknj2/), [shape experiment 1](https://osf.io/download/764qr/) and [shape experiment 2](https://osf.io/download/gu9em/), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We filtered trials and computed new aggregate comparisons. The [MIT license](../../LICENSE) covers the code.
