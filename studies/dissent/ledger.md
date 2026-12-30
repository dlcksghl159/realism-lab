# One rival for each entry

[Article](README.md) · [Plan](plan.md) · [Transcription notes](reading.md) · [Counts by pair](pairs.tsv)

A success means a pair with a shared glimpse and different full cycles. The Pairs column counts each successful link once. The ceiling is the number of anchors with any successful rival. Each can earn at most one point.

Each route shows the exact total averaged over ties, then the minimum and maximum possible totals if each anchor can resolve ties separately. The first row is the planned comparison. Every row uses all anchors.

| View | Picks | Pairs | Ceiling | Neighbors | Game tags | All words | Period | Any row |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1.2 s | 1 | 15 | 11 | 11/2 (2–9) | 5/2 (0–11) | 3 | 2 | 5/2 (0–11) |
| 0.6 s | 1 | 4 | 5 | 2 (0–4) | 2/3 (0–5) | 0 | 0 | 2/3 (0–5) |
| 2.4 s | 1 | 17 | 11 | 9/2 (2–7) | 17/6 (0–11) | 3 | 8/3 (2–4) | 17/6 (0–11) |
| 4.8 s | 1 | 8 | 10 | 7/2 (2–5) | 4/3 (0–10) | 1 | 0 | 4/3 (0–10) |
| 1.2 s | 2 | 15 | 11 | 9 | 295/66 (0–11) | 6 | 9/4 (2–3) | 295/66 (0–11) |

## Each first choice at 1.2 seconds

Bold IDs qualify. Multiple IDs in a choice column share the top rank. Game tags and Any row tie every rival in this table. The other methods can miss a printed neighbor or prefer an entry several classes away.

| Anchor | All qualifying rivals | Neighbors | All words | Period |
| --- | --- | --- | --- | --- |
| 2.1 | 2.2, 2.3, 4.4 | **2.2** | **2.2** | 3, 4.1 |
| 2.2 | 2.1, 2.3, 4.4 | **2.1**, **2.3** | 4.3 | 4.2, 4.3, 5.2 |
| 2.3 | 2.1, 2.2, 4.1, 4.3, 4.4 | **2.2**, 3 | **4.4** | **4.4** |
| 3 | — | 2.3, 4.1 | 8 | 2.1, 4.1 |
| 4.1 | 2.3, 4.3, 4.4 | 3, 4.2 | 4.2 | 2.1, 3 |
| 4.2 | — | 4.1, 4.3 | 4.1 | 2.2, 4.3, 5.2 |
| 4.3 | 2.3, 4.1, 4.4 | 4.2, **4.4** | 5.2 | 2.2, 4.2, 5.2 |
| 4.4 | 2.1, 2.2, 2.3, 4.1, 4.3 | **4.3**, 5.1 | **2.3** | **2.3** |
| 5.1 | 5.2, 8 | 4.4, **5.2** | 6.1 | 6.1 |
| 5.2 | 5.1, 8 | **5.1**, 6.1 | 6.2 | 2.2, 4.2, 4.3 |
| 6.1 | 6.2 | 5.2, **6.2** | 5.1 | 5.1 |
| 6.2 | 6.1 | **6.1**, 8 | 5.2 | 2.1, 3, 4.1 |
| 8 | 5.1, 5.2 | 6.2 | 3 | 6.2 |

## What if two entries send us to the same pair?

Exploratory check after seeing the first comparison. Rank all unordered pairs at once and inspect 13 different pairs at 1.2 s. This time a successful pair counts once even if each entry would have suggested the other. The budget can now be spent repeatedly on the same anchor.

| Route | Average distinct hits | Fewest | Most |
| --- | ---: | ---: | ---: |
| Neighbors | 58/11 | 5 | 6 |
| Game tags | 5/2 | 0 | 13 |
| All words | 4 | 4 | 4 |
| Period | 1 | 1 | 1 |
| Any row | 5/2 | 0 | 13 |

## What if we set the triangular marks aside?

Second exploratory check. Exclude 5.1, 5.2, 6.1 and 6.2 together. Recompute neighbors among the remaining nine entries, keeping the original word weights. Give each entry one rival at 1.2 s.

| Route | Average hits | Fewest | Most |
| --- | ---: | ---: | ---: |
| Neighbors | 7/2 | 2 | 5 |
| Game tags | 11/4 | 0 | 6 |
| All words | 3 | 3 | 3 |
| Period | 2 | 2 | 2 |
| Any row | 11/4 | 0 | 6 |
