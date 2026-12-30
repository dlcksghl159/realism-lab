# Choose one turn to investigate

Suppose you can afford one camera study of a wayfinding problem. Would you follow the most wrong turns, the greatest number of players making at least one wrong turn or the highest share of recorded approaches with a wrong turn? How does the answer change when two routes pass the same place?

We chose this case after seeing the published tables. This is an **exploratory reanalysis**. We have read the paper and checked the archive, header and file length. We have not analyzed the participant rows at this point. The plan records our decisions before measuring overlap.

## Already known

[De Leeuw, De Cock and De Maeyer](https://www.mdpi.com/2220-9964/9/7/423) recorded wrong turns in a Unity indoor navigation study. Participants learned routes from a video. The paper reports 52 participants, data loss, 41 datasets for the main analyses and 11 for a learning analysis. Table 11 lists 66 wrong turns. Some locations have more than one approach.

- The bookcase (83) has 11 recorded errors. The poster (101, 102) has 7 and 6. Both approaches to the poster require a left turn. They come from different directions.
- If those counts represent one record per player per approach in a common sample, the poster could involve **7–13 players**. It beats 11 only if at most one player erred on both. We need the records to check the premise as well as the overlap.
- The stair area with 61, 142 and 13 is a rival. It has 14 reported errors and more than one cue. An assignment to a study of signs could differ from an assignment to a study of layout.

## Scope and units

Use the [version 2 dataset](https://data.mendeley.com/datasets/jk7vjgjz6y/2) (CC BY 4.0), `Indoor_Navigation_Simulator.csv`, SHA-256 `4bc1ee9087b963f4d5a2b92b43c0083feb0aa35ed13d07a57bbf0027dba7d5ce`. The file has 1,998 lines below its header. Do not assume they represent 41 complete runs. Do not use the raw trajectories, personal attributes, speed or learning file. Keep only aggregate results in the repository.

1. Start with every route point, including zeroes. Use the 50 positions in [Appendix A, part 1](https://mdpi-res.com/ijgi/ijgi-09-00423/article_deploy/html/images/ijgi-09-00423-g0A1a.png) and [part 2](https://mdpi-res.com/ijgi/ijgi-09-00423/article_deploy/html/images/ijgi-09-00423-g0A1b.png). The published scheme is 10 × DP + level with DP counted from zero. Compare these keys with the delivered IDs and level/DP fields. Count invalid rows and conflicts. Treat absent observations as unknown. Distinguish a measured zero from no chance to make an error.
2. First check whether each recorded player and point has at most one binary wrong-turn value. In a duplicate pair count the player once with the maximum flag and also give the raw record totals. Report whether this agrees with Table 11. If the file cannot identify people unambiguously, use the term **recorded ID** and give the limits. Do not silently pick a subset to match a paper.
3. First rank individual route points. Next combine only the following locations that appear to coincide on the maps. Retain all others as singletons. This interpretation is ours. The paper does not identify individual game objects.

```text
11 63       21 53       31 43      41 33       51 23
61 142 13   71 132 3    81 122     91 112      101 102
```

4. Finally group points by the landmark ID **as printed in Table 1**. Use separate unknowns for unlisted points. The visible table appears to skip serial 20 and ID 15. The prose names 32 placements and 21 landmarks. Never infer identity from a common name or missing number. Repeated IDs can occur at separate locations.
5. Report all leaders including ties. Count positive ID–point pairs, distinct IDs with a positive and the ratio of positive to observed ID–point pairs. Compare the poster and bookcase directly. Repeat after limiting to multiple-turn points according to the dataset key (DP_Group 2). Repeat the comparison on IDs with observations at all three poster/bookcase points. For each ranking, leave out one recorded ID at a time and count changes in the leading set. Use exact ratios. Inspect unmatched units before recommending a study.

Neither errors nor reach estimate how many people would benefit from a new sign. Multiple visits, different decisions and lost data all limit inference. A reversal would change which **approach** we capture first. If the priorities agree, report agreement. Preserve both approach directions at a shared junction either way.
