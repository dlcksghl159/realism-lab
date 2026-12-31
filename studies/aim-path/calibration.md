# A straight approach can still go too far

[Plan before opening any files](https://github.com/dlcksghl159/realism-lab/blob/62dbed9bf32cd385f851bdbf366ba06cd22a84ec/studies/aim-path/before.md) · [Source, license and prior evidence](search.md)

**The proposed rule now flags every sampled entry.** To keep four of five opportunities, we needed to catch at least 49 of 61 excursions. At entry, 26 had zero directional scatter at the planned precision. Any positive cutoff would have caught at most 35.

That settles one question before the test files are opened. Direction scatter with this window and this budget cannot beat flagging every entry. On the held-out sample we can still measure how often entries lead to excursions, what happens on intervening objects and how much the two simpler checks separate those events. We will keep the planned comparison and all three cutoffs.

## What we saw in calibration

[Wen and colleagues’ public PartyAssist benchmark](https://github.com/ntu-hci-lab/PartyAssist/tree/e759566c46ef9db3549aad2b732bf1b010bf9677) accompanies [their CHI 2026 paper](https://doi.org/10.1145/3772318.3791958). We used the first 32 randomly named folders in ASCII order and only positions 1, 3, 5 and 7, which are slots 1, 5, 9 and 4 respectively in each block. Across four blocks this gives 512 assigned trials. All 512 were valid. No selected trial was missing, repeated, conflicting or empty.

| First visit to the goal | Trials |
| --- | --- |
| No inside sample | 4 |
| Already inside at start | 0 |
| Stayed inside | 417 |
| Left and stayed below the margin on that departure | 30 |
| Left and reached at least 1.25 times the target radius | 61 |

Twenty-six people contributed excursions. In 45 trials the final recorded cursor position differed from the final press by more than 0.001 pixels. The four paths with no inside sample still ended with a valid press. The [logger](search.md#what-one-sample-means) samples movement separately from button events. We cannot place a press between two particular updates.

## Saved decisions

At a sampled entry, flag a score at or above the saved value. We round the scores to six decimal places with halves to even.

| Signal | Cutoff | Higher | Tied | Caught |
| --- | --- | --- | --- | --- |
| Direction scatter | 0.000000 | 35 | 26 | 61 |
| Negative mean step length | −13.762507 | 48 | 1 | 49 |
| Earlier mean length minus latest two-step mean | −7.393100 | 48 | 1 | 49 |

The step scores use pixels per recorded update. The last threshold allows the latest two steps to be longer on average by up to 7.3931 pixels. The requirement to retain four in five excursions had a cost even for a rule called slowing down.

We inspected the ties **after** calculating the cutoffs. Of the 26 zero scores, six had only one moving step in the window. In 19, two or more nonzero steps pointed in exactly the same direction using the recorded decimal coordinates. One more rounded to zero. Ten of the 26 had movement in all eight slots. In 24 the final position matched the last press within tolerance. These last two counts overlap the earlier groups.

## Reproduce the lock

From the repository root, use Python 3.10 or later. No extra packages are needed.

```sh
python -B -S studies/aim-path/check.py
```

This [offline check](check.py) verifies the [counts](calibration.tsv), [cutoffs](cutoffs.tsv) and synthetic cases. It tests all 36 layouts, directional and repeated steps, a change to the path after a decision, swapping decoy sides, a tangent, a skipped crossing and a known ten-point advantage. [paths.py](paths.py) measures the visits and flags. [compare.py](compare.py) scores the fixed rules, omissions, missing-trial bound, resampling and decision. Neither module fetches participant files.

To recompute the cutoffs and verify the source, the following command connects to public GitHub.

```sh
python -B -S studies/aim-path/calibrate.py
```

[records.py](records.py) verifies the pinned file listing and the size and Git object identity of each requested file. Calibration requests only the first 32 results. It filters by formal trial number before reading coordinates. Personal fields and the other tasks are unused. [calibrate.py](calibrate.py) independently groups consecutive inside and outside samples and checks the angular calculation using all pairs of moving steps. Both methods agreed on the visit counts and every excursion score. The command compares fresh summaries with the two saved tables. No participant files are written to disk.

The SHA-256 of `cutoffs.tsv` with LF line endings is `2941e0577be194858cde3138afd6bbf8c645642fa7e098dacf95f2cb98efe97f`. The other 48 files remain unopened at this stage.
