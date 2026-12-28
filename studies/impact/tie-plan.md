# The same contact before and after a guard

This follow-up comes after the [rule panel](window-plan.md). A defence boundary placed at analytic first entry left all 3,014 split queries undecided, even on the second pass. The clock did not have enough information on the left of the boundary. The earlier approach remains useful if the defender actually changes shape.

Suppose instead that the hurt region stays exactly the same and guard, once raised, remains up. Only the response changes. Query the contact once across the full swing, then classify it against the start of guard. Keep first-entry uncertainty until the comparison.

## Test

Use the same 3,014 eligible hits. Move guard to the exact analytic entry and to either side by **1 ms, 0.1 ms, 0.01 ms, 0.001 ms, 100 ns, 10 ns, 1 ns and 0.1 ns**. The smallest shifts probe numerical behavior. They do not represent the precision of a human input device. A guard that starts earlier or at the exact time wins. A guard that starts later loses.

- **Strict.** Use the default rotating query. If a confirmed first-entry bracket ends before guard, deal damage. If it begins at or after guard, parry. Otherwise report an undecided result.
- **Witness.** Use the upper witness of the same query as the event time, even when both responses remain possible.
- **Narrow ties.** Begin with the default bracket. When it straddles the opening and is wider than an explicit tie limit, query again at a tolerance of half the limit, up to 1,024 samples. For a remaining straddle within the limit, grant the parry and mark that decision as a tie. Test limits of **1 microsecond** and **1 nanosecond** separately. An unresolved query without a witness never becomes a parry.

Report wrong decisions, unresolved results, tie grants and a second query per offset. Report average sampled poses including both passes. Inspect individual errors by their distance from the boundary. The Python reader will check saved first-entry brackets against the independent polar construction at a finer unit than the earlier integer-nanosecond report.

Recommend an opt-in tie grant only if there are no unmarked wrong decisions, all grants are within the declared limit, and all separated cases at least 0.01 ms apart are correct. Compare against the recorded split scheme at ±0.1 ms and exact equality. An input grace period is a separate design choice.
