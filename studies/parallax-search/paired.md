# A paired reading order

We had already seen the separate [outcome counts](draws.tsv) when we added this check. Each of the three main searches most often deferred. The leading family among decisions could still change. Those marginal counts do not tell us whether the **same reading order** would send a proposal to a different team.

Keep every judgment, term and rule from the [original design](design.md). Assign one uniformly random order to the held-out shelf. Stop at four matching IDs in each search. Compare English camera with its union with each of the eighteen probes and five wording controls. Preserve the order of all shared IDs. Count a switch only if both runs select a family and the families differ. Count a new decision, a lost decision and a change in the four IDs separately. Show the full transition tables as exact probabilities. Do not assume scores from a live search behave this way.

## Counting without a random seed

Let B be the English camera pool and A the new IDs. The four IDs in the expanded reading contain some set S from B and a set X from A. If S has size j, the original reading takes those j plus the next 4 − j IDs Y from the rest of B. For any particular S, X and Y of the right sizes, the probability is

```text
1 / [choose(|B| + |A|, 4) × choose(|B| − j, 4 − j)]
```

Every set of four in the union is equally likely. Conditional on the set, the unvisited original IDs are still in uniformly random order. Count choices within each family, including the rejection bin, and multiply the numbers of subsets for S, X and Y. Sum weights by the two decisions.

Verify both marginal distributions against independent counts in the original analysis. Compare a small example to all permutations, including one that could switch, one with a tie and one with no additions. The duplicate English control must never change a decision. If all language pairings keep the same family whenever both readings advance, report zero switches.
