# How to count a match

This supplement fixes the mechanics of [the plan](plan.md) before we open the eighteen evaluation requests. We tested successive versions on the twelve examples from [Doors](../doors/). Some of the 33 new tests were written **for** those examples. A good result there verifies the route and says little about any other request.

## Runs and pool

For each request pass the supplied search words unchanged to three methods in the specified edition. Repeat with the original sentence as a separate analysis. Take the first three results in the method's own order. The title and the first instruction are what a creator gets to read.

1. Use `notes.find` with no extra filters or optional partial results.
2. Use the prompt tab of `guide.html`. Match the same fields, including numbers, translated chapter and Korean initials. Preserve the index order.
3. Use `start.mjs`, with the 33 tests, 90 prompts, 61 guide summaries and 1,000 notes available.

Also run the third method without its 33 new tests to examine the value of new content. This variant recalculates term frequencies. It cannot decide the main comparison. Do not inject the expected answer into the results of any method.

Pool the two query lengths and four methods per case. Present a title and test once per case even if several routes found it. Shuffle with an explicit seed. Ask two separate AI readers to work independently. Give them the request, minimal need, observation and counterexample from the frozen task. Withhold destination, authorship, route, rank and keywords. The tone of a prompt may still reveal its purpose. Do not ask the readers to open any guide.

## Judgment

- **D · Direct.** Names a concrete change or inspection and a diagnostic observation that bears on the requested decision, even if another step would still be useful.
- **P · Partial.** Offers a relevant component or analogy but leaves the reader to invent the decisive test.
- **X · Off target.** Does not address the requested problem or would steer the reader toward a different task.

For the main count require two D ratings for a direct test and two X ratings for a wholly misleading result. Report other combinations, plus the totals under either reader alone. An empty result is a miss with no first recommendation. Compare the set of cases with a direct test at ranks 1–3 to the **union** served by either original method at 1–3. Count all eighteen cases. Use the **smaller** of the two baseline counts of X/X at rank one for the misleading-result condition. A method that stays silent has an advantage there, so also show its coverage.

Keep each reader's rationale. Review every disagreement for what the test still misses. Do not tune this version again after opening the new tasks. A future change needs another sample.

This is a small editorial comparison. [TREC’s evaluation description](https://trec.nist.gov/howto.html) separates requests, retrieved items and relevance judgments. [NIST’s work on pooling bias](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=51236) gives a reason to avoid estimating how many useful items remain outside the pool. We measure help in the first three results only.
