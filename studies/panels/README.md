# Which four checks would you run?

A buoy slips across the water. Perhaps the attachment point was sampled before the wave moved. Perhaps we drew the wrong frame. **A check can catch both mistakes and still leave them tied.**

[Open the scene](https://dlcksghl159.github.io/realism-lab/wake/#en&test=camera&t=0.94) · [Use the tool on your own table](../../skills/realism-lab/references/findings.md#pick-the-next-measurement) · [Original plan](plan.md) · [Two more observations](follow-up.md)

We inserted ten known changes in the transforms of our [Wake study](../wake/). We could afford four yes or no readings on one shot. We held the shot fixed and tried every choice of four from sixteen. A reading counts a change if the displacement exceeds 2 CSS pixels at **any** of eight sampled moments. The threshold is a choice for this test. It says nothing about when someone would notice.

## A cheap warning can be a poor guide to a fix

There are eleven columns in the [observation table](../../skills/realism-lab/scripts/distinguish.tsv), including the clean replay. That makes 55 distinct pairs. A pair is separated if a selected row gives different readings in the two columns. An alarm separates an alternative from clean. Several alarms can keep firing on the same few problems.

| Goal for four readings | Equally good sets | Changes caught out of 10 | Pairs separated out of 55 | Pairs left if one whole view disappears |
| --- | ---: | ---: | ---: | ---: |
| Add up alarms, including repeats | 1 | 10 | 44 | 33 |
| Catch as many different changes as possible | 1,146 | 10 | 39–53 | 0–50 |
| Separate as many pairs as possible | 21 | 10 | 53 | 30–49 |
| Keep the most pairs in the worst remaining view set | 2 | 10 | 52 | 50 |

The last column drops the most damaging family from **each** panel. Several readings can go with it. Ranges include every tie. One panel that caught everything relied entirely on the follow shot. It lost every distinction when we removed that view. If this could happen on a device, giving up one pair in the initial comparison can buy better fallback behavior.

One of the 21 best sets records a fixed landmark, the tilt of the mast in a side view, the gap at the waterline and the motion of the buoy with horizontal wave compression disabled. The last test removes a cause. It can separate a misplaced sample from an attachment error that persists with a purely vertical wave.

## Two questions all sixteen checks missed

Even with every row, two pairs stayed tied. We inspected those ties, then [wrote a second plan](follow-up.md). We kept the original results.

| Tie | What the first set had thrown away | Next check |
| --- | --- | --- |
| Reading water at the previous time or at the previous horizontal point | Both move the marker vertically in a traveling wave. | Stop the buoy and keep the water moving. The old horizontal point is now correct. The old time can still miss. |
| Drawing the previous camera position or using the latest target for a whole step | Either camera can miss the desired lag. A distance loses the direction of that miss. | On the outbound leg, ask if the camera is **behind** the intended eye. The endpoint approximation leads it here. |

With those two additions, four readings separated at most 54 pairs. **Five** could separate all 55. There were [seven such sets](smallest.tsv). Every one used both new readings. Five tests make sense only for these available rows and these cases. A single signed position, an ID carried through the pipeline or a deliberate intervention can be much more helpful than a binary row.

## What broke on a new view?

We kept the panel membership fixed and tried 36 combinations of viewport, tracking rate, wave steepness and direction. We also shifted the sample times. There are 36 × 55 = 1,980 opportunities to tell two cases apart **within the same new view**.

| Rows selected on the first shot | Least across tied choices | Mean | Most |
| --- | ---: | ---: | ---: |
| Choose four of the original sixteen uniformly | 1,068 | 1,695.19 | 1,851 |
| Highest individual alarm count | 1,605 | 1,605 | 1,605 |
| Most different changes caught | 1,348 | 1,725.43 | 1,851 |
| Most pairs separated | 1,806 | 1,826.43 | 1,851 |
| Survive the loss of a family | 1,817 | 1,820.00 | 1,823 |
| Five readings from the follow-up that solved the first shot | 1,902 | 1,911.71 | 1,924 |

These are exact counts over correlated synthetic views. We did not sample people or estimate a probability of success in other games. On the 390 × 347 view at 60 Hz, the stopped-buoy separation failed in four shots. Its largest height difference was 1.61 to 1.90 pixels. All four would pass the one-pixel cut. The signed camera observation separated its pair in all 36 shots at two pixels.

**Naming a cause is harder.** Keep the first five-reading set and the original lookup table. Across 396 known case and shot combinations, we got 334 correct names, 60 wrong names and two previously unseen patterns. Now combine a label-height error with a late camera. The lookup returns the same wrong name with no tie in **36 out of 36** cases. All five readings fire, just as if the body and camera were both late.

[![Five binary readings separate all eleven initial states but give the same pattern for the late rig and an unlisted combination. A fixed camera separates them.](which.svg)](follow-up.tsv)

After seeing the result, we looked for a sixth reading that would contradict that name. In this fixture the additional fixed camera sees the horizontal position of the buoy change when the whole rig is late. It stays within the two-pixel limit for the compound case on all 36 changed shots. This is an exploratory check on views already inspected. A different angle or a slower target might erase that distinction. A useful recommendation is to **ask for evidence outside the bad transform before moving the camera**.

### Are the seven tied panels interchangeable?

We followed up the first result by checking [all seven ties](ties.tsv). Here the names come from the first shot. We count clean as one of the known cases.

| Panel | Known cases named correctly | Wrong name | Unseen | Unlisted combination called a late rig |
| --- | ---: | ---: | ---: | ---: |
| 1 | 334 | 60 | 2 | 36 / 36 |
| 2 | 312 | 42 | 42 | 0 / 36 |
| 3 | 336 | 42 | 18 | 0 / 36 |
| 4 | 282 | 52 | 62 | 0 / 36 |
| 5 | 300 | 52 | 44 | 0 / 36 |
| 6 | 330 | 60 | 6 | 0 / 36 |
| 7 | 330 | 60 | 6 | 0 / 36 |

**Only the first panel gave that particular false name.** The other six rejected the combination as unseen in every view. Even that rejection depends on which lookups we permit. Rebuilding the known cases in each changed view, which would be expensive in a live game, let the combination pass as a late rig in 31 views on panel 1 and seven views on panel 2. The new table can reduce some errors yet introduce others.

[The mistakes](errors.tsv) reveal a second problem. The first panel called the single-point tilt clean on all 36 changed views. The one reading that had caught it was 2.041 px in calibration. Later it ranged from 0.944 to 1.732 px. The sixth tripod reading rejected the combination every time but left that particular blind spot intact. It moved twelve known cases from a wrong answer to no answer. The number of correct names stayed at 334. Retain the original distances. A barely positive alarm deserves a second look on the smallest screen.

## Try this on one bug

1. Name the two explanations that would send you to different parts of the code. Include the intended replay and a deliberately duplicated control.
2. Hold the view and inputs together. Enter what you can actually measure. Record an unavailable reading as `?`. Keep probes from one capture in a common family.
3. Inspect the pairs still tied. Look for a change of basis, a deliberate stop, a sign or a clock that separates just one pair. Try a plausible combination outside the list.
4. Change the suspected mechanism and look for the predicted effect on a new replay. A matching row pattern alone is insufficient.

```sh
python -S skills/realism-lab/scripts/distinguish.py skills/realism-lab/scripts/distinguish.tsv --budget 4
python -S studies/panels/check.py
node studies/panels/measure.mjs
```

[How to read the files, reproduce the numbers and inspect our sources](protocol.md)
