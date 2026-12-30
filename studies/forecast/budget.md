# What if you have time for two checks?

[Earlier plan](plan.md) · [Follow-up plan](budget-plan.md) · [All budgets](budget.tsv) · [All margins](margins.tsv) · [Try your own lists](../../skills/realism-lab/references/scouting.md#when-the-last-slot-is-tied)

Our [original test](README.md) gave each game three extra checks. Choosing by earlier changes beat choosing by fixes **3–1** in the order we had fixed. Change the order of tied choices and the mean difference is just **1/70 of a match**. What happens when we can only afford two?

![Extra matches compared with an equally sized random sample. Earlier fixes lead for one and two slots. For three to thirteen both methods fall below the sample mean. At fourteen everyone runs the entire menu.](budget.svg)

**With two slots per game, the fixed order still favors changes. Averaging over tied choices now favors fixes.** An ordering can be perfectly reproducible and still decide which method looks better.

## Where the difference comes from

Each point is one distinct later topic in the extra checks. We set aside the original routine and let each rule fill the same number of slots per game from 14 candidates. The two games had five and one eligible matches. A uniform draw of `k` checks per game therefore averages `6k/14`. The table sums over both games. Its first two score columns use the [same fixed order](choose.py) throughout. Its other columns show means over equally likely orders.

| Extra per game | Fixes, fixed | Changes, fixed | Fixes, mean | Changes, mean | Uniform draw |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | 0 | 0.500 | 0.071 | 0.429 |
| 2 | 1 | 2 | 1.000 | 0.543 | 0.857 |
| **3** | **1** | **3** | **1.000** | **1.014** | **1.286** |
| 6 | 2 | 3 | 2.000 | 2.429 | 2.571 |
| 9 | 5 | 4 | 3.500 | 3.768 | 3.857 |
| 14 | 6 | 6 | 6.000 | 6.000 | 6.000 |

Follow the first three decisions in the [early table](../../skills/realism-lab/scripts/shortlist.tsv). The [later judgments](../../skills/realism-lab/scripts/shortlist-hits.tsv) live in a separate file.

- In the park, the earlier fixes select depth order, camera movement and frame output. All three miss. The other method fills its first slot with list interaction, also a miss. Its next two slots come from a five-way tie with two hits, panel fit and map cues. In the fixed order **both hits come first**.
- In the battlefield, sound and a state readout share first place by fixes. Only the readout earns a point. With two slots that point is certain. The third choice, motion, misses. By changes all 14 probes tie at zero. Each additional slot is worth 1/14 of a match on average.
- At two slots the change rule expects `2/5 + 2/14 = 19/35`. At three, it expects `4/5 + 3/14 = 71/70`. Earlier fixes average exactly one at either size.

The uniform mean is higher than both ranked means at **every size from 3 to 13**. That statement is about two projects and our own menu of topics. An open report, the risk to a player, time per check or testing the actual operation could easily change the choice. [No exact early replay matched](results.md). We knew the held outcomes while designing this follow-up. A budget picked from this chart needs a fresh test.

## Does each method get its own order?

Suppose two lists both tie camera and focus for the last slot. If camera earns a point and focus does not, two independent draws disagree half the time. One shared priority always gives the same answer on both lists.

In the archived case at one slot the park always scores zero. In the battlefield, the change rule can score only if the readout comes first out of 14. Under a shared order that also puts the readout ahead of sound, so fixes score too. The change rule can win independently in **1/28** of the pairs and can never win with a shared order. At our original three slots only one rule has a tie at the cutoff. The full distributions agree there.

We averaged over the possible orders, separately within each game. The mean difference is the difference of the means. It holds under either treatment because each list still sees a uniform order. The fraction of orders favoring each rule can change. At 13 slots the draw rate rises from 109/224 to 67/112.

### A constructed reversal

We searched for a small counterexample, then rewrote a seven-of-nine choice as its two-item complement. Call the candidates A through I. Choose two. One rule ties all nine, the other ties all except B, G and I at the top. C, D and I earn points. Both scores average 2/3.

| Tie policy | All-nine wins | Equal | Six-way wins | Total |
| --- | ---: | ---: | ---: | ---: |
| Independent pairs of sets | 150 | 237 | 153 | 540 |
| Shared orders of nine | 48,384 | 266,784 | 47,712 | 362,880 |

A tiny advantage in the number of wins changes sides. This example illustrates a choice in the analysis. It gives no estimate of how often a game team will encounter it.

## How to check the calculation

[McSherry and Najork](https://www.microsoft.com/en-us/research/publication/computing-information-retrieval-performance-measures-efficiently-in-the-presence-of-tied-scores/) study averaging retrieval metrics over tied scores. [Lin and Yang](https://cs.uwaterloo.ca/~jimmylin/publications/Lin_Yang_SIGIR2019.pdf) examine repeatability when a search system uses a particular order. We use one point per selected probe with a hit and compare two rules under an explicit shared order. This is our implementation.

With `g` hits and `b` misses at a cutoff, choosing `r` gives `C(g,j) × C(b,r−j)` subsets with exactly `j` hits. Add the points already certain. This is [sampling without replacement](https://online.stat.psu.edu/stat414/Lesson07). Multiply the counts for independent choices, grouping equal differences. Combine the games by adding their differences and multiplying counts.

For a shared order, group candidates at the cutoff by which lists can still take them. Walk the possible prefixes, counting the number used by the first list alone, the second alone and both. Stop when either fills. The other now takes an ordinary sample from its remaining candidates. Within each group, all internal orders are equally likely. The two lists select prefixes of the same shared group, so their common prefix cancels. Only the excess slice contributes to the difference. Its contents form a uniform subset of that size. The [portable script](../../skills/realism-lab/scripts/shortlist.py) uses these counts and reports ratios as exact fractions.

The [separate check](budget.py) keeps individual names in a bit mask. For every possible prefix set it counts orders by current difference. Appending a name adds its hit if the second rule takes it, and subtracts its hit if the first does. This checks every margin at all 14 sizes. We separately ranked all same-size subsets to verify the independent counts and iterated all 362,880 orders in the constructed example.

Run `python -B -S studies/forecast/budget.py` from the root. The command checks the diagram and the four derived tables. `--write` replaces those five outputs. Run [the full audit](README.md#reproduce-the-study) to include the earlier records and the reversal in the sprite animation.
