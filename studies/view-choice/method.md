# Recount the three views

[First comparison](first.md) · [Plan published before opening the workbook](https://github.com/dlcksghl159/realism-lab/blob/6b851f6c7fb9fc06bfa9b6527a59e29a7760553b/studies/view-choice/before.md) · [Search and file identities](search.md)

## Source and credit

[Dalian emotional movement open-source set (DEMOS)](https://osf.io/83fst/) by Mingming Zhang, Lu Yu, Keye Zhang, Bixuan Du, Bin Zhan, Shuxin Jia, Shaohua Chen, Fengxu Han, Yiwen Li, Shuaicheng Liu, Xi Yi, Shenglan Liu and Wenbo Luo. [Article](https://doi.org/10.3758/s13428-022-01887-4) · [Workbook](https://osf.io/wq4sb/) · [OSF project metadata](https://api.osf.io/v2/nodes/83fst/) · [License record](https://api.osf.io/v2/licenses/563c1cf88c5e4a3877f9e96a/).

The [ratings table](ratings.tsv) reproduces published summary data under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The new comparisons and chart are ours. Changes to the source table follow here. We extracted the four original numeric strings per view, removed the filename extension and angle from the take ID, kept the angle, actor code and expression in their own columns, and sorted the rows. We omitted gender and the separate scenario and repetition fields. The full take ID retains both numbers. There are no individual viewer records here.

## Run offline

Use Python 3.10 or later from the repository root. No packages or network required for these checks.

```sh
python -B -S studies/view-choice/check.py
python -B -S studies/view-choice/angles.py
```

[check.py](check.py) independently reads the numerical table with decimal arithmetic. It checks published counts and means, each camera choice, each prior fitted without one actor, all score rows and the expected score of reassigning views. It also tests an incorrect filename, missing and repeated views, an impossible value and a one-take group. It compares all five output tables with a fresh run of [angles.py](angles.py) and regenerates [the chart](figure.py) in memory.

To verify the source separately, save the [original workbook](https://osf.io/download/wq4sb/) as `.local/view-choice/DEMOS_data.xlsx` and run the following.

```sh
python -B -S studies/view-choice/extract.py .local/view-choice/DEMOS_data.xlsx
```

[extract.py](extract.py) checks version 1 against the size and SHA-256 from [OSF](https://api.osf.io/v2/files/61ed6708a241ea03e438c0e1/), then reads the worksheet XML directly. It checks the header, columns and recording codes against every filename. Adding `--write` to that command regenerates the numerical table. To regenerate derived files, run `angles.py --write` followed by `figure.py` in the same study directory. Preserve the published choices for any later test.

## Check the units

The indicators sheet has a note, a header and 2,664 rows. There were zero repeated or conflicting keys, missing or invalid views, out-of-range measures, filename mismatches or excluded performances. All 888 takes are complete, giving the same sample for every rule. The 132 actor and expression combinations contain four to ten takes each, with no singleton groups. The class counts match [Table 1](https://link.springer.com/content/pdf/10.3758/s13428-022-01887-4.pdf#page=4). A second reading with openpyxl 3.1.5 matched all 10,656 numerical cells after conversion to double precision. This extra check is independent of the XML reader and uses the same source.

| View | Takes | Mean correct, pooled | Paper | Mean intensity | Paper |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0° | 888 | 0.620254 | 0.620 | 5.811213 | 5.81 |
| 45° | 888 | 0.622158 | 0.622 | 5.685462 | 5.69 |
| 90° | 888 | 0.591163 | 0.591 | 5.618994 | 5.62 |

All three means on each measure and all six recognition means by expression round to the [published numbers](https://link.springer.com/content/pdf/10.3758/s13428-022-01887-4.pdf#page=5). These pooled values include neutral and reflect the number of takes in each group. The planned main score gives the five expressive groups equal weight and keeps neutral separate. Here front scores 60.13% and 45° scores 59.77%. Even the ordering of these two fixed views depends on which question we ask.

In [ratings.tsv](ratings.tsv), `accuracy_mean` is a proportion. `intensity_mean` and `subj_move_mean` are average human ratings on scales from 1 to 9. Each of those three measures times 42 is within 0.0000000001 of a whole number. The [authors’ image score](https://link.springer.com/content/pdf/10.3758/s13428-022-01887-4.pdf#page=5), `obj_move_mean`, concerns luminance changes between successive frames. We rank the supplied values directly. A large value could reflect fast motion in a place that matters little to the player.

## Read the tables

- [picks.tsv](picks.tsv) lists the angle for each take. The first three columns after the key use the take’s intensity, rated movement or image movement. Columns 0, 45 and 90 are the fixed cameras. `highest_recorded` looks at the answers. Each `prior_` column uses the same intended expression and only other actors’ takes.
- [scores.tsv](scores.tsv) gives the primary tie order. Group `five` includes all expressive classes and `shared` includes happy, sad and angry. Counts are raw. Mean scores and differences use equal class weights. `recognition_gap_pp` and `intensity_gap` subtract the chosen score from that take’s maximum. `cost1` counts intensity gaps of at least one point. `fall10_45` counts drops of at least ten percentage points from 45°. A changed angle can produce a tied score.
- [stress.tsv](stress.tsv) compares each proposal with 45°, front and its own angle mix. The mix gives a take the average score it would receive if every take in the same actor and expression group lent it an angle once, including itself. Removing an actor or class leaves each remaining group intact. Recompute averages after removal. A change to or from zero counts as a sign change.
- [orders.tsv](orders.tsv) tries the six common tie orders. A stable result must stay positive against all three references on the full expressive set and after every single actor or class omission. The loss limit protects every class including neutral against a fall of more than two points from 45°. Both checks and the requested mean gain must pass.
- [locked.tsv](locked.tsv) gives the angle selected using all takes of each common expression, with three source means. Only recognition uses percent. The last three columns count how many of the 22 actor omissions chose each angle. The SHA-256 of this file with LF line endings is `e25a94aea461035141e01cfeef0b42c9dddc07d0b905a43f9d9e97ffd4263c72`.

The calculation converts recognition to percent, rounds each input to millionths with ties to even, then uses exact sums and fractions. The default tie preference is 45°, front, profile. On 33 of 888 takes intensity tied for the highest rating, rated movement tied on 26 and image movement on zero. Recognition tied on 119. The second archive will use only the saved choices and fixed cameras.

## Limits

All three views come from the same take. Repeated performances share actors and sometimes scenarios. The same viewers supplied ratings and labels, and each person saw the three views in separate sessions. Holding out an actor keeps their movements out of a prediction. The audience remains shared. These comparisons describe this selected set of clips. A sprite, a moving camera, an obscured arm or a gesture that a player must respond to immediately needs its own check.
