# Replaying the measurements

[Back to the pennant](README.md) · [First plan](plan.md) · [After the panel](follow-up.md) · [After the display search](display-plan.md)

From the repository root, use one command at a time. No package installation, browser, GPU or network is needed. Both entry points are read-only and exit with an error on a failed check.

```sh
python -B -S studies/wake/limit/check.py
node studies/wake/limit/audit.mjs --pilot
node studies/wake/limit/audit.mjs --display
node studies/wake/limit/audit.mjs --panel
node studies/wake/limit/audit.mjs --grid
node studies/wake/limit/audit.mjs
```

- [Python 3.10+](check.py) checks consistency, recorded results, [figures](figures.py) and the analytic control. It [rebuilds](replay.py) the pilot mast using fixed-point inversion and recomputes A, B, R and F from the saved pins. It checks every recorded pair distance within 0.0001 mm. The independent spring run allows 0.003 mm RMS and 0.02 mm peak disagreement. This command uses the saved summaries for the larger sweeps.
- [Node 22](audit.mjs) imports Wake’s deck and the strand solver. The pilot option checks the detailed pilot, illustrated pose and one-mass control. The panel includes the input, refinement and display studies. Grid enumerates all 910 settings against R. Omitting the option checks every cell of all 14 tables. Rows and headers must agree. Absolute replay tolerance is 0.00001 in each field’s units, tightened to 10⁻¹¹ m for pin coordinates, 10⁻⁸ m for other coordinates and 10⁻⁸ s for interval endpoints.

## Reading the tables

Unless marked otherwise, distances are in **millimetres**. RMS uses squared Euclidean distances averaged over one eight-second loop after one warm-up loop. Index i refers to i/hz seconds, starting at zero. The initial free points extend along +X from the pin at rest spacing with zero velocity. The columns s, cross and hz give steepness percentage, crossing angle in degrees (0 disables crossing) and simulation ticks per second.

| Table | Contents |
| --- | --- |
| [panel](panel.tsv) | Pair distances, substep changes at two passes, pass changes from two to four, maximum absolute relative length changes in percent. Force integration rate in steps/s, first and last pair differences, shortest stage length and resolution check. |
| [scores](scores.tsv) | A, B, 2 × 3 and 3 × 2 RMS to R, F and T. Peak, XY-only and interpolated RMS for A and B. Margin, signed projection toward A, tick counts and changes from R. Interpolated T here connects its tick samples. |
| [pilot](pilot.tsv), [pose](pose.tsv) | Pilot pin and T coordinates in metres, nine pairwise tip gaps, then all seven A, B and R node positions in metres at tick 209. |
| [ladder](ladder.tsv) | Eleven step budgets in six settings. Seam compares the actual end with the first sample. Repeat compares the third loop with the second. A dash means unmeasured. |
| [inputs](inputs.tsv), [common](common.tsv) | Four input schedules, then pairs of drive rates observed at a common 15 Hz. |
| [control](control.tsv) | Single edge. Error over the 12 samples, peak drift from equilibrium and envelope decay rate per second where applicable. |
| [turns](turns.tsv), [recheck](recheck.tsv), [deep](deep.tsv) | Ticks where the order changed, plus deck readings at rounded times. U and Q use 11,520 and 23,040 force steps/s. Pair disagreement and changes relative to R. Two extended four-pass sweeps against Q. |
| [grid](grid.tsv), [windows](windows.tsv) | Ten summaries across the UI and every portion where A won. Start and end in seconds, duration in ms. Midpoint and nearest-microsecond readings use the deck. |
| [display](display.tsv) | Tick and dense tip errors to CV, free pin drift, dot product in mm², full and tapered length discrepancies, half observation rate and comparison of the two integration rates. |

Stored decimals preserve comparisons between runs. They do not express confidence in material parameters, a physical model or visibility on a screen.
