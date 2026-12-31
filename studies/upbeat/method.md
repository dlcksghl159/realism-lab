# Checking the jump ratings

[Read the result](README.md) · [Plan](before.md) · [Source study](https://doi.org/10.1098/rsos.251351) · [Public data](https://doi.org/10.6084/m9.figshare.31078738.v1)

## What did we read?

Takumi Yokosaka, Yusuke Ujitoko and Takahiro Kawabe (2026), *Asymmetric playback speeds for ascent and descent phases produce natural jump impressions*, Royal Society Open Science 13, 251351. Sections 2.3–2.5 describe the task, figure 4 shows the fitted results. Our [two grids](apex.svg) and summary tables are new reductions of the linked ratings, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We used no motion files or video.

Follow file names in [the collection](https://doi.org/10.6084/m9.figshare.c.8245915). Item 31078738 v1, titled as sample videos, actually points to `rsos251351_si_003.xlsx`, file 61057954. The item named for ratings pointed to an MP4 when checked. The checker uses the pinned [workbook](https://ndownloader.figshare.com/files/61057954), 229,919 bytes. It verifies SHA-256 before opening the file in memory.

Both sheets have columns `Tascent` and `Tdescent`. The other column labels run from p1 to p130 and p131 to p256. The authors tested different groups. Each rating lies in [0, 1]. Multiply by 100 for points. All 20,736 entries were present. The XML stores one speed label as 2.0099999999999998, which we map to the paper's 2.01. We leave rating decimals alone, including near ties.

Five source motions lasted between 0.76 and 1.11 seconds. The split at the peak of the head need not coincide with the maximum height of the feet or center of mass. The workbook does not identify which source motion produced a particular score or its duration on either side of that split. The authors varied playback and kept jump height fixed. The observer saw a repeated presentation before responding. We know neither the number of viewings nor how it felt to control the jump.

## Recreate a comparison

Choose two different playback multipliers `l < h` in [cells.tsv](cells.tsv). Compare (up, down) = (h, l) with (l, h) in the same participant column. We call those **U** and **D**. Use **N** at (b, b) where b is the intervening level if exactly one exists. Our primary b is 1.00. We compare settings without fitting a distribution or gathering new ratings.

- [pairs.tsv](pairs.tsv) gives 36 mirror comparisons per group plus 14 against the equal-rate conditions. UD measures U minus D in points. UN and DN use N as the reference. The median is taken after subtracting within a column. A zero difference is a tie. The two omit columns show the extreme mean differences after deleting each column in turn.
- [ranks.tsv](ranks.tsv) preserves the joint orderings of all three ratings for each of the seven interior levels. `N>U=D` means an unchanged rate led two tied alternatives. At b = 1 for the intact figure, 32 columns show N above U above D, 24 show N above D above U, and three show N above U and D tied. Summing gives the 59 for which both edits trail N.
- [timing.tsv](timing.tsv) groups the [clock calculations](ticks.tsv). `label` uses the workbook rates. `exp` uses the study's exponential formula before rounding the rates. `error` counts ticks relative to the baseline landing. For the fixed landing, round the rescaled apex, then subtract it from the total. The shape and timing of the source pose between these anchors are separate problems.

## What could change the reading?

For U versus D with the intact figure, omitting any one column gives a mean of +6.46 to +7.57. For U versus N the range is −3.24 to −2.34. The sign of each comparison stays the same, including in the other group. That check covers the available ratings only.

The authors recruited 150 viewers per group and excluded 20 and 24 after comparing model fits with shuffled data. The files match the retained counts. We cannot apply a different exclusion rule to the unseen ratings. For the bounds in `all_low` and `all_high` give every missing column a difference of −100 or +100, add to the observed sum and divide by 150. Each of the six primary intervals spans zero. These are worst cases. They say nothing about which missing scores are likely.

After seeing the primary results we allowed ties within 0.000001, 1 or 5 points, inclusive. [The balance](close.tsv) still favors the same side of each primary comparison. Elsewhere the mean and the vote can disagree. Center b on 1.19 and use its neighbors 1.00 and 1.42. In the intact group U leads D by 2.24 on average, but 62 favor U, 64 favor D and four tie.

At equal starting phase lengths, swapping rates gives equal total durations. That says nothing about equality to the original duration. With a 1:2 starting split, swapping rates can change that total even before rounding. The modeled game clock never supplies new scores.

## Reproduce

Run with Python 3.10 or later from the repository root.

```sh
python -B -S studies/upbeat/check.py
python -B -S studies/upbeat/check.py --source online
```

The [offline pass](check.py) checks the mean and ordering identities, cell coverage, omission and missing-data arithmetic, regenerated chart and timing decisions. It cannot verify individual differences or medians against the missing workbook. The second command reads the source and reconstructs all four rating tables with [decimal arithmetic](prepare.py). A local path can replace `online`. Add `--write` to regenerate the files. [The clock](ticks.py) and [chart](picture.py) use the standard library.
