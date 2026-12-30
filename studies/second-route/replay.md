# Replay the five paths

## What the separate readers saw

1. Start at [the wording of the question](sealed/inputs.tsv). [Source observations and the proposed decisions](sealed/goals.tsv) share a row. Only the second group went to the evaluators. [Collection procedure](sealed/selection.md) · [Reading and access notes](sealed/reading.md).
2. [Literal and technical terms](queries.tsv) came from a fresh AI context. The [independent review](wording.md) used those fields, the question and the [first comparison’s wording](../first-route/questions.tsv). Review flags appear in [wording.tsv](wording.tsv). Technical terms accompanied the full literal wording, so a loss in the shorter list alone need not remove the information from D.
3. For A through D see [the rankings](automatic.tsv). Original display strings are in `localTitle` and `localText`. Every localized record mapped to an English key. For E see [the reading packet](requests.tsv), [frozen inventory](passages.tsv), [ordered choices](reader.tsv) and [selection notes](reader.md).
4. Match [method and rank](links.tsv) to each [neutral display](cards.tsv) and its [brief](briefs.tsv). For a route returning nothing, rank 0 is a placeholder and there is no card. Four automatic routes returned 324 results and the reader returned 67. Deduplication by exact displayed title and body **within each question** left 322 cards.
5. The two judges read questions in [forward](sand.tsv) and [reverse](fog.tsv) order. The [scores](scores.tsv) and [matrix](matrix.tsv) use the order sand then fog. `d3_exclusive` counts requests with an agreed direct **item** unique to that list. Another route might have a different accepted item for the same request. `disputed` counts entries where the two primary grades differ. Length is the sum of the English title and test in Unicode code points, with no separator. [Pairwise changes](paired.tsv) run from the first method to the second.
6. A different AI reader received only the briefs, wrote [demand.tsv](demand.tsv) and a [decision rule](demand.md), then graded the whole neutral deck. [Secondary scores](secondary.tsv) use `yes` for that reader alone and `all` for agreement with both original D judgments on the same item. [Reach](reach.tsv) shows the first qualifying item by list.

## Run the audit

Python 3.10+ from the repository root. No third-party packages, network access or model calls.

```sh
python -B -S studies/second-route/sealed/check.py
python -B -S studies/second-route/check.py
python -B -S studies/second-route/analysis.py
python -B -S studies/second-route/scrutiny.py
```

The checks reconstruct the search inputs, group order, item numbers, empty lists, scoreboards and the figure from saved data. They do not regenerate translations or grades or prove that an interpretation of an external source is correct.

With Node 22, replay the two installed indexes and use the archived passages. No install step is needed.

```sh
node studies/second-route/dry.mjs
node studies/second-route/collect.mjs
```

To compare the **exact** guide extraction or replay independently of future catalog changes, make a separate working copy at [the method freeze](https://github.com/dlcksghl159/realism-lab/tree/1c56f79caaad4bfa0df3f58e2599fc917c347620). Copy only the final `studies/second-route` into that copy, leaving the frozen skill intact. Run the two commands above and `node studies/second-route/prepare.mjs`. No historical guide needs to replace an installed skill.

## Collection and review limits

The [original reading log](sealed/reading.md) records the collector's access. A separate editorial check reopened the 27 cited addresses. For N07, N10, N11, N16, N20, N22 and N27 that second pass could read indexed excerpts from the original discussions but direct opens were unavailable. Treat these as partial corroboration. Publication settings, linked images, replies, fixes and current game behavior were not verified by running the games. The releases and machines in the questions differ.

The revision history preserves [the method before collection was opened](https://github.com/dlcksghl159/realism-lab/commit/1c56f79caaad4bfa0df3f58e2599fc917c347620), [the wording before ranking](https://github.com/dlcksghl159/realism-lab/commit/27b20eb2acabb2e2ba1ea01a7fd94d09b1daa839) and [the primary scores with secondary requirements before the third grading pass](https://github.com/dlcksghl159/realism-lab/commit/e9c8fd7d1d9e534d41579b3c14d90964ef0c5154). The extra critic had no access to the method sheets, initial ratings or the article naming the suspected weak match.
