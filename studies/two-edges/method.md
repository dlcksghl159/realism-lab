# Counting reports and predicting the next block

[Results](README.md) · [Plan on main before counting](https://github.com/dlcksghl159/realism-lab/blob/5c79949a3e5a3268e4363059f7d845c25235222c/studies/two-edges/before.md) · [Authors' archive](https://osf.io/3jngc/) · [Paper](https://pubmed.ncbi.nlm.nih.gov/30475053/)

The group result was public when we chose the question. This is a new reading of two existing experiments. The prediction error is calculated on responses withheld from each forecast in those experiments. We collected no new player reports.

## Inputs

Use Python 3.10+ from the root of the repository.

```sh
python -B -S studies/two-edges/check.py
python -B -S studies/two-edges/recount.py --verify
```

The first command works offline. It checks aggregate arithmetic, a synthetic response reversal, missing and repeated trials, a malformed answer, a wrong condition count and the diagram. The second fetches two archives from OSF, checks their sizes and SHA-256 digests, parses the response files in memory and compares every output. It writes no study data. To generate the aggregate tables again, use `--write` in place of `--verify`, then run [figure.py](figure.py).

| Experiment | Response files | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| [1](https://osf.io/download/7exp3/) | 24 | 169058 | `15d896c86aaa8c240674f12aa870c4ffeaec2b87a3f96351d0f15be7ea9815e5` |
| [4](https://osf.io/download/nr38a/) | 24 | 179089 | `a0507550081bce4084e7e3ac1f77dcf9373f1bb4b8c804a7540d90af783a14a0` |

We read the original [task files for Experiment 1](https://osf.io/download/w39qz/) and [Experiment 4](https://osf.io/download/gp8cf/) and checked the response mapping against the analysis. The task uses `a` for bounce and `v` for stream. The [manuscript](https://bpb-us-e1.wpmucdn.com/sites.northwestern.edu/dist/a/1711/files/2025/04/2018_Meyerhoff-Beep.pdf#page=10) describes a 440 Hz tone without an onset ramp. Here the labels describe the programmed conditions near overlap. No recording of the output device is available to us.

| Condition | 1 | 4 | Meaning around full overlap |
| --- | ---: | ---: | --- |
| silent | 0 | 0 | No tone |
| steady | 5 | 5 | Continuous tone |
| gap | 6 | 51 | A 100 ms interruption |
| tone | 1 | 41 | A 100 ms tone |
| on | 7 | — | Tone starts at overlap and continues |
| off | 8 | — | Tone ends at overlap |
| long_gap | — | 54 | A 400 ms interruption ending at overlap |
| long_tone | — | 44 | A 400 ms tone ending at overlap |

Only `block`, `trial`, `transient` and `answer` enter the computation. Each file has positions 0–23 once per block in blocks 0–10, with four answers per sound in each block. Both experiments had **zero** missing or duplicate positions, duplicate file contents, unrecognized sounds, unusable answers or excluded files. We removed 576 practice responses per experiment. That leaves 5,760 per experiment, 40 per listener per condition. Equal listener weighting coincides with pooling within each condition here. The samples in the two experiments are distinct.

## Differences

For each listener, subtract bounce counts **within** their file and multiply by 100/40. In [changes.tsv](changes.tsv) the four contrasts are gap minus steady, gap minus silent, tone minus silent and the first minus the third. The omission bounds remove one listener at a time. For a descriptive interval draw 24 complete listener records with replacement, 10,000 times. Use the same draw for all four contrasts. Use sorted files, Python `Random(152 + experiment)` and `randrange(24)`. Interpolate each percentile linearly at zero-based index `p × 9999`. Rounding comes last. The [sign table](joint.tsv) preserves zero. A difference of one report moves a person's contrast by 2.5 points.

## Predictions

Predict the held-out difference in gap and steady bounce rates, in percentage points. For an example, suppose a listener gave 12 and 6 bounce answers in the first 20 short-tone and silent trials respectively. Their tone forecast is +30. A later gap score of 11/20 against 7/20 steady gives a target of +20 and an absolute error of 10. A change of one report is now worth 5 points.

- `later` uses blocks 1–5 to predict 6–10. `even` uses odd blocks to predict even ones. The second split can include predictors from after a target trial. It checks sensitivity to block order and reuses the same people.
- `others` uses the training gap contrast for the 23 other listeners in the same experiment. Exclude the target listener from each average. The zero prediction assumes the gap makes no difference.
- [predict.tsv](predict.tsv) reports mean absolute error across 24 listeners. Subtract each alternative's absolute error from tone's before averaging. A negative difference favors tone. Ties use exact fractions. Omission bounds keep forecasts fixed and remove one evaluation item at a time. No training-set uncertainty is included in those bounds.

A separate reading of the archives with a second parser, rational arithmetic and an independent percentile implementation agreed on counts, contrasts and error summaries. The online check replays [the published implementation](recount.py). Both readings depend on the original tasks and coding. No listener traces are included.
