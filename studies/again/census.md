# How far off were the projections?

This extension follows the [first 141 readings](README.md). Both catalogues produced 11 leads in 24 sampled names outside the lists with at least one match and 7 leads in 12 with no match. Under the [original weights](totals.tsv), the estimates of confirmed leads outside are **55⅓ for Godot and 53 7/12 for Defold**. Their per-catalogue sampling bands for the outside count are 31–90 and 32–79. We have not fetched the remaining projects' scripts for this study.

The names left out are public and few enough to read. We would like to check three different sources of error. A sample may give the wrong impression. A second pair of readers may disagree. A successful search may find the very same method several times.

## Keep the first judgments

Freeze the first sample, the rule, the [packet limits](reading.md), all rankings and the original estimates. No retuning in this extension. Combine the first readings with two fresh, independent AI readings of every **remaining** directory. There are 70 in Godot and 76 in Defold. Never change a previous label after seeing new votes.

1. Prepare the same numbered texts with the same file and character limits. Hide which cases have been read. Add 18 repetitions in each catalogue, the first 18 previously read IDs ordered by `fingerprint("repeat", id)` from [frame.py](frame.py). Also add every unresolved case outside those 18 as a separate challenge.
2. Use new keys and new reading orders. Use separate AI contexts for the two votes. If the material is too long, divide the order into consecutive blocks and start further fresh contexts. Give each reader only the [rule](reading.md), output format, assigned order and corresponding packets. Cite source locations. Use a dash when no script exists. Save all votes.
3. For the new cases, Y needs two yes votes. N needs two no votes. Anything else is uncertain. A missing source remains uncertain unless the rest supports a complete positive. As before, the unit is a directory where a meaningful second activation can be tested. Use the old label in the combined count for repetitions. Compare panels separately on the 18 repetitions and the extra hard cases. Repetition can expose instability even when two readers in one panel agree.
4. Compare the outside count with its first estimate, sampling band and logical range. Report the full observed fraction of leads outside, plus the range allowing every unresolved case to change. The time and reviewers can differ between groups. The complete collection of judgments is a check of this exercise, not ground truth about the projects or players.

## What would happen to the recommendation?

The primary shortlist rule stays fixed. For the three 15-project budgets, give the range across **all** ties at the boundary. Report the expected number of confirmed leads when drawing uniformly among the tied names. Compare that expectation with 15 drawn uniformly from the full collection. Show unresolved labels separately. Keep results by engine. Learning the true outcomes of untried tie choices cannot turn those choices into an advance search strategy.

## How many different opportunities did we find?

A directory may carry the same camera script as another one. As a sensitivity check, join confirmed projects when at least one script has identical decoded text (normalized newlines, UTF-8 BOM removed) of at least 120 characters, and that script receives a line citation from **both** voters in each project. Require identical complete script text, independent of its filename. Use transitive components and make the groups inspectable. Count components reached in each original list and in their union. A group is missed by the union only if all of it lies outside. Keep singleton projects.

This can combine genuinely different uses of shared code. It can leave near copies separate too. A script component is not a count of distinct techniques. We chose this sensitivity check after seeing several very similar camera descriptions in the first sample.

## How this could change the skill

We already intend to test the first two misses and preserve the disputed readings. A tighter count may change how often we suggest opening directories outside a shortlist. We will look for a practical exception to the first results among the new cases. We will not declare a new winning search based on the outcomes used to create it.
