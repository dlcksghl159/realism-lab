# From two timestamps to pictures

## Scope

The [paper](https://doi.org/10.1038/sdata.2014.47) describes 3,936 grasp and lift trials and explains that one weight series per participant was withheld from the non-EEG record. We use the 3,528 rows in the twelve public `AllLifts` summaries in the [WAY-EEG-GAL collection](https://doi.org/10.6084/m9.figshare.c.988376.v2). We do not fill the difference, assume that it is random or use physiological recordings. [The earlier grasp study](https://www.cns.nyu.edu/~david/courses/sm12/Readings/Westling1987.pdf#page=3) motivated the question. Its figure contributes no timing values.

[Our plan](https://github.com/dlcksghl159/realism-lab/blob/87aa3ac01f6ab469a88a6cbecd11e5831fc92e33/studies/spool/fingers/before.md) followed a directory and schema check. We saw pooled counts and inspected individual file summaries during implementation. We added a sensitivity check that excludes first releases labeled exactly at support. The two ways of removing a sample from the one-finger state clarify an ambiguity in the plan. Both are reported.

## What was retained

[archives.tsv](archives.tsv) gives article and file IDs, version, archive length and SHA-256 of each extracted **member**. For example, [the first article](https://api.figshare.com/v2/articles/1185502/versions/1) identifies the relevant archive and the CC0 license. The program reads only a bounded tail of each ZIP, a file header and the named member. It checks the returned ranges, ZIP integrity for that member and the saved digest. A failure stops the run. All twelve succeeded. We kept no recording or trial table here.

[labels.py](labels.py) reads the five named fields, rounding each timestamp in seconds to the nearest integer microsecond, halves away from zero. We require a finite positive replacement time and two finite positive release times. Let E be the earlier release minus replacement and L the later minus replacement. Require E ≥ 0. Equal times stay in. Every row passed. No label lay off the 2 ms grid. Keeping negative intervals as misses would change nothing. The largest L was 862 ms. The check removing intervals over one second has the same result. Every `tBothReleased` matched the later time within 1 µs and `Dur_Release` matched L within the same tolerance.

The [authors' MATLAB code](https://github.com/luciw/way-eeg-gal-utilities/blob/c81320ab5da20de83b09ec62167200abdcf8c88c/Utilities/WEEG_FindEvents.m#L390-L404) uses the end of a run of force changes past its criterion, starting the search at replacement. This defines what a release label means here. [audit.tsv](audit.tsv) counts 1,020 index-first, 2,301 thumb-first and 207 simultaneous labels. E = 0 occurs 106 times and L = 0 eight times. [intervals.tsv](intervals.tsv) gives three **separate distributions** for E, L and L−E in microseconds.

## Does the difference survive a change of sample?

Divide the successes in each file by the eligible count in that file. Average these twelve fractions. In the complete set pooling gives the same result because the file sizes match. At 100 ms the difference between endpoints adds 15.73 percentage points. It varies from 2.72 to 24.83 points across files. Dropping one file at a time gives gains of 14.90–16.91 points. Here are the other checks for that threshold.

| Sample | Lifts | Early, equal weight | Late, equal weight | Pooled early / late |
| --- | ---: | ---: | ---: | ---: |
| All | 3,528 | 65.79% | 81.52% | 2,321 / 2,876 |
| Omit ties | 3,321 | 65.74% | 82.52% | 2,188 / 2,743 |
| Omit E = 0 | 3,422 | 67.58% | 82.94% | 2,321 / 2,843 |

[thresholds.tsv](thresholds.tsv) includes the range and leave-one-file-out values for every cutoff. `extra` counts cases where E falls short and L reaches the requested duration. `flips` counts files in which this changes the half-or-more decision. The rows describe recorded lifts with repeated observations of the same people. They are unsuitable for treating the 3,528 trials as independent people.

## The exact boundary

For display rate f, phase index p = 0…7 and integer k ≥ 0, draw at `(k + p/8)/f` seconds from support. Use [0, E) for both fingers, [0, L) for at least one and [E, L) for just one. We count **sample instants**. There is no model of screen persistence, blending or a viewer. For endpoint t in microseconds,

```text
count(t) = max(0, ceil((8 f t − 1,000,000 p) / 8,000,000))
```

The one-finger count is `count(L) − count(E)` within each trial. It depends on both endpoints. The duration alone is insufficient. To remove the first draw of support, reduce that count by one only if `count(E) = 0` and `count(L) > 0`. To remove the first draw of that particular pose, reduce any positive one-finger count by one.

| Rate | Need | Both, all draws | Both, skip first | Any, all draws | Any, skip first |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 30 Hz | 3 | 2,341–2,441 | 2,148–2,315 | 2,899–2,989 | 2,726–2,869 |
| 60 Hz | 6 | 2,333–2,390 | 2,246–2,315 | 2,886–2,941 | 2,798–2,869 |
| 120 Hz | 12 | 2,321–2,359 | 2,283–2,315 | 2,876–2,914 | 2,828–2,869 |

[draws.tsv](draws.tsv) contains four histograms for each phase and rate. `alone` is the one-finger state. `trailing` is what remains of that state if the first support draw is omitted. [phases.tsv](phases.tsv) compares the first and last phase with the full range for at least one sample and the longer counts. Divide each count by 3,528 for a fraction. `omit = 1` removes the first sample of the named state. For `trailing` the loss is already included.

## Repeat the run

From the repository root with Python 3.10 or later, check the tables offline using only the standard library.

```sh
python -B -S -X utf8 studies/spool/fingers/check.py
```

The offline check walks a second clock to rebuild both contact histograms from [the marginals](intervals.tsv). It checks arithmetic, digests and feasible bounds on the one-finger histograms and file summaries. It cannot recover individual pairings, release order or file membership. For those, compare all records with the source again using SciPy and an internet connection or a local directory of the twelve unmodified MAT files.

```sh
python -B -X utf8 studies/spool/fingers/reduce.py --source online
python -B -X utf8 studies/spool/fingers/reduce.py --source /path/to/summaries
```

These commands compare without writing. `reduce.py --source online --write` replaces the source-derived aggregates. `check.py --redraw` rebuilds the phase ranges and illustration from the expected tables.
