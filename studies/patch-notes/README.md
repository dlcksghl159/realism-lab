# What does the second press give away?

A line about automatic targeting in [Brogue CE 1.14](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.14) matched our lighting search. It mentioned reflection. Two bullets later the team described a fix. Targeting had given away clues about unidentified equipment. **All 30 search rules missed that line.**

The [Pioneer flight simulator](https://github.com/pioneerspacesim/pioneer/releases/tag/20230203) gave us another way to ask the question. Its notes describe controls for selecting a target and cycling through contacts. Select the same contact in two otherwise identical scenes, then press **Next** twice in each. Could the order tell you something the panel still hides?

![With a sealed lens, both traces start on D and visit A. One lands on B next and the other on C. The two posts share a screen column. Breaking ties by letter gives both traces the same result.](posts.svg)

In our own scanner, a lens favors stripes or dots. The cover should keep that preference a surprise until inspection. We hid the scores and sorted by screen column. Both lenses gave the same four options, the same default and the same destination counts at every press across all starts. **The order still differed in 432 of 1,539 paired views.** A tie preserved an earlier score ranking. From D in the picture, the first press leads to A either way.

[Run the scanner](drill.md) · [Read the source cases](reading.md) · [Inspect all 267 calls](items.tsv) · [Check the counts](counts.md)

## Why read release notes?

The [heading study](../horizon/) looked at talks, papers, guidance and engine reports. Here we read whole change lists from two community games. We wanted a way to choose between testing **what the screen reports** and **what a control does**. We chose the games for their different play surfaces, then [fixed the calendar and counting rules](plan.md) before reading the selected release bodies.

We could turn 46 of 164 items in 2024 and 40 of 103 the year before into one of those tests. To see how packaging affects the count, we joined items within each release by shared reference numbers. Each group gets one vote per category it contains. Unlinked items stand alone.

| Count one vote for each | 2024 readouts | 2024 actions | 2023 readouts | 2023 actions |
| --- | ---: | ---: | ---: | ---: |
| Listed item in that category | 26 | 20 | 18 | 22 |
| Linked group or singleton in that category | 26 | 20 | 17 | 16 |
| Release containing that category | 4 | 4 | 3 | 3 |
| Listed item in that category with any topic match | 5 | 6 | 4 | 8 |

**The two main counts agreed.** Counting every item and giving equal weight to each project both favored readouts in 2024 and actions in 2023. In the second count, each release gets an equal share of its project’s weight. Changing flagged judgments can reverse the pooled lead in either year.

Grouping by shared reference did reverse the earlier result. [Five distinct control changes point to one discussion](reading.md#five-actions-under-one-number). Reading the discussion once makes sense. Testing only one of the five controls would leave gaps.

The search also earned its keep. In 2023 it found 12 action or readout items in 16 reads. All possible lists with the same quota per release averaged 6.33. In 2024 it found 11 in 30 against 9.31. The [equal-budget comparison](counts.md#same-reading-budget) was added after we saw the counts. These numbers describe one editorial pass over eight releases. They say little about which defects trouble players most.

## Try this on a build

1. Follow one release note to its source discussion. Read a nearby **miss** and the next corrective release. Keep separate counts of the discussions and the actions you would test.
2. For a cycling control, mark what may change before and after inspection. Hold the scene and camera fixed. Change one fact the game has yet to disclose. Log the default and a complete loop from every public starting ID.
3. Force two columns to coincide. Then move the camera between presses. Decide whether Next should visit every option once or always take the current neighbor. [Two policies fail opposite checks](drill.md#when-the-camera-moves). A [third](drill.md#skip-the-posts-already-visited) helps on this camera sweep and loses on a different crossing.

Run the offline checks from the repository root with Python 3.10 or newer. Add `--details` for scanner totals. The second command also compares two orders from a frozen view. Supply the same distinct letters or digits in each, first entry as default.

```sh
python -B -S studies/patch-notes/check.py
python -B -S studies/patch-notes/check.py --compare ABCD ACBD
```

The scanner and drawings are original. We did not run either game or test players. The [optional source check](reading.md#verify-the-extraction) uses local release metadata and text. The default check reads the included judgments and measurements without fetching anything.
