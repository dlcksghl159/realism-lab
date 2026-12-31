# When the camera catches a crest

**Freeze the camera before changing the wave direction.** Among the cases clear at both speeds, 20 moving views gave leftward fine detail and rightward broad crests. With the view held still, both ran right. In two other cases the same reversal survived both views.

These are modelled directions of height change on a strip. We used [NOAA/NDBC measurements](41002-sources.tsv) at South Hatteras to set the weights. The cameras and water surfaces are a game exercise. It measures no human judgement and has no use in marine prediction.

[Original plan](before.md) · [Prior knowledge](search.md) · [First failure and numerical addendum](grid.md)

## What the motion test kept

Each pair reads from fine to broad, with blur widths of 2 m then 12 m. L means left and R means right. A weak pair fell inside the sign margin on at least one scale.

| Fixed view | Moving LL | Moving LR | Moving RL | Moving RR | Moving weak |
| --- | ---: | ---: | ---: | ---: | ---: |
| LL | 606 | 0 | 0 | 0 | 0 |
| LR | 3 | 2 | 0 | 0 | 11 |
| RL | 94 | 0 | 0 | 0 | 10 |
| RR | 20 | 20 | 0 | 79 | 314 |

The table starts with 1,159 clear fixed pairs. Among the 824 also clear at +7 m/s, tracking introduced 20 reversals, erased 97, retained two and left 705 without one. The new reversals spanned 19 dates in nine months. Moving right subtracts a nonnegative term from this score, so clear leftward motion can only become more leftward or stay the same.

The [five tables](41002-audit.tsv) matched all 365 dates in 2023. Four bearings per date gave 1,460 scheduled pairs. None were unknown or below the height floor. There were 301 weak pairs at rest and 401 during travel, including 66 weak in both. Six further moving reversals had a weak fixed reading. These repeated views share the same sea on a given date.

## What a second heading bought

The fixed view reversed on **120 pairs spanning 83 dates** in all twelve months. The split at 0.125 Hz cut errors from 167 to 132 out of 1,159. It fixed 42 cases and broke seven. That improves the error rate by 3.02 percentage points.

Yet the split recovered **36 of 120** reversals exactly, below the required half. Among the 84 missed reversals, 56 predictions were weak and 28 pointed the same way at both scales. The split introduced no false reversals in this primary comparison. It failed the [rule for changing the game](before.md#decide-what-to-change).

| Setting | Clear fixed | One group errors | Two group errors | Reversals recovered | Clear at both speeds | Reversals gained / lost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Primary | 1,159 | 167 | 132 | 36 / 120 | 824 | 20 / 97 |
| Blur widths 3 and 9 m | 1,169 | 121 | 100 | 10 / 40 | 837 | 3 / 38 |
| Sign margin 0.20 | 927 | 94 | 84 | 10 / 48 | 559 | 1 / 22 |

Changing the blur introduced one false reversal in the split. Camera gains met the Atlantic recurrence threshold only in the primary comparison. The [Pacific holdout](before.md#freeze-the-sample) remained unopened when these results were recorded.

[All counts](41002-counts.tsv) · [Sign combinations](41002-pairs.tsv), with a dot for each weak sign

## Replay

The [original strip](strip.tsv) failed one of eight continuous comparisons. On the [one planned refinement](refined.tsv) the largest normalised gap fell from 0.0103343 to 0.0025878. Both grids passed the separate discrete calculation. That allowed the Atlantic study to proceed.

Run the following here with Python 3.10 or later. The first command works offline using the [selected observations](41002-extract.tsv). Each date lists candidate times, the chosen observation and five groups of 46 values in ascending frequency. The second command fetches any missing annual tables into `.local/swell/41002` at the repository root and repeats the selection. Use `--annual` in place of `--fetch` to use a local cache only.

```sh
python -B -S check.py 41002
python -B -S check.py 41002 --fetch
```

A separate calculation from the original files used east and north components and weights proportional to variance times frequency cubed. All 17,520 ordered sign pairs agreed across the four outputs and three settings. The [alternate calculation](vectors.py) repeats this check on the extract.

[Acquisition](archive.py) · [Calculations](signal_math.py) · [Comparison](comparison.py) · [Verification](check.py)
