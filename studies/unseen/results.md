# What survived the extra column?

[Question](README.md) · [Plan before either run](plan.md) · [Record before the second run](discovery.md) · [Practice card](practice.md)

## Make both logs miss the same key

Take wiring 1 in [the diagram](pair.svg). Hold N and W in that order. They share a column. Add M. Three closed switches now connect two rows to two columns. Adding E instead would give the same connections. In our model the device keeps reporting N and W. Release M first and the prior state returns. There is no extra key transition to log.

| What the script closes | What the engine receives as held state | Label starts |
| --- | --- | --- |
| N, then NW, then NWM, back to NW, N, empty | N, NW, N, empty | None |
| N, then NW, wait, then N, empty | N, NW, N, empty | None |

We matched the times of the movement changes. The device suppresses a new switch only on an ambiguous triple. Single and pair checks always pass. We checked the triple rule independently by following every column's electrical connections through closed switches to the rows. For each ambiguous scan, four triples and one quartet match.

Try the two histories in Python from the repository root. The tuple indexes switches in the first grid in order M, N, S, W, E, X, Y. Read the cells left to right from zero.

```python
from studies.unseen.study import trace

wiring = (0, 1, 3, 7, 6, 2, 4)
asked = trace(wiring, 3, "NW", "M")
skipped = trace(wiring, 3, "NW", "M", attempt=False)
print(asked[0] == skipped[0])   # False, the switch histories differ
print(asked[1:] == skipped[1:]) # True, both logs agree
```

With the action first and the two directions added afterward, **every** script that requests the action opens the overlay. Now a movement direction can disappear. Counting all three commands together gives the same result in either order.

| Switch grid | Labeled placements | Requests with M, X or Y | All three commands arrive |
| --- | ---: | ---: | ---: |
| 3 × 3 | 20,160 | 241,920 | 138,240 |
| 3 × 4 | 332,640 | 3,991,680 | 2,685,312 |

These are census totals over constructed cases, including symmetries. A control device that accepts any triple gets all requests. Limiting it to two keys loses every joint request. Both give ties between X and Y.

## Which two directions would you try first?

Replace M with X or Y. We want all four diagonals to work. Count how many work for each candidate. Check both candidates on two diagonals first, a budget of four requests. Compare this provisional priority with the result after checking both candidates on all four.

Start with placements where **exactly two** M reports arrived. Each first pair is then unique. The first two columns of outcomes count correct and reversed strict leads. An unsupported lead means the full result ties. A missed distinction means only the early result ties.

| Grid | Tested first | Correct | Reversed | Unsupported | Missed | Both tied |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 3 × 3 | Reported | 2,688 | 128 | 1,856 | 640 | 2,176 |
| 3 × 3 | Silent | 1,280 | 256 | 1,856 | 1,920 | 2,176 |
| 3 × 4 | Reported | 42,432 | 384 | 15,552 | 18,240 | 20,160 |
| 3 × 4 | Silent | 31,680 | 3,456 | 15,552 | 25,920 | 20,160 |

**Reported first** meets the [declared comparison](plan.md) with silent first in both subsets and across both whole grids. Among all placements, 1,920 in the small grid and 70,560 in the large one give both lists the same choices because all four M reports agree. [Three-column scores](scores-3.tsv) and [four-column scores](scores-4.tsv) use equal weights for all eligible pairs in a tie. Fractions are exact weighted counts. Each placement contributes one unit.

The result has limits. Drawing any pair uniformly in the small two-report subset gives 320/3 reversals, fewer than 128, and 6,784/3 unsupported leads, more than 1,856. When the two reports are on opposite diagonals on that grid, the reported pair gives 128 reversals and the silent pair none. This last comparison switches on the larger grid to 384 and 960. See [the subgroup counts](extra.tsv). Giving each distinct complete pattern of M, X and Y reports one vote still favors reported first on the declared criteria in the two-report subset.

## Same evidence, new possible winner

A report string reads NW, NE, SW, SE. A 1 means success. A dot means the case is still untested. Take the first example selected on the larger grid. **M = 0110, X = .00., Y = .01.** Testing the two earlier successes gives Y a 1–0 lead. Group every layout giving this same record.

| Compatible placements | X leads after four | Full tie | Y leads after four |
| --- | ---: | ---: | ---: |
| [3 × 3](groups-3.tsv) | 16 | 48 | 0 |
| [3 × 4](groups-4.tsv) | 48 | 144 | 192 |

The observations available on the small grid rule out a strict win for Y under that grid's assumptions. On the larger grid X can score `1001` against `0010` or `1011`. The [search](study.py) returns one of each. Both strict final orders are possible. Across the entire two-report subset, a strict lead after checking the reported pair leaves both final orders possible on **zero** smaller layouts and **3,072** larger layouts.

A grouped count gives no odds for a particular keyboard. The second grid changes only the number of columns. Both runs assume full grids and the same policy for suppressing a new key.

## What changes when M stays available?

In a follow-up, score a direction if M **or** the extra binding works. This gives an upper bound on usable coverage. It assumes access to either key, no new conflicts and no switching cost. In the two-report subset only two directions can gain anything, so trying the silent pair settles this score exactly.

| Two-report subset | Placements | At least one replacement covers all four | At least one addition with M covers all four |
| --- | ---: | ---: | ---: |
| 3 × 3 | 7,488 | 576 | 3,808 |
| 3 × 4 | 96,768 | 31,872 | 63,840 |

[Additional checks](extra.tsv) split the subset by whether the reported diagonals share a direction. The distinct-pattern comparison was added after both runs. Its units are complete report patterns. Avoid adding those rows to the layout counts.

## A stopping rule that needs no grid

If X leads Y by a signed difference `d` and `r` diagonals remain, the final difference lies in **[d − r, d + r]**. Each remaining case changes the lead by at most one. A strict winner is certain only if the entire interval stays on one side of zero, absent other information.

After two tests per candidate that never happens. Trying one more diagonal for both, chosen uniformly from the remaining two, settles the strict order on 1,152 versus 576 small layouts and 17,856 versus 11,520 large layouts on average, reported first versus silent first in the two-report subset. The [audit](audit.py) checks this against all three possible final gains. A lead still cannot certify that the winning key works on every required diagonal.
