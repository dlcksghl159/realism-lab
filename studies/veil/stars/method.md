# Checking the distance comparison

[Study question and results](README.md) · [Plan published before the calculation](https://github.com/dlcksghl159/realism-lab/blob/edd73b58269c651747e865488ebbe1985f7533a8/studies/veil/stars/before.md)

## Which records are here?

[Bansal, McManus and Harris](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0333039) describe 18 participants and 1,152 observations before exclusions in Experiment 4. The stated factors give 108 combinations per person. The public [density folder at c9a4acd](https://github.com/ambikabansal/Virtual-Environments/tree/c9a4acd6acf976178a270b2bbef4b616498a1772/Data_Density) has 17 distinct CSV files and 2,348 rows, including 594 rows marked N. We cannot reconcile these counts with the paper. Task 1 alone happens to have 1,152 rows if N is included. That coincidence does not identify the published sample. We cannot tell why files or observations might be absent.

We used the [stated task labels](https://github.com/ambikabansal/Virtual-Environments/blob/c9a4acd6acf976178a270b2bbef4b616498a1772/Density_analysis.R#L228) and the [explicit factor order and labels](https://github.com/ambikabansal/Virtual-Environments/blob/c9a4acd6acf976178a270b2bbef4b616498a1772/Density_analysis.R#L257-L263). L, M and D correspond to 10, 100 and 1,000. A [later plot](https://github.com/ambikabansal/Virtual-Environments/blob/c9a4acd6acf976178a270b2bbef4b616498a1772/Density_analysis.R#L303-L308) supplies a different label order. The commented [condition key](https://github.com/ambikabansal/Virtual-Environments/blob/c9a4acd6acf976178a270b2bbef4b616498a1772/Density_analysis.R#L791-L795) agrees with the first mapping. It associates N with absent optic flow. We set N aside. We used speeds 1, 5 and 10 as recorded in the files and stated in the paper. A commented annotation below that key lists a different value for speed 5.

After stripping spaces from condition codes there were **1,754** unique positive finite responses in the three levels, 82 fewer than 17 complete grids. Each file contributes at most one row for a combination of task, speed, density and distance. Fourteen files contain all combinations. Each is one unit for comparison. We do not infer task order or a missing person's response. The [ledger](ledger.tsv) and [cell counts](coverage.tsv) include the exclusions.

## Calculation

- `stop` is Move-To-Target. Gain `g` equals the remembered target's distance divided by the distance moved before stopping. `adjust` is Adjust-Target. Gain equals the adjusted distance divided by the simulated trip.
- `magnitude` is `abs(ln(g))`. An error factor of two gives about 0.693 in either direction. `signed` is `ln(g)`. A positive value means overestimation, though a difference of two positive values can have either sign. `gain_error` is `abs(g − 1)`. All three are unitless. Take these measures before averaging.
- At each speed (`1`, `5`, `10` m/s), subtract the second condition from the first within the same file, task and target distance. For example `ML` is M minus L. Average within file over distances (10, 15, 20, 25, 30, 40 m), then across files with equal weight. Never treat all 84 pairs in a complete comparison as independent observers.
- `complete` uses files containing both extremes across all tasks, speeds and distances for DL. Other pairs require all three levels. Here both rules select the same 14 files. `available` keeps every observed pair, letting the file count vary. `filtered` keeps all remaining pairs after the following sensitivity check.
- Follow two [rules from the original analysis](https://github.com/ambikabansal/Virtual-Environments/blob/c9a4acd6acf976178a270b2bbef4b616498a1772/Density_analysis.R#L130-L143) in the three retained levels. Remove 18 values with recorded response distance divided by speed below 0.5. For the marker task this ratio is **not a reaction time**. Then remove 110 values outside the interval from Q1 − 1.5 IQR to Q3 + 1.5 IQR in each task, speed, density and distance. Interpolate quartiles on sorted, zero-based positions `q(n−1)`. This leaves 1,626 values before pairing. We did not fit the authors’ mixed model.

## Reading the tables

[effects.tsv](effects.tsv) records the number of files and pairs, counts of negative, tied and positive file means, the overall mean, the median of file means, and the endpoints of two sensitivity ranges. For `min_file` and `max_file` leave out one file at a time. For `min_dist` and `max_dist` leave out one target distance across all files. Recompute weights on what remains. Absolute values below 10⁻¹² count as ties.

[switches.tsv](switches.tsv) computes the 10 m/s difference minus the 1 m/s difference over matching distances in the same files. For incomplete data, recompute both speeds on that intersection first. The last nine columns count changes of sign within files. The first letter is the slow result and the second is the fast result. `n`, `z` and `p` stand for negative, zero and positive.

These were planned descriptive checks. We knew the paper’s main findings and the design. We used the same files again to examine each speed and task. The middle speed is a check within these data. There was no independent holdout of participants.

## Reproduce

Use Python 3.10 or later from the repository root. The first command checks the recorded aggregates, formulas on invented cases and chart offline. The second retrieves the pinned public files into memory and compares every generated aggregate to nine decimal places.

```sh
python -B -S studies/veil/stars/check.py
python -B -S studies/veil/stars/aggregate.py --verify
```

The [reader](aggregate.py) uses a digest over sorted file digests and accepts only public CSVs matching the expected layout. It never executes the authors' scripts. Use `--write` instead of `--verify` to rebuild the tables, then run [figure.py](figure.py) to rebuild the SVG. The published article credits the authors under CC BY. We found no separate license on the linked repository. This project distributes original code, a new chart and numerical summaries. The source CSVs remain with the authors.
