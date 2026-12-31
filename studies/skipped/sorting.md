# A wrong shot between two correct ones

In the [first MP4 on WebKit](../threshold/film/webkit-prior.tsv), the closest picture matches for frames **59, 60 and 61** were **58, 59 and 60**. All three time labels passed. The cut falls at 60. Only the middle request showed the wrong shot.

![One cut in the first WebKit run and the results of five ways to select requests across eleven files.](sorting.svg)

## What survives a shorter review?

All [eleven seek tables](../threshold/film/) at commit `2635fc4` test the same 36 positions. Three earlier runs contribute 108 requests and eight release runs contribute 288.

| What passed? | Earlier | Release | Total |
| --- | ---: | ---: | ---: |
| Time label (`stamp_ok`) | 108 | 288 | 396 |
| Requested frame among closest picture matches (`hit`) | 71 | 270 | 341 |
| Closest matches within the requested shot (`shot_ok`) | 100 | 288 | 388 |

Of 55 exact-frame misses, 47 stayed in the right shot. The eight wrong shots all came from the first WebKit run at 60, 126, 207, 276, 372, 510, 594 and 672.

Sort each file by requested frame, including backward seeks. Start a group when the gap exceeds one frame. **Measure from which row?**

- From the previous row, each file has eight triples and 12 singles. At 220 checks, keeping the first or last finds **0 of 8** wrong shots. Keeping the middle finds **8 of 8**.
- From the group start, 59–60 stay together and 61 starts over. Each file has eight pairs and 20 singles. At 308 checks, the first finds **0 of 8** and the last finds **8 of 8**. Pairs have no unique middle.

We chose these comparisons **after seeing the results**. The original checks deliberately put every cut in the middle. Flagging each `shot_ok` failure before grouping preserves all eight here and still costs a full comparison. Separate seeks cannot tell us how long a viewer saw a problem.

## Why keep repeats?

In the Serengeti, [Peral and colleagues](https://onlinelibrary.wiley.com/doi/10.1002/ece3.9408) widened the gap between retained detections from one minute to 60. The estimated midday peak for gazelles fell by up to 44%. They advised against filtering for activity estimates.

[Kyle Smith](https://link.springer.com/article/10.1007/s00265-024-03544-6) defended filtering after inspecting discarded photos from a later season on the same network. A grazing herd triggered 22 detections within an hour (Figure 4). Herds and scarce shade could give one spot too much weight. Neither study had a continuous record of all activity.

Smith measured from the last retained detection. [A field course](https://wildcolab.github.io/Introduction-to-Camera-Trap-Data-Management-and-Analysis-in-R/data-creation.html) measures from the previous image (§6.5.3). We tried both above. In a game, count command IDs for distinct actions. Keep display times for exposure. A repeated frame can add time without adding a command.

## What can hide among the rejects?

In [NACS-J and Nikon’s field trial](https://www.nacsj.or.jp/partner/2022/07/31203/), reviewers checked both piles from eight high-volume sites in Akaya Forest. Sorting time fell from about a week to two days. We reconstructed these counts from 開発と検証 and 結果.

| App decision | Animal present | Empty | Total |
| --- | ---: | ---: | ---: |
| Empty | 125 | 29,983 | 30,108 |
| Animal present | 147 | 554 | 701 |
| Total | 272 | 30,537 | 30,809 |

The rejected pile was **99.6% empty**. It held **125 of 272 animal photos (46.0%)**.

Draw `n` rejects uniformly without replacement. The chance of seeing no animal is `C(29983, n) / C(30108, n)`, where `C` counts combinations. At 100 draws it is 65.92%. The smallest sample giving at least a 95% chance of spotting an animal is **712 photos**. These figures apply only to this pile. They give no count of missed visits, game failure rate or review quota.

## Recheck

Run `python studies/skipped/check.py` from the repository root with Python 3.10 or newer. The [offline check](check.py) counts stored labels and verifies the tables, sampling boundary and chart. It uses no video decoder. Add `--write-chart` to regenerate the SVG.

Search terms included `自動撮影カメラ 撮影効率 動物 検出漏れ` and `"Peral" "Smith" "independence filters"`. Searching `"30,108" "29,983" ニコン` led back to the same report. We found no independent check of those counts.
