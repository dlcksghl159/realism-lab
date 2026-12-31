# Candidate collection

An AI collector screened these public Godot reports on 2026-12-31 UTC under the [published selection plan](../before.md#choose-the-work-before-searching-the-skill). The collector had no exposure to the skill or lookup results during selection. [Proposals](proposals.tsv) preserve each first-reader decision, including proposals later declined. They describe what reporters observed. No game was run.

## Search and order

The first collection ran from 06h38m57s to 06h39m02s UTC using the [GitHub issue search API](https://docs.github.com/en/rest/search/search#search-issues-and-pull-requests). The query used the topics in the table's order.

```text
repo:godotengine/godot is:issue label:bug label:confirmed label:topic:TOPIC created:2025-01-01..2025-12-31
sort=created order=asc per_page=100
```

| Topic | API total | Results by page | Earlier topic | Unique | Masked in full order | Positions screened | Masked in screen | Excluded in screen | Proposed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2d | 34 | 34 | 0 | 34 | 6 | 7 | 1 | 3 | 3 |
| 3d | 110 | 100 + 10 | 0 | 110 | 16 | 12 | 3 | 5 | 4 |
| gui | 75 | 75 | 3 | 72 | 11 | 8 | 3 | 2 | 3 |
| Total | 219 | 219 | 3 | 216 | 33 | 27 | 7 | 10 | 10 |

All four pages reported complete results. Page totals agreed with the number of distinct IDs in each topic. No retries were needed. [The ordered lists](order.tsv) sort each topic by creation instant and then issue number. The earliest topic owns each shared ID. Positions start at one. Masked positions count toward the screen limit and carry only a topic, position and mask. Labels and report text can change after collection.

The overlap check scanned 122 Markdown and TSV files under lookup, doors, first-route, find-it, second-route, player-questions and route-test in the studies directory. The exact pattern `godotengine/godot/issues/(\d+)` returned zero issue IDs. This check covers only references written in that form.

## First screening

The collector filtered titles and labels before reading initial report prose, stopping on any safety flag. The screen used no comments, code examples, media, projects or builds. Within the first 24 unique positions in each topic, screening stopped at the third proposal.

Each proposal needs a named visible target in a game scene or interface, a reported failure and a working comparison on that same target. The reader took the first applicable target, first failure and first explicit working comparison in prose order. A combination of settings can define a situation. Each observation can be answered yes or no. The screen excluded close repeats of an accepted target and trigger. No prior test was required.

| Code | Meaning |
| --- | --- |
| Y | Proposed for second reading |
| M | Masked position |
| D | Assigned to an earlier topic |
| U | Outside the screened positions |
| E | Editor activity only |
| V | No stated visible game response |
| I | The prose leaves the visual difference unclear without media |
| W | No explicit working comparison for this target in the prose |

The second reader must agree on both eligibility and the observation. After a disagreement, continue in the same order within the cap and record the decision separately.

## Continued screening on 2026-12-31 UTC

The second reader declined 3D position 8 (issue 101711). The original proposal remains in the first-reader count. Screening continued from 3D position 11 in the frozen order and stopped at the next proposal, position 12 (issue 101857). The table includes both rounds.

## Frozen roster

The [second reader](screen2.tsv) agreed on all the other proposals including the replacement. Retain these nine issue numbers in topic and creation order. Each will supply one matched pair of tasks. Keep all ten decisions for auditing the disagreement.

| Topic | Earlier | Middle | Later |
| --- | --- | --- | --- |
| 2D | 101312 | 101686 | 102025 |
| 3D | 101589 | 101823 | 101857 |
| GUI | 101357 | 101963 | 102656 |
