# What to take to the second grid

30 December 2026. Written after the three-by-three run and before generating any three-by-four results. [Plan](plan.md) · [Initial counts](scores-3.tsv) · [Indistinguishable records](groups-3.tsv)

## A reason to keep the successful cases

The 20,160 labeled placements include 7,488 where two of the four requests with the current key M arrive. I expected that rehearsing those **missing** cases would help choose a replacement. In this subset, testing the two reported cases first gives **2,688** correct strict priorities and **128** reversals. Testing the silent pair first gives **1,280** and **256**. Both also suggest a strict preference on 1,856 true ties. Testing the reported pair clears the provisional comparison with the silent pair. Counting every placement with equal weight among tied choices gives the same direction.

An arbitrary pair chosen uniformly has fewer reversals in this subset than either method, together with more unsupported leads. There is no general winner here. Of these 7,488 placements, 6,912 lack a replacement that works in all four directions. A score lead can be useless for that requirement.

## Two ways to get the same reports

The [planned search](plan.md) finds no three-by-three case where testing only the reported pair leaves both strict orders possible **after an apparent lead**. A lead can still be wrong. The silent pair gives the first qualifying example.

| M | Diagonals tested | X observed | Y observed | Possible complete scores, X to Y |
| --- | --- | --- | --- | --- |
| 0011 | NW and NE | 01.. | 11.. | 3 to 2 or 2 to 3 in the examples below |

Each string runs NW, NE, SW, SE. A dot means untested. The [group table](groups-3.tsv) also contains ties for this record. X leads on 16 consistent placements, Y on 32, with 72 ties.

| Switch positions in order M N S W E X Y | Complete X | Complete Y |
| --- | --- | --- |
| 0 1 3 7 6 2 4 | 0111 | 1100 |
| 0 1 3 7 6 8 5 | 0110 | 1110 |

Positions start at zero in the upper left and advance along each row. The two chosen placements even have identical positions for all the existing commands. Repeating the short test or watching another downstream log cannot distinguish these two scripts.

## Separate question after seeing the first results

The required choice in the [original plan](plan.md) replaces M. What if a game can leave M available and add **one** alternative? Assume the player could use whichever of the two works on each diagonal, with no conflicts or switching cost. That gives a ceiling on coverage. On both layouts, keeping M and adding Y covers every direction. Each new gain has to occur where M failed. In the two-report subset the silent pair therefore contains the entire comparison for this new objective. This is a consequence of the scoring rule.

For both grids also check two things. Split the two-report subset by whether the reported diagonals share a direction, such as N. Count the layouts where an alternative could cover all four alone and where it could with M. Keep this follow-up separate from the decision in the plan.

For the held-out grid keep all prior choices fixed. It can disagree. The larger number of columns also makes one axis longer than the other, so check the signs before pooling. Assigning the same weights to mathematical placements does not say what hardware is common.
