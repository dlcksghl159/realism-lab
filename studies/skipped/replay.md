# Reproduce the three reviews

The [plan](before.md) fixes opportunities and deadlines. Read the full source traces in [Rowing](../rowing/), [Landfall](../landfall/) and [Caret](../caret/). We use the files present at [0f87d22](https://github.com/dlcksghl159/realism-lab/tree/0f87d228aa2a6ba81157b1c06ef77aa1b9ea5b13/studies/). No video, engine or network is needed for the recount.

```sh
python -B -S studies/skipped/check.py
python -B -S tests/test_slices.py
python -B -S skills/realism-lab/scripts/slices.py skills/realism-lab/scripts/slices.tsv --enumerate
python -B -S skills/realism-lab/scripts/slices.py studies/skipped/pier.tsv --at 0,1,12
python -B -S skills/realism-lab/scripts/slices.py studies/skipped/turn.tsv --contrast cached,end
```

Use Python 3.10 or later. [review.py](review.py) translates the source columns to the portable reader. Add `--write` to that script to regenerate the tables. [rows.py](rows.py) rebuilds the race figure. The [other review](sorting.md) covers picture seeks and wildlife counts.

## Inputs

- [Fresh press](../../skills/realism-lab/scripts/slices.tsv) and [hold allowed](all-hold.tsv). Keep files separate in case names. Steering checks the commanded axis × 8 against `move`. Reconstruct press IDs in order from delivered `B+` and `B-`. Repeats `B*` make no new press. From 32, expect one consumption of the first eligible press. Compare `consumed` with its expected ID at each step. The six-step boost is a consequence. At steps 41–42 one boat still has its speed bonus from a valid press at 37. There are no new or missing activations after 40 through 56.
- The signal column applies only to the first draw at or after a denied press at 10. Require a visible `pixel_flag` there. In the missing case it never appears. Fourteen cases owe a response. The free course has none. Across all 465 reviewed rows the page made 441 new drawings. The first post-stall response opportunity is 400 simulated ms after denial. At step 40 no current predicate fails but eight boats still have different red and white marker positions. Inspecting the final screen can raise a question without identifying the command.
- [Pier](pier.tsv) and [load](loaded.tsv). Include 11 jumps and two aiming cases in main, three load cases separately. Use shortest signed yaw distance modulo 360°. Facing here asks specifically about a wrong visible heading **despite a correct actor**. It is inapplicable on the 24 ticks with an actor error. Independently recover the heading error from the presented orientation and displacement from (0.2, 0.5) in XZ. Compare 0/12/24 against 0/1/12. None of the ordinary pivot, wrap or refused requests is a landing.
- [Front sign](flat.tsv) and [turned sign](turn.tsv). Order steps 0–4 by start, move, cursor inside spelling, scroll and hold. Keep both device scales and both stationary and moving sequences. All 40 cursor measurements are visible. Exclude the eight separate strip checks. Compare 0/2/4 with 1/2/3.

## Reading the counts

Each row in [totals.tsv](totals.tsv) uses one case set and selection. The list in `issues` gives the order for all count vectors. `unresolved` counts cases without a confirmed failure for an issue but with an eligible result still missing. No failures seen means no leading issue. All leaders tied on affected cases are retained.

For the fresh-press contract, the seven course cases give steering and activation two each. In the eight transfer cases activation and signal have one each. Pooling makes activation the sole leader. Only step 32 recovers that leader by itself. Of 31 positions, 23 give a disjoint lead and seven give none. Neither subset on its own has a single position preserving all its tied leaders. Allow a continuing hold and activation leads in both subsets, four and three cases respectively.

[singles.tsv](singles.tsv) lists each common position. [choices.tsv](choices.tsv) gives the frequency of each number of recovered pairs for a common budget of one or three. Columns for total choices and lead comparisons **repeat** across the histogram for each group and budget. For example, of 4,495 common triples in the pooled fresh comparison, 435 preserve the full leading set, 4,025 have disjoint leaders and 35 show none. A partial match shares at least one leader but changes the set. Example best and worst sets are the first in increasing lexicographic order.

An independent check counts each known case–issue pair through all selections. If it appears at k of n positions, it occurs in `C(n, b) − C(n − k, b)` of the possible budget-b sets. Sum this over pairs and compare with the first moment of the histogram. It checks the total number of detections, without establishing the order of any one case.

## Limits

A case here is an authored variation, sometimes the same input under a different rule. Each result is conditional on its promised behavior. Missing phases can hide additional issues. Host time, human notice, severity and prevalence are unknown. Repetition of this tally checks the computation. Independent gameplay evidence would require new observations.
