# Which repair would survive one screenshot?

We want to decide where to spend one more engineering test when many consecutive samples look similar. A [film seek](../threshold/film/plan.md) raised a trap. First and last missed all eight wrong shots. Middle found all eight, but the checks deliberately bracketed cuts.

We know the earlier studies, including the intentional defects. This is a new comparison on **existing fixtures**. We picked the tasks from their plans, table headers, case names and input code. We are posting this scoring plan before computing the cross-task comparison. None of these frequencies estimates how often players encounter a problem.

## What the reviewer has

The reviewer knows the script, intended actions, event order and scheduled draws. The budget is for opening synchronized samples of the result, including game state when present. This is more information than a screenshot alone. Use all the agreed rows to form the reference list. For each issue, count an affected case once, no matter how long it persisted. A case can have several issues. Keep the full set tied for the most cases. Zero observed issues means **no lead**. Report missed case–issue pairs even if the lead survives. An opportunity the reviewer never opened is unknown.

For each task compare opening just the first, middle or last row with the full list. Also enumerate every common position for a one-row budget. Compare three equally spaced checks including the ends with three picked from the script. Use the same samples for all issues in each case. With no rows missing, also report the best and worst recovery among all three-position subsets after looking. Do not recommend that hindsight choice as a general rule.

## Boat controls

Use [the two browser key traces](../rowing/plan.md), one case per file, input and rule. Review steps **10–40** inclusive, including the no-press control. Pool the cases, then separate the two files. The window ends at the gate. Audit later steps through 56 separately for late activation.

- **Steering.** Applied movement differs from eight times the commanded axis. Exclude the burst bonus. A stationary sample and a reversal matter.
- **Activation.** Require one burst at the first eligible step from 32. Use a fresh non-repeat press for the primary reading, even if it occurs during a release and press in the same interval. Score once more allowing a continuing hold. Reconstruct eligibility from delivered transitions for both. Flag any extra, missing or mistimed consumption at the mismatched step. These tests include rules written for another contract.
- **Denial signal.** After the initial denied press at 10, require the flag on the **first new drawing** at or after denial. An old drawing held during omitted draws is no opportunity. Count a later flag separately if the first one is missing. The no-press control owes no denial.

Pick 14 for the forced reversal, 32 for readiness and the first new drawing from 10 for the response. If two coincide use the independent press at 37 as the spare. Compare to 10, 25 and 40. Report the number of new drawings and whether any check inspected an old drawing. Pixel flags are observations on a page. Simulation samples are spaced 50 ms apart. Neither measures physical display time.

## Arriving on a pier

Use [the landing traces](../landfall/plan.md). Take every `jump` and `aim` case in `frames.tsv`. Report `loaded.tsv` separately. One case per scene and mode, ticks **0–24**. The target is +60° for the former, −170° for the latter. Leave ordinary pivots, branch crossings, refused moves and wing preservation outside the heading and position comparison.

- **Actor.** Wrapped actor yaw differs from target by more than 1°.
- **Visible facing.** Presented breast misses by more than 1° while actor yaw passes on that tick.
- **Position.** Presented horizontal position misses by more than 1 cm.

Inspect 0 for the arrival, 1 for the old aim writer and 12 for peak lead. Compare to 0, 12 and 24. These authored transformations include a deliberate first-frame trap.

## Text on a moving sign

Use [flat and turned signs](../caret/plan.md) separately. One case per view, motion condition and device scale. Order **start, move, inside, scroll, hold**. Use the original 0.5 CSS pixel cutoff on visible cursor samples. Score five candidate methods as five separate issues, `cached`, `end`, `interpolate`, `project` and `backing`. Keep omitted and clipped candidate strips outside this comparison. Inspect move, inside and scroll against start, inside and hold. If a five-step sequence cannot be reconstructed, report the gap.

## What might change our advice?

If any representative recovers the same leads everywhere, check how many cases it still misses. If the three event checks lose cases relative to even spacing, show the loss. Either way look at an issue where an early detection does not explain what caused it. Keep full traces when they are cheap. A shorter manual review should be judged by what it would change.
