# What was computed

[Decision](README.md) · [First plan](plan.md) · [Boundary test plan](edge-plan.md) · [Exploratory subset](selection.md)

From the repository root, with Python 3.10 or later, run

```sh
python -B -S studies/eyes/check.py
```

The [script](check.py) reads local files, recomputes every rendered comparison, rebuilds the [diagram](figure.py) and compares the results with the saved tables and SVG. It uses the standard library and two original sibling modules, [loom.py](../shuttle/loom.py) and [samples.py](../shuttle/samples.py). No downloads, browser or file writes. It checks the connections between the search record and the review. Verifying the observations requires reading the [linked sources](observers.md) separately.

An optional [browser check](verify.mjs) uses Playwright and Chromium if already installed. Run `node studies/eyes/verify.mjs` from the repository root. It loads the local [scanline printer](../shuttle/print.js) and [scene](../shuttle/loom.js) into an offline page. It draws the marks as projected rectangles, preserving the original foreground mask. At the displayed origin all 864 first-test rows, 1,728 follow-up rows and 96 proposed trials agreed with the analytic counts. This checks source pixels in browser memory. It does not time playback or record a physical screen.

## Which geometry?

Use the 416 × 240 source raster, pixel centres, a 64° horizontal lens and frames 0 through 40. At frame n let t = n − 20. The boat centre is at −20 + speed × t. The point leads by 70 units. In flat mode scroll the image by −t. In turn mode yaw the camera by t × 64° / 416. In hold mode keep it fixed.

The two peg stations are 0 and 70. Compare projected point and peg coordinates at each frame using the sibling camera. The first sample on or beyond each station is the crossing. The leftmost peg at frame 0 and at the demo entry frame 5 predicts the same answer on [all six paths](pegs.tsv). Each path repeats under two tiles and three grid rules. The paint never changes the geometric order. The timing still varies.

| Travel per step | Round peg | Diamond peg |
| --- | ---: | ---: |
| 4 | 8 | 25 |
| 5 | 10 | 24 |

For the stitch, independently intersect the pixel-centre rays with the reference plane. With horizontal distance q from the principal point after undoing scroll, focal length f, and yaw sine s and cosine c, recover the station as (cq + sf) / (c − sq/f). Divide vertical distance from the centre by the same denominator. Subtract the shuttle centre from the station to find local X. The foreground peg hides world stations [65, 75) at Y ≥ 1. The script checks every surviving local cell and screen address against the sibling renderer's visible inlay. It uses reference-plane coordinates because the camera turns about its centre.

The stitch occupies local X in [48, 51) and Y in [−1, 2), or [−4, −1) when raised. Within the three by three cells, the falling mark runs from top left to bottom right. The rising mark runs from bottom left to top right. They share the centre. On the patterned square the chosen diagonal requests 5 of 16 white ranks and the field requests 11. The opaque square requests 0 and 16. A pixel is white if its tile rank is below its request. Subtract the rule's horizontal shift before adding the chosen tile origin.

## What information is available?

Fix view, speed, tile, grid rule, onset, origin and print treatment. Each label sequence occurs once.

| First | Second | Binary answer |
| --- | --- | --- |
| Falling | Falling | Same |
| Falling | Rising | Different |
| Rising | Falling | Different |
| Rising | Rising | Same |

Both slants project onto the **same set of visible screen addresses** at each event. Outside this set, all four trials are identical at that time. Therefore two alternatives with identical bits at those addresses also have identical complete images. For scalar white or change counts, the rest of that frame adds the same constant to either slant. This argument requires conditioning on the exact setting. It does not require finding the patch by eye.

Group the four rows by identical available information. In each group count the more common answer. Add these counts and divide by four. This is the best accuracy a deterministic lookup could have under these weights. Randomizing cannot improve it. With only one flash, each available slant pairs with one same and one different label. Even a complete view of that flash scores at most two out of four. With both flashes, a collision at either event still forces a tie in each group. If both distinguish the slants, all four labels are recoverable. This works for an image, for the number of white dots, or for one or more boundary counts. The ordered task has four unique labels, so its best score is the number of distinct observed groups out of four.

A plain example comes from [the first four printed trials](protocol.tsv). The first event changes 0 dots each way if falling and 4 each way if rising. The second changes 5 each way regardless of its slant. A count lookup knows the first slant. In each group its binary response must be wrong once. The ordered response can recover two of four, twice the one-of-four score available with no information.

## Read the data

All tables use a header and tabs. A **setting** is one four-label group. Subsets and controls reuse settings. These totals describe enumerated combinations, including many repeated visual outcomes.

- [probes.tsv](probes.tsv) contains the first design. For each of three views, two speeds, two tiles, three grid rules and six starts, it records all sixteen origins in each of four treatments. The starts are 4, 8, 12, 16, 20 and 24. The next flash is always eight frames later. At the requested cadence a single flash lasts 200 ms and the onsets are 1.6 seconds apart. The four cases are the original printed stitch, the raised printed stitch, the original location printed opaque and the raised opaque version called **both**.
- **h1, h2** count different pixels between falling and rising at the first and second flash. **w1, w2** are absolute differences in white counts for the same alternatives. Each field is a string of sixteen hexadecimal digits, one per origin in order x + 4y. The leftmost digit is the default origin (0, 0). Read these as strings to preserve leading zeros.
- [summary.tsv](summary.tsv) partitions each subset into five exclusive outcomes. **lost1** and **lost2** mean only the named event was identical between slants. **lost_both** means both events were. **shortcut** means the two white counts suffice. **pass** means both flashes distinguish slants while the pair of white counts cannot solve equality. **shown** is just the first origin. **all** includes it.
- [edges.tsv](edges.tsv) covers the raised opaque version, with starts 4 through 27. **print** retains the ordinary moving inlay except for the opaque square during each flash. **band** keeps the upper half of the inlay white on every frame. Here h1 through w2 are single integers since opacity makes them independent of origin. **in1, in2, out1, out2** encode absolute differences in change counts between the two alternatives as sixteen digits each. Compare each flash to the adjacent ordinary frame before or after, holding screen coordinates fixed. All adjacent samples are verified to belong to the upper half of the moving inlay.
- [edge-summary.tsv](edge-summary.tsv) gives overlapping checks. **arriving** counts settings solvable from the two incoming counts. **leaving** uses the two outgoing counts. **joint** uses both directions at each event. **passed** requires both image distinctions and no solution from white totals or joint change counts. **aligned** counts settings where every cell projects to exactly one visible pixel at both flashes. For these, comparing cell-aligned masks yields 0 changed pixels for the same diagonal and 4 for different ones. Turning at speed 5 with onset 26 breaks that one-to-one mapping at the second event. Only two pixels differ between its slants. The test leaves aligned comparison there open.
- [matched.tsv](matched.tsv) intersects passing starts across all three rules for each exact view, speed, tile, origin and backing. A dash marks no such start. The target of four common times per combination was a design choice in the [follow-up](edge-plan.md).
- [protocol.tsv](protocol.tsv) lists the two 48-clip proposals selected [after inspection](selection.md). Here the four event fields are actual counts of changed pixels in the patch for the given slants. [scores.tsv](scores.tsv) gives numbers correct from those counts at known settings. The table order documents the design. Presenting that order would reveal the answers.

## Where this stops

These are computed source pixels and planned exposures. There is no measured display cadence, magnification, viewing distance, retinal image, gaze trace, reaction time, comfort rating or play result. A single revealing corner pixel, a spatially weighted change measure, an afterimage, timing regularity or an unintended aid from the surrounding artwork could still matter. The solid area changes the object itself. The reviewed studies do not calibrate this stimulus. A future test needs a captured-output check and actual observer reports.
