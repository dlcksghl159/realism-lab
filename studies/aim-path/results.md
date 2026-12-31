# What the cursor crossed before the press

[Artist’s guide](README.md) · [Plan before calibration](https://github.com/dlcksghl159/realism-lab/blob/62dbed9bf32cd385f851bdbf366ba06cd22a84ec/studies/aim-path/before.md) · [Scorer and cutoffs before testing](https://github.com/dlcksghl159/realism-lab/tree/eef23435f2bb05ec3b578e93ee04b342305029f8/studies/aim-path)

We tested the saved rules against the 48 remaining people on destination spokes 0, 2, 4, 6 and 8. All 960 scheduled trials were present and valid. We found zero missing, repeated, conflicting or unknown keys and zero empty paths. The [source and logger notes](search.md#the-public-record) explain why a completed trial can still have no recorded sample inside the goal.

## The first visit

Every person had an eligible goal entry. Across 960 trials there were 797 clean arrivals, 43 shallow exits, 105 excursions and 15 paths with no inside sample. None began inside. An excursion reaches at least 1.25 times the goal radius from its center on the first departure. All trials ended with an accepted button press. There were also 324 outside presses on 184 trials. The press and motion lists have no shared sample index. We assigned no press to a particular visit.

For each path we separately tried two invisible discs, each offset half a radius to one side of the nominal midpoint. Of 1,920 copies, 677 had no sampled entry. None started inside the added disc. Of the 1,243 entries, 1,190 went through, five exited at or behind the center along the approach axis and 45 were other grazes. Three had no recorded exit. Every person crossed at least one added disc. Both copies of a path stay together in all person-level checks.

| Rule | Caught excursions | Flagged added discs | Flagged clean visits | Catch rate minus added-disc rate |
| --- | --- | --- | --- | --- |
| Every entry | 100% | 100% | 100% | 0.00 points |
| Direction scatter | 100% | 100% | 100% | 0.00 points |
| Short steps | 78.10% | 72.24% | 67.88% | +5.85 points |
| Slowing down | 87.62% | 82.30% | 89.84% | +5.32 points |

The rates use separate denominators. We calculated differences before rounding. On the 1,190 through crossings alone, the short-step rule flagged 858 and slowing flagged 972. Every entry and scatter flagged all 1,190. For each 100 scheduled reaches the respective numbers of goal flags were 68.23, 87.50 and 98.44. For each 100 scheduled copies with an added disc the corresponding counts were 46.77, 53.28 and 64.74.

Direction scatter failed the [prototype criteria](before.md#give-each-signal-the-same-chance). Its zero cutoff was already fixed at [calibration](calibration.md). It caught every excursion but also flagged every entered decoy, exposed all measured travel and flagged 32.12 percentage points more clean visits than the strongest reference. Its difference fell 5.85 points behind short steps. We had required a lead of ten.

## How much path remained?

The median catch preceded the first outside sample by three moving steps for every rule. Counts below include the exit step. A repeated coordinate uses a slot in the eight-step history but adds no movement.

| Rule | 1 step | 2 | 3 | 4 | 5 or more | Mean steps | Goal flags with no later movement |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Every entry or scatter | 8 | 20 | 32 | 13 | 32 | 4.07 | 129 |
| Short steps | 3 | 14 | 25 | 12 | 28 | 4.39 | 69 |
| Slowing down | 7 | 15 | 27 | 12 | 31 | 4.26 | 117 |

In the one-step cases the very next sample was outside. The last column counts all flagged goal visits including clean ones. The numbers do not convert to reaction times.

For the 1,240 added-disc visits with observed exits we measured from the entry sample to the edge along the recorded path. We clipped the last segment to the circle. Every entry and scatter covered an average of 1.435 radii per crossing. Short steps would cover 1.040 radii, 72.44% of the measured total. Slowing would cover 1.155 radii, 80.44%. Each average includes zero for an unflagged crossing. The player never felt this brake. We cannot calculate the effort to escape it.

## Does the pattern hold at both sizes?

The [chart](lanterns.svg) uses the planned split by ring. The nominal distances between successive centers are about 591 pixels on the 300-pixel ring and 197 on the 100-pixel ring. They equal twice the ring radius times the sine of 80°. The actual start position depends on the previous confirmation.

We added this **exploratory** [joint split](layouts.tsv) after seeing the ring results. The table gives catch percentage minus added-disc percentage, in points, in the original block order. Each row represents 240 trials.

| Approach | Goal radius | Excursions | Entered added discs | Short steps | Slowing down |
| --- | --- | --- | --- | --- | --- |
| Long | 50 px | 12 | 336 | +33.33 | 0.00 |
| Long | 20 px | 50 | 191 | +32.97 | −14.00 |
| Short | 50 px | 4 | 427 | −17.74 | +24.18 |
| Short | 20 px | 39 | 289 | −16.01 | −9.36 |

Short steps showed the reversal at both sizes. Slowing showed a positive difference on the short approach only at the larger size, where there were just four excursions. The two rates being subtracted use different weights across sizes. The order was fixed for everyone. Distance, practice, fatigue and the changing mix of entries all deserve scrutiny in a live test.

## Sensitivity

Ten of the 48 people had no excursions. Giving each of the remaining 38 equal weight yields catch rates of 75.98% for short steps and 88.82% for slowing. All 48 contributed to both the decoy rates (72.49% and 82.36%) and the clean rates (68.48% and 90.29%). Scatter and every entry still give 100% wherever defined.

We recomputed the strongest reference in each comparison. Scatter’s lead ranged from −7.74 to −5.01 points when leaving one person out and from −12.48 to −3.84 when leaving out one direction. Across 5,000 whole-person resamples, the fifth and 95th percentiles were −12.49 and −2.95 points. All were defined. This resamples the held-out participants at fixed directions and thresholds. No trial was unusable, so the conservative bound for missing trials equals the observed lead.

The next table shows the same difference between catch and added-disc rates in percentage points, with one condition changed at a time. Every entry always matches scatter under these saved cutoffs.

| Condition | Scatter | Short steps | Slowing down |
| --- | --- | --- | --- |
| Primary, eight steps | 0.00 | +5.85 | +5.32 |
| Move added discs nearer the goal | 0.00 | +10.80 | +6.11 |
| Four steps | 0.00 | +22.68 | −4.86 |
| Sixteen steps | 0.00 | +7.02 | +32.93 |
| Collapse repeats | 0.00 | +7.89 | +2.01 |
| Count any exit | 0.00 | +4.78 | +1.48 |
| Require 1.5 radii | 0.00 | +7.27 | +6.86 |
| Keep checking during the first visit | 0.00 | +10.67 | −8.96 |
| Include crossings between samples | −3.50 | +2.70 | +2.94 |
| Last sample agrees with last press | 0.00 | +3.04 | +5.56 |

The history length matters even with the cutoff fixed. Picking a new length after seeing this table would need a fresh test. Repeated checks caught 89 excursions with short steps and 95 with slowing. They also raised clean flags to 653 and 793 respectively.

Intersecting segments with circles found five earlier goal visits before a sampled entry. Four of those unsampled visits led to excursions. No rule could act on them. With the first geometric visit used throughout, 107 excursions remained and the unconditional rule could catch 103. Three additional decoy crossings occurred between samples. In 133 trials the final recorded position differed from the last press by more than 0.001 pixels. Keeping only the 827 agreements left 99 excursions.

## Reproduce both stages

The [PartyAssist benchmark](https://github.com/ntu-hci-lab/PartyAssist/tree/e759566c46ef9db3549aad2b732bf1b010bf9677) by [Chieh-Yu Wen and colleagues](https://doi.org/10.1145/3772318.3791958) is available under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). See [full credit and field selection](search.md#the-public-record). The chart and analyses are new. We publish aggregate results only.

From the repository root use Python 3.10 or later. No third-party packages are required. The following check works **offline**.

```sh
python -B -S studies/aim-path/both.py
```

[both.py](both.py) runs the original [synthetic and calibration checks](check.py), verifies the saved summaries, recomputes rates and direction omissions from counts, reconciles the size and ring totals and rebuilds [the illustration](lanterns.py) in memory. Person-level calculations require the public files.

The next two checks **require a network connection to GitHub**.

```sh
python -B -S studies/aim-path/calibrate.py
python -B -S studies/aim-path/recount.py
```

[calibrate.py](calibrate.py) uses the first 32 files. [recount.py](recount.py) calls [held.py](held.py) for the other 48, checks every output against a fresh calculation and independently recomputes the visit boundaries, flags, movement counts, clipped travel and resampling. Both read public files into memory without saving participant records.

- [visits.tsv](visits.tsv) gives counts, denominators and coverage. The two side groups each reuse the full set of goal visits.
- [scores.tsv](scores.tsv) gives rates, reference choices and distance in target radii. [timing.tsv](timing.tsv) separates movement counts and through crossings. [people.tsv](people.tsv) gives equal-person means and counts of undefined rates.
- [sensitivity.tsv](sensitivity.tsv) reports omissions, resampling, extra geometric crossings and each planned check. One denotes a pass. [layouts.tsv](layouts.tsv) holds the separate exploratory breakdown.
