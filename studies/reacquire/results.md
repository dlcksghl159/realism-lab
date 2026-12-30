# When the newest arrival is older

[Back to the pen](README.md) · [Test plan](plan.md) · [API contracts](signals.md) · [All measurements](totals.tsv)

The ring in these two drawings has exactly the same coordinates. In the second drawing the hand appears to be tracked again. The newest hand position is actually an estimate.

| Drawing for 70 ms | Target used | Arrival | Tip ring in pixels | Hand position | Room tip discrepancy |
| --- | ---: | ---: | --- | --- | ---: |
| Match the target | 70 ms | 66 ms | (650.18, 395.64) | Estimated | 0 mm |
| Take the last arrival | 60 ms | 67 ms | (650.18, 395.64) | Tracked at 60 ms | 12.509 mm |

The cutoff is 68 ms. The hand moved with the view, keeping a constant relative pose. The estimated position for 70 ms happens to be exact. Even the projected direction agrees. The fixed guide, seen from the older view, is off by 11.827 px. This example comes from the coupled motion, nonidentity offset, known changes at 90 and 150 ms, 10 ms notice, hand loss, exact estimates and late delivery. [Recheck this frame](check.py)

## What was compared

The [plan](plan.md) crosses eight factors into 768 schedules. Each method faces the same 24 requests per schedule, for 18,432 target decisions. A record includes a full set of flags. Availability is tested before numeric error. The policy names below are the exact names in [the code](replay.py).

1. Generate a view and hand in a known room. On one path the hand follows the moving view rigidly. On the other it translates and rotates independently. An early revision samples motion 4 ms earlier. The revised record uses the target instant. Both are expressed in the **target's** reference frame. Even the early revision carries the target's scripted flags.
2. For an untracked but valid component use either its ordinary value for this revision or its last fully tracked pose component before the loss episode. In the held case the reference pose is sampled at 60 ms for the hand and at 60 or 90 ms for the view. These are controlled examples of estimates.
3. Before changing coordinates, compute the required outputs from those supplied estimates directly in the room. Separately compute where they would be on the unaltered path at the target time. The expected revision comes from the scripted schedule, independently of queue processing.
4. Express the reports in the application frame, remove invalid members and deliver the records. The receiving methods have only delivered records, announced changes and any supplied calibration. None is given the original motion path.
5. For each result, compare the selected key, availability, tracking label and position. The position check uses Euclidean distance between continuous projected points in pixels or between room tips in mm. Distances over 0.000001 in the respective unit count as displaced. This tolerance catches numerical regression. It says nothing about visibility.

`paired` selects the highest revision available for this target, applies changes according to that record's target time, converts through both app offsets and keeps the [component rules](signals.md#which-members-can-i-read). Across every schedule it met the specified key, state and geometric checks. That result tests the implementation of a particular contract. It gives no ranking of preferred visual treatments.

## A projection can conceal the wrong sample

| Method | Wrong key | Among those, both rings available | Among those, equal pixels | Among equal pixels, room tip displaced |
| --- | ---: | ---: | ---: | ---: |
| `paired` | 0 | 0 | 0 | 0 |
| `arrival` uses last delivery | 2,304 | 1,280 | 496 | 392 |
| `early` keeps lowest available revision for the target | 17,152 | 14,976 | 7,040 | 6,160 |

The key includes **target and revision**, with an explicit empty value. In each of 256 late schedules the last delivery selected four revisions belonging to previous targets and reused an old record for one silent target. In each of 256 reversed schedules it chose a superseded revision at four targets. All 256 ordered schedules passed this key check.

Of the 496 equal-pixel cases for `arrival`, 80 have the wrong tracking label. That group overlaps the group with a displaced room tip. Another 784 comparable wrong keys move the ring. Looking only at position would miss the silent targets and errors like the one at 70 ms.

## A projection can also conceal the wrong room

Here the record choice is correct. Each method changes one detail of the mapping. The pen and guide columns count geometrically displaced results **among comparable pairs**. Missing or unsupported positions are listed separately.

| Method | Room tips displaced | Peak tip error | Guides displaced | Peak guide error | Coverage change |
| --- | ---: | ---: | ---: | ---: | --- |
| `paired` | 0 | 0 mm | 0 | 0 px | None |
| `receipt` switches on notice | 1,056 | 149.144 mm | 960 | 165.025 px | Lost 480 tips and 480 guides |
| `deadline` switches by draw cutoff | 288 | 142.702 mm | 336 | 161.386 px | Added 96 unsupported tips and 144 unsupported guides |
| `natural` appends the change without converting the app offset | 2,480 | 78.205 mm | 2,408 | 50.543 px | None |
| `inverse` reverses the natural change | 4,960 | 295.567 mm | 4,816 | 258.546 px | None |

All five methods give the same local ring whenever it exists. In the timed replay the ring is computed locally on purpose. Of 2,480 room tip errors for `natural`, 2,216 have an available matching ring. The [separate 50-case sweep](basis.md#a-wrong-answer-with-an-exact-image) actually projects through both reconstructions and verifies why the common map cancels.

Several plausible test setups missed the fault completely. With identity application offsets, `natural` passes. With changes 5 ms between targets, the cutoff and target are always on the same side, so `deadline` passes. For changes exactly on targets and only 10 ms of notice, `receipt` happens to pass. These checks run on every matching schedule.

## What was available?

| Required output | Tracked | Estimated | Unavailable |
| --- | ---: | ---: | ---: |
| Tip ring | 13,632 | 2,048 | 2,752 |
| Projected bearing | 15,872 | 768 | 1,792 |
| Tip in room | 13,216 | 1,152 | 4,064 |
| Projected guide | 13,488 | 640 | 4,304 |

There are 768 draws with a tracked bearing but no complete ring. A valid orientation remains useful for a direction readout. It does not supply the hand's position.

| Changed policy | Consequence relative to the required outputs |
| --- | --- |
| `assume` treats an unknown change as identity | Added 2,656 unsupported room tips and 2,512 unsupported guide projections |
| `suppress` requires a room link even for local results | Lost 2,128 rings and 2,464 bearings |
| `promote` labels every valid member tracked | Mislabeled 2,048 rings, 768 bearings, 1,152 tips and 640 guides |
| `discard` removes any result that uses an estimate | Lost those same counts of available outputs |

All four of those methods have zero displaced pairs where both answers exist. By that one measure alone, even guessing the unobserved room placement would pass.

Comparing to the **unaltered motion path** tells a different story. The mean ring error for `paired` is 2.379 px over 15,680 comparable rings. For `discard` it falls to 0.074 px over 13,632. The method simply omits the estimated rings. On the common tracked subset both methods return identical coordinates. Even those tracked rings can differ from the ideal motion by 11.040 px due to the early revision. Conversely, 960 of the 2,048 estimated rings fall on the ideal path within tolerance. Labels and measured errors answer different questions.

## Inspect one absence and return

Read [trace.tsv](trace.tsv) with the [timeline](recovery.svg). The trace uses independent motion, the nonidentity offset, the broken link, changes at 90 and 150 ms, 30 ms of notice, staggered loss, held estimates and late delivery.

- `PO` lists position then orientation. These are the scripted flags **before** packet delivery. At 160 ms no record arrives for that target. The figure marks this with a cross even though the script has underlying flags.
- `80.1` means the second revision for target 80 ms. The final digit is a revision index starting at zero. `NA` means no key or no numerical comparison.
- `RBPG` gives the tip ring, bearing, room pen tip and projected guide, in that order. `T` is tracked, `E` is a valid estimate, and `-` is unavailable.
- At 120 ms `-E--` is possible. At 130 ms the bearing is tracked even though view position is missing. At 150 ms the estimated ring is 37.340 px from the unaltered path. Its room alignment is still unknown.
- At 170 ms the result is `TT--`. At 180 ms an independent mapping is supplied in time for this draw. The result becomes `TTTT`. The fixture does not estimate calibration from the returning hand.

## Reproduce a comparison

From the repository root, print the aggregate table or one row for each schedule, method and output.

```sh
python -B -S studies/reacquire/measure.py totals
python -B -S studies/reacquire/measure.py runs
python -S studies/reacquire/check.py
```

In [totals.tsv](totals.tsv) the columns from `targets` through `E_ring_on_path` repeat for all four output rows. Count them once per method. From `output` onward each row concerns that output only. `mean` and `peak` compare to the supplied estimate. The columns ending in `_to_path` use the unaltered path. Both use `compared` as the denominator for the mean. Missing and extra outputs contribute to neither distance.

Beyond the [original plan](plan.md), [check.py](check.py) covers all 90 combinations of view component states, active or inactive hand states and room alignment. It also varies app offsets between two changes. A separate control permutes four delivered records in all 24 orders. A higher revision reports hand loss on the same target. The guide remains available, the hand stays absent until a newer return, and records from adjacent targets cannot replace it. These supplemental controls do not enter the totals.

The grid deliberately repeats some identical observations. Its counts describe this particular stress test. They are neither independent trials nor estimates of rates on a device. There is no packet jitter distribution, lens distortion, compositor, tracking hardware, human judgment or external drift correction in this model.
