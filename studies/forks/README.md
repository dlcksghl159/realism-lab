# Which turn would you study first?

You have time to record one approach with the camera at player height. **Film the bookcase.** In the recorded runs a wrong turn was more common there than at any other single approach. Give a level artist one whole junction to investigate and the answer could change to **the stairs**. Three routes pass that spot.

![The stairs lead on total errors, the stairs and poster tie on affected IDs, and the bookcase leads on errors per observed approach.](choices.svg)

We reanalyzed the [indoor navigation study by De Leeuw, De Cock and De Maeyer](https://www.mdpi.com/2220-9964/9/7/423). Participants learned routes from video and navigated a virtual building. We had seen the paper and archive structure when we [published our plan](https://github.com/dlcksghl159/realism-lab/blob/39d26daff6a29b1c165e4709abb0ad76cd2988a6/studies/forks/plan.md). We had yet to measure how often the same ID made mistakes at different approaches. This is an exploratory comparison.

## Decide what one change could reach

| What can the team inspect? | Which record counts once? | First candidate |
| --- | --- | --- |
| One inbound view | A route point | Bookcase, 10 of 41 |
| A shared junction with all its approaches | A wrong turn | Stairs, 14 across 120 observations |
| A junction that affected the most recorded IDs | An ID with at least one wrong turn there | Stairs and poster, 11 each |
| All instances of a landmark listed under one ID | A wrong turn at any of those instances | Poster, 12 across 79 observations |

A [map location](plan.md#scope-and-units) here is our interpretation of the route drawings. We grouped 50 route points into 38 locations. A landmark number can span separate places. The same junction can have several landmarks. Table 1 gives us 31 entries with 20 distinct numbers. We kept 19 other points separate, including 172 which has a category in the data. We cannot identify the actual models or textures.

Restricting the data to 18 multiple-turn points and their 13 inferred locations kept the leaders. Omitting one recorded ID at a time changed the set of leading locations **2 of 41 times** by total errors, **19 of 41** by affected IDs and **0 of 41** by error share. A tie becoming a single leader counts as a change. [Every ranking](leaders.tsv) · [Every omission outcome](sensitivity.tsv)

## Two approaches give a landmark two chances

At the poster, six IDs erred from one direction and six from the other. One erred both times. This gives **11 distinct IDs**, compared with 10 at the bookcase. There are two ways to check what drives this difference.

1. **Hold the roster fixed.** All 38 IDs observed at the bookcase and both poster approaches also had records at the three stair approaches. Among these IDs the stairs lead on errors (13 of 114), the poster on affected IDs (11 of 38) and the bookcase on error share (9 of 38). The poster has 12 errors in 76 opportunities. Each direction separately has 6 in 38.
2. **Hold the number of opportunities fixed too.** As an extra check after seeing the result, pick one of those two poster observations independently for each of the 38 IDs. Exactly one ID always contributes an error. Ten contribute one for half their choices. The rest never do. Of all 2³⁸ assignments, the poster beats the bookcase's nine in just **11/1,024** of them. This [exact count](one.tsv) describes choices among existing records. It says nothing about the odds of winning on a new route.

## How much could the gaps matter?

Only [33 IDs have all 50 observations](coverage.tsv). Keeping just these after the planned comparison changes the leader on affected IDs to the bookcase (9, compared with 8 each at the stairs and poster). Excluding incomplete runs changes who gets counted, even at fully observed points.

We also tried a different assumption after seeing the data. Suppose every missing cell could have been either a correct or wrong turn. Keep all 41 IDs and let every gap vary. For one group to lead, give it every possible error and give its rivals none. Reverse this to see whether it must still lead. These extremes can be attained because the groups partition the points. For affected IDs, adding another wrong turn to an ID that already erred adds zero.

| Location | Possible error totals | Possible affected IDs | Error shares after filling every gap |
| --- | ---: | ---: | ---: |
| Stairs | 14–17 | 11–13 | 14/123 to 17/123 |
| Poster | 12–15 | 11–14 | 12/82 to 15/82 |
| Bookcase | 10 | 10 | 10/41 |

Only the bookcase is guaranteed to lead on share across [all 38 locations](envelope.tsv). We do not know that every absent visit was possible. Use the observed values first. Drop this extra assumption when a route excludes some players by design.

## Where our numbers differ from the paper

The paper reports 52 participants and discusses lost data, 41 datasets for the main analysis and 11 for a learning analysis. The [version 2 processed file](https://data.mendeley.com/datasets/jk7vjgjz6y/2) has 41 recorded IDs and 1,998 of 2,050 possible ID–point pairs. We found no duplicate pairs, conflicts or invalid binary outcomes. Every point key agrees with 10 × DP + level. We cannot identify the cause of the gaps.

**Table 11 lists 66 wrong turns. We count 62.** The differences in [our point audit](points.tsv), file minus table, are −2 at 71, −1 at 83, +1 at 93 (unlisted), −1 at 101 and −1 at 113. We used the file throughout and left the discrepancy open. Each row in [the full breakdown](units.tsv) gives the number of observations, observed IDs, errors, affected IDs and exact error share. A topology label of 3 includes endpoints. Zeroes and unknowns stay separate.

## Take this into a game

For a camera test, record the final unobstructed view before the turn and the first frame of commitment. Preserve the intended depth, route knowledge and task. At a shared junction, do this in both directions. Can the landmark and the next opening appear together from each approach? Test a second sightline before moving the sign. The logs alone cannot tell whether the cue helped, hurt or even came into view.

[Run the comparison on your own play observations](../../skills/realism-lab/references/visits.md) · [Choosing one interval of play](../next-report/)

## Reproduce

Run from the repository root with Python 3.10 or newer. The first command checks the public aggregates and synthetic example offline. For the second, use **Download All** on the [dataset page](https://data.mendeley.com/datasets/jk7vjgjz6y/2) and supply the ZIP path, or supply just the unchanged `Indoor_Navigation_Simulator.csv`. The reader verifies its digest and cross-checks all seven tables, including a separate pass through the skill's [visits tool](../../skills/realism-lab/scripts/visits.py). No other study file is needed.

```sh
python -B studies/forks/check.py
python -B studies/forks/measure.py path/to/download.zip
```

Aggregates and figure adapted from Dries De Leeuw, Laure De Cock and Philippe De Maeyer, [Mendeley Data v2, 18 June 2020](https://doi.org/10.17632/jk7vjgjz6y.2), with numbers and route groupings from [Tables 1 and 11 and Appendix A](https://www.mdpi.com/2220-9964/9/7/423). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We regrouped observations, recomputed rates and drew new illustrations. Original scripts are MIT. No individual records are included.
