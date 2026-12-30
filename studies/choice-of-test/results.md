# Exact results for the scripted parcels

Each version in [the plan](plan.md) has six matches and four nonmatches. Each script can be replayed in both orders. These are constructed opportunities, with no player data.

## Full replay

Tick 10 closes the gate. The mean is over accepted matches only.

| History | Accepted matches | Late matches | Mean tick on accepted matches | Accepted nonmatches | Silent nonmatches |
| --- | ---: | ---: | ---: | ---: | ---: |
| A | 4/6 | 2 | 15/2 | 1/4 | 3 |
| B | 3/6 | 3 | 4 | 1/4 | 3 |
| AB | 6/6 | 0 | 16/3 | 1/4 | 3 |
| BA | 4/6 | 2 | 11/2 | 1/4 | 3 |

Read a two-letter history at its last letter. AB is B on the second encounter after A. All contrasts are differences in accepted match fractions, B minus A.

| Question | Difference |
| --- | ---: |
| B first against A first | -1/6 |
| B after A against A first | 1/3 |
| B first against A after B | -1/6 |
| Equal weight on the two mixed orders | 1/12 |
| BB against AA with the common gain | 1/3 |
| BB against AA with zero gain on BB alone | -1/6 |

## Boundary sweep

Fractions below use all matches. Positive favors B. Each gain column gives the equal-order contrast when that many ticks are saved on the second encounter.

| Closing tick | First only | Gain 0 | Gain 1 | Gain 2 | Gain 3 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 1/6 | 1/6 | 1/12 | 0 | 1/12 |
| 9 | 0 | 0 | -1/12 | 0 | 1/6 |
| 10 | -1/6 | -1/6 | -1/12 | 1/12 | 1/12 |
| 11 | 0 | 0 | 1/6 | 1/6 | 1/6 |
| 12 | 1/3 | 1/3 | 1/3 | 1/3 | 1/4 |
| 13 | 1/3 | 1/3 | 1/3 | 1/4 | 1/4 |
| 14 | 1/3 | 1/3 | 1/4 | 1/4 | 1/6 |

## One order per match script

Assign three scripts to B first, the remainder to A first. Each script then gets the other version. Every one of the 20 assignments has equal weight. The first comparison has three observations per version. Pooling both positions gives six per version. The nonmatch check stays separate.

| Comparison | A leads | Ties | B leads | Mean difference |
| --- | ---: | ---: | ---: | ---: |
| First only | 10 | 6 | 4 | -1/6 |
| Both positions | 1 | 9 | 10 | 1/12 |

| Scripts on B first | First only | Both positions |
| --- | ---: | ---: |
| 1 2 3 | 2/3 | 1/3 |
| 1 2 4 | 1/3 | 1/6 |
| 1 2 5 | 0 | 1/6 |
| 1 2 6 | 0 | 1/6 |
| 1 3 4 | 1/3 | 1/6 |
| 1 3 5 | 0 | 1/6 |
| 1 3 6 | 0 | 1/6 |
| 1 4 5 | -1/3 | 0 |
| 1 4 6 | -1/3 | 0 |
| 1 5 6 | -2/3 | 0 |
| 2 3 4 | 1/3 | 1/6 |
| 2 3 5 | 0 | 1/6 |
| 2 3 6 | 0 | 1/6 |
| 2 4 5 | -1/3 | 0 |
| 2 4 6 | -1/3 | 0 |
| 2 5 6 | -2/3 | 0 |
| 3 4 5 | -1/3 | 0 |
| 3 4 6 | -1/3 | 0 |
| 3 5 6 | -2/3 | 0 |
| 4 5 6 | -1 | -1/6 |

## Missing outcomes and action controls

If all three late B outcomes on first matches disappear, the retained rows alone give 3/3 on B. Retain all six assignments and mark three unknown. Across all eight completions, B minus A runs from -1/6 to 1/3. Known late commands count as misses in the full replay.

| Control | Accepted matches | Accepted nonmatches |
| --- | ---: | ---: |
| Always at tick 1 | 6/6 | 4/4 |
| Always silent | 0/6 | 0/4 |
