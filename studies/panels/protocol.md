# From two explanations to a useful measurement

[Results](README.md) · [First design](plan.md) · [Follow-up design](follow-up.md) · [Reusable Python tool](../../skills/realism-lab/scripts/distinguish.py)

## What came from outside games?

- A diagnostic test can be sensitive to several faults. When two columns of the signature table are identical, the tests have left a distinction unresolved. We borrowed the table and the distinction between detection and isolation from [Frisk and Krysander’s tutorial on engineering diagnosis](https://faultdiagnosistoolbox.github.io/assets/pdfs/safe15_tutorial_4.pdf). Our columns describe specific implemented changes. Each entry comes from an actual numerical replay under that change. The readings have no stochastic fault model.
- Asking for the smallest group of binary observations that distinguishes every pair is the classical [test cover problem, described by De Bontridder and colleagues](https://bioinformatics.ru.is/papers/testcover-mp.pdf). We enumerate small subsets exactly. For the fixed budget, we count covered pairs even if a complete cover is impossible. We also ask how much survives a lost capture.
- Software testing has its own work on what a test suite can diagnose. [Perez, Abreu and van Deursen](https://doi.org/10.1109/ICSE.2017.66) study information available for fault localization from execution patterns. Here we control the changes in the game and compare landmarks. We do not implement their metric.
- [Just and colleagues](https://cs.uwaterloo.ca/~rtholmes/papers/tr_2014_just.pdf) compared artificial program changes with real defects. That distinction matters here too. Ten plausible changes in one scene cannot establish the distribution of bugs in shipped games. The compound example tests one way our list can fail.

The game fixture, capture plans, thresholds, scoring comparisons and measurements are ours. The two designs document the order of the work in this repository. There was no external registration, player sample or blind review of the alternatives.

## Read a single cell

Start with `observed.tsv`. Run 0 is the calibration shot. Runs 1–36 change the conditions. Width and height are the drawing area in CSS pixels. `hz` is the camera sample rate, `s` is the main wave compression in percent, `angle` is the crossing setting in degrees and `offset` is the time shift in seconds. A zero angle gives one wave. The other setting adds two more wave components. Each row records one check. Each case column holds a displacement in CSS pixels relative to the clean replay at the same pose time. The retained value is the maximum over the eight times. Only `behind` uses a single time.

For instance, look up `flat-whole`, run 0, column `tangent`. Its displacement is 2.04088260 px. It clears the cut by just over 0.04 px. The rule is strictly `value > cut` applied to the published eight-decimal numbers. A value of exactly two gives zero. `tilt` compares projected vectors. `waterline` compares signed gaps before taking an absolute value. `behind` keeps only lag along world X, scaled through the side view. A lead and a lag can have the same magnitude. These are mathematical projections. Light, occlusion, texture and visibility play no role.

[Follow-up observations](follow-up.tsv) join to [original observations](observed.tsv) by `run` and `test`. They reproduce the original readings, add `stopped` and `behind` and add a twelfth column of case data, `compound`. Never use that column to select a panel. See the [scene motion](../../web/wake/motion.mjs), [projection](../../web/wake/space.mjs) and [case definitions](measure.mjs).

**Tripod correction.** In a first pass the camera helper added its default composition offset to an X target of zero. We set the offset explicitly to zero to implement the plan. [Every changed binary decision](aim.tsv) is listed across the three cuts, including the unlisted case. At two pixels only `tripod-lamp` in run 31 for `place` changed. Its displacement went from 2.03863672 to 1.96856061. The calibration table stayed identical. Both paths are still evaluated.

## Score a choice

For every test draw an edge between two cases if both readings are known and different. The ring of edges incident to `clean` records the alarms. Combine the selected tests by taking the union of their edges. Count all edges for `pairs` or just the clean edges for `alarm`. Add individual clean edge counts before taking the union for `sum`. For `worst`, delete each family in turn, recompute the union and take the smallest size. A big family may remove several tests. Price, likelihood and consequences receive no weights here.

For complete readings the pair count can also be checked by grouping columns with identical selected patterns. Starting from 55, subtract `m × (m − 1) / 2` for each group of size `m`. The [independent check](check.py) does this and compares every group score with the bundled tool for four of sixteen and four of eighteen. Unknowns need the explicit edge rule. For example `0`, `?` and `1` leave the middle case unresolved against both endpoints even though the endpoints are separated.

- [Panel summary](panels.tsv) uses `candidates` to distinguish the two designs. `random` includes every four-row subset with equal weight. `complete` contains all smallest sets separating all eleven calibration cases. All selection and tie membership use the **two-pixel** cut. The other `px` rows apply new cuts without selecting again. `first` uses source order. `sum` through `worst` describe that one panel in calibration. `least_in_sample` and `most_in_sample` bound the pair count across ties. `least_transfer` through `most_transfer` compare the total separated pairs across 36 new views, including all tied choices.
- `test_pairs` onward gives the first panel on changed shots. The ceiling is 1,980 pairs and 360 alarms. The [per-shot rows](held.tsv) retain all goals except the uniform comparison. A lookup keeps the chosen tests and the original shot’s table at the stated cut. A unique correct match is `right`. A unique incorrect one is `wrong`. Two or more matches are `ambiguous`, regardless of whether one is correct. No match is `new`. There are 396 assignments, including the clean shot in each view. In `held.tsv` the unlisted case has code 1 for a wrong name, 2 for ambiguity or 3 for an unseen pattern. Its correct name is unavailable by construction.
- [Smallest panels](smallest.tsv) lists every minimum-size subset that reaches the best possible separation for that design, even when it falls short of 55. [Tied choices](ties.tsv) and [mistakes](errors.tsv) follow up the first complete panel after seeing its failure. `fixed` keeps the initial lookup. `local` rebuilds the lookup from known alternatives at that exact shot, an optimistic diagnostic check. `extra` appends one tripod reading without changing the original membership. In the error table `?` is a new pattern, comma-separated matches are ties and the last column counts affected runs.

## Reproduce

Use Python 3.10 or newer with no packages. The first command includes checks for missing readings, a duplicate clean case, malformed input, losing an entire view and the tie analysis. The second prints a compact machine-readable summary for the first design.

```sh
python -B -S studies/panels/check.py
python -S skills/realism-lab/scripts/distinguish.py skills/realism-lab/scripts/distinguish.tsv --budget 4 --json
```

For a fresh replay, use Node with the project sources. No renderer or external data is needed. The command compares the regenerated files including the example TSV. When intentionally changing the fixture, run the measurement with `--write` first, review the resulting raw differences, then run the Python check with `--write` and review its summaries. Expect unrelated edits to the motion code to require investigation if a boundary changes.

```sh
node studies/panels/measure.mjs
```
