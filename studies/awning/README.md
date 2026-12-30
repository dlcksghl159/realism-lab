# A centered photo with 85% of the kite missing

We took these pictures from the same point on a moving tram. Both use the same lens, timing, steering and flight. The camera successfully put the marked wisteria kite in the middle third in both. Only the station changed.

![Two frames from the tram. The roof cuts across the first purple kite on the left. On the right the roof ends earlier and the full flower is visible.](canopy.webp)

In the left photo, only **696 of 4,634** in-frame paper pixels survive the long canopy. In the right photo all 4,634 do. Shortening the canopy by two bays keeps the camera behavior. This comparison uses the bodies of the kites. It excludes lines, ribbons and interface ink.

[Take this shot](https://dlcksghl159.github.io/realism-lab/sky/#en/1/1001/blend/1/21/0/0/21/1) · [Controls and code](../../web/sky/) · [What prompted the test](plan.md) · [Original point study](../presets/) · [Every camera run](shots.tsv) · [Body counts](masks.tsv) · [Additional test](after.md)

## The same error survived both camera edits

The earlier photo rule asked for a centered print. We added an independent question. Does the segment from the eye to the marked center cross the scenery? Keep the original choice of subject to isolate this change.

| Camera | Center in crop | Also clear, long roof | Also clear, short roof | Ticks with no trio center in frame | With no clear trio center, either roof |
| --- | ---: | ---: | ---: | ---: | ---: |
| Blend | 35 / 48 | 31 / 48 | 35 / 48 | 117 | 117 |
| Reserve | 48 / 48 | 44 / 48 | 48 / 48 | 224 | 224 |

All eight newly obstructed marks are kite 0 in **Wisteria Crossing**, settings 0000, 0001, 1000 and 1001, once per edit. The pair above is 1001 with Blend. Mark the closest in-frame kite at the lower height, with group tracking on, then release the camera. The shutter opens after 350 ms. The shorter roof wins the [first decision rule](plan.md) and becomes the default.

Why didn't group loss move? One blocked member is easy to overlook if the metric only asks whether *anyone* remains visible.

| Flight | Camera | Ticks with no trio center, before → after long roof | Projected center observations blocked by the long roof, all four |
| --- | --- | ---: | ---: |
| Cranes | Blend | 34 → 34 | 12 / 1,038 |
| Cranes | Reserve | 66 → 66 | 8 / 906 |
| Wisteria | Blend | 40 → 40 | 142 / 1,018 |
| Wisteria | Reserve | 76 → 76 | 110 / 882 |
| Silk | Blend | 43 → 43 | 126 / 1,013 |
| Silk | Reserve | 82 → 82 | 94 / 870 |

Each camera gets 48 traces of 22 ticks, including the press and the photo. The same viewpoints recur. There are **528 distinct queries per town** by flight, height, tick and kite. Eye and subject positions do not depend on the camera edit. Of these segments, 44 met scenery with the long roof and none with the short roof. Counting only projected centers and counting repetitions, the losses are 280 of 3,069 under Blend and 212 of 2,658 under Reserve. The [interval log](intervals.tsv) gives first tick, last tick and length for every projected blockage. A dash means none. [Face indices](rays.tsv) are zero-based within that town. A value of −1 means clear.

## The center cannot measure the missing paper

At exposure, 228 of 384 centers project inside. Under the long roof, **20 of the 198 clear centers** still lose at least one body pixel to scenery. One unmarked carp keeps just 4,746 of 5,332. Conversely, 9 of 30 blocked centers retain at least half the paper that was in frame. The other 21 fall below half, including eight marked flowers.

Across all 384 body observations, other kites remove 728 pixels before we add the station. The largest relative overlap among centers in frame is 70 out of 2,604, on the third carp in 0000 with Blend. After that step, the long town removes 81,894 pixels and the short one removes zero. These are sums over repeated images. No marked body loses area to another kite here. The worst marked body keeps 15.02% under the long roof and the worst keeps 100% under the short one.

We used the same [curved paper meshes](../../web/sky/sails.mjs) and [renderer](../../web/sky/coast.mjs) in a 960 × 540 single-sample ownership pass. Draw one textured body with alpha at least 0.5, then four together, then the four behind each town's depth. Count samples by body ID after each pass. The illustration uses antialiasing, shading and the strings. Do not count its compressed pixels to reproduce the table.

## A second denominator changed one result

This was a [follow-up](after.md) after inspecting the counts. [Virtual KITTI](https://europe.naverlabs.com/research/computer-vision/proxy-virtual-worlds-vkitti-1/) separates truncation from occlusion. The [BOP toolkit](https://github.com/thodan/bop_toolkit/blob/master/scripts/calc_gt_info.py) uses extra canvas space to measure the full silhouette. We used the ideas to ask how much of the *entire* paper survives. The original scene and all masks are ours.

We rendered each isolated kite again at 2,880 × 1,620 with the same number of pixels per projected unit. Every vertex stayed inside the wider view. The central rectangle disagreed with the first draw in seven of 384 records, by one pixel apiece. Five original counts even exceed the new whole count by one. We retained both readings. Ten bodies with their center inside straddled the frame. All 156 bodies with their center outside were entirely out of frame. That last observation is specific to this sample.

| Cohort | Count | Below half of in-frame area, long / short | Below half of whole area, long / short |
| --- | ---: | ---: | ---: |
| Marked | 96 | 8 / 0 | 8 / 0 |
| Other center inside | 132 | 13 / 0 | 14 / 0 |
| Center outside | 156 | Undefined, empty crop | 156 / 156 |

Find crane 0 in Blend, 1100. The long roof leaves the same **1,853 pixels**. Divide by 3,683 in the original rectangle and it keeps 50.31%. Divide by 3,753 on the larger sheet and it keeps 49.37%. The new denominator alone reverses the label. Half is a sensitivity test. We have no measured threshold for recognition or comfort.

## Reproduce and challenge it

Run the first command with Python 3.10+ and Node 22. For the other commands use the repository's npm dependencies and Playwright browsers with WebGL 2.

```sh
python -B -S studies/awning/check.py --full
node studies/awning/masks.mjs --compare
node studies/awning/masks.mjs --extended --compare
```

- The [first segment calculation](lines.mjs) uses two-sided triangle intersections and excludes both endpoints. The [second](exact.py) reads the same Float32 triangles and re-derives each endpoint. It checks signs of integer tetrahedron volumes and orders hits with rational fractions. All 1,056 nearest-face decisions agree. This tests our implementation against the recorded geometry. An engine could supply different geometry. The verifier rejects a nondegenerate in-plane case for further inspection.
- [Check](check.py) also integrates the two cameras, reconstructs every interval and checks against the previous photo rule. [File hashes](files.tsv) use LF for text. [Extended counts](borders.tsv) and their [checker](borders.py) are separate.
- We repeated the original and extended passes in Chromium 145.0.7632.6 on Windows with D3D11. Both repeats matched the stored tables exactly. For another browser set `BROWSER` to `firefox` or `webkit`. In Firefox 146.0.1 and WebKit 26.0 respectively, 545 and 485 of 1,536 primary counts differed from Chromium, by at most five pixels. No in-frame half-area label changed. For the 768 additional readings, 417 and 390 differed, with maximum differences of 12 and 9.
- Treat a half-area test as a comparison of twice the count and the denominator. Allowing the largest observed deltas independently gives margins of 15 for the first test and 22 for the second. Eight unmarked crane records under the long canopy fall inside both caution bands. The single denominator reversal is outside both. These bands describe this run and give no guarantee for other hardware.

No change to the [original study](../presets/) is needed. Its point result answers the specified question. Once a scene includes real obstacles, preserve that result alongside the subject's actual coverage. Check what the player must recognize before deciding whether to change the lens, the level or the task.
