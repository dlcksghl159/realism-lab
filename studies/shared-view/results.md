# The same join under six checks

[Study](README.md) · [Plan](plan.md) · [Projection math](math.md) · [Measurements](measure.py)

All cases use invented geometry. Angles, distances and counts describe this fixture only. The 2D and 3D calculations agree to within 0.0000001 px in the checks. We report one set of counts. Table values ending in `px` are in final display units. A number after a ramp name gives its half-width in pixels.

## Where the centers go

Sweep a chart landmark from −80 to +80 px in steps of 1 px. Repeat at each depth. Each endpoint camera alone contains exactly one center at every position. On the aligned plane every composition also has exactly one. Off that plane the counts change.

| Composition | Near at 2 m, 161 positions | Far at 6 m, 161 positions | Far minimum slope |
| --- | --- | --- | ---: |
| A alone or B alone | Always one | Always one | — |
| Hard cut | 48 missing | 48 doubled | — |
| Fade 30, cubic color weights | 11 doubled | 107 doubled | — |
| Linear 30, moving camera | Always one | Always one | 0.2 |
| Cubic 30, moving camera | Always one | 3 tripled | −0.2 |
| Linear 48, moving camera | Always one | Always one | 0.5 |
| Cubic 72, moving camera | Always one | Always one | 0.5 |

All other positions had one center. The [full counts](centers.tsv) include locations and weights at q = 0. A cut loses the near point from −24 through +23. At +24 the right camera places it exactly on the boundary and owns it. Reversing the sign of the shift doubles the far point over the same interval.

The fade counts positive contributions before rasterization. At q = 0 each of the two near contributions weighs 0.028 and each far one weighs 0.972. A visibility threshold could change either count. The 30 px cubic camera draws three full-strength copies at each of q = −1, 0 and +1. A coarse sweep can miss the reversal.

## Check both parts of a transition

Hold q = 0. Separate the cameras by moving each one 1 cm per sample for 30 steps, then return over 30 steps. In 2D each camera moves by 1.6 px per step. Only positions are specified.

- On the cut, the near point disappears at indices 1–59 and the far point doubles over the same indices. The color fade gives two locations on both layers for those 59 samples.
- The 30 px cubic camera has a zero slope at indices 25 and 35 on the far layer. Indices 26–34 show three copies. Restricting inspection to either end of the movement would miss the failure entirely.
- The same cubic exceeds the chosen derivative budget at indices 13–47 on both off-plane layers. Linear 30 exceeds it at 19–41 while still showing one center. The two wider ramps meet the budget throughout.

The return sequence mirrors the outgoing sequence. This checks consistency across poses. There is no filter or time delay here. [Motion results](motion.tsv)

## Compare the overlay with the picture

Measure the distance between a pin and the only displayed center on each of the 161 chart positions. The midpoint method draws the chart's original position. The one-step method blends endpoint projections using that original position. The solved pin uses the [inverse of the displayed map](math.md#place-the-pin).

| Camera | Depth | Midpoint peak | One-step mean | One-step peak | One-step errors over tolerance |
| --- | ---: | ---: | ---: | ---: | ---: |
| Linear 48 | 2 m | 24 px | 3.58 px | 8 px | 142 |
| Linear 48 | 6 m | 24 px | 3.58 px | 12 px | 94 |
| Cubic 72 | 2 m | 22.62 px | 3.49 px | 5.20 px | 160 |
| Cubic 72 | 6 m | 24 px | 3.58 px | 7.38 px | 142 |

Each method also passes all 161 points on the aligned plane. The solved pin passed all six rows including that plane, both for display position and for the trip back to the chart. At q = 0 even the two incorrect approximations work. Move the target away from center to expose the difference. [Full placement table](pins.tsv)

## Turn the join

With a horizontal shift of 24 px and a horizontal dividing line, the shift runs **along** the line. There is no component across it. The hard cut has one owner per point. Yet a target crossing the line moves from +24 to −24 px horizontally. With a 30 px linear ramp the normal slope stays at 1 and the horizontal shear reaches 0.8 px for each vertical pixel. A counter that only checks how many copies exist misses both problems.

Now cross four eye offsets, three alignment depths, five actual depths and five normals. That gives 300 cases for each width and ramp. The [sweep](sweep.tsv) counts negative minimum slope, zero minimum slope and a derivative change above 0.5. The last column can include the first two.

| Ramp | Negative | Zero | Over budget |
| --- | ---: | ---: | ---: |
| Linear 30 | 22 | 1 | 130 |
| Cubic 30 | 36 | 0 | 165 |
| Linear 48 | 9 | 3 | 75 |
| Cubic 72 | 9 | 3 | 75 |
| Linear or cubic fitted to largest layer shift, each | 0 | 0 | 0 |

For example, let the eye offset stay at 0.30 m, keep the 3 m alignment and add a 12 m point. The displacement grows from 24 to 36 px in magnitude. Cubic 72 still has one center per point but its derivative change rises to 0.75. Holding the budget requires a cubic half-width of **108 px**, or reducing the offset to **0.20 m** at the old width. That second choice changes both endpoint images.

Across the 12 combinations of eye offset and alignment depth, the computed half-width exceeds 72 px in **5 linear and 7 cubic** settings. Each setting appears 25 times in the sweep. Widths this large may conflict with the part of the image reserved for each endpoint. The [fixed-width follow-up](edges.md) checks when a change of ramp can help. [Required widths](widths.tsv)

## Count pixels separately

A 1 px stripe at the center of the far layer covers 5 px under Linear 30 and about 10.15 px in three intervals under Cubic 30. At other positions even the latter can yield one connected run. On the near layer a stripe can miss all samples while still having one center. [Original 641-position scans](raster.tsv) and the [wider follow-up](sampling.md) distinguish these cases.

## Give each required view its copy

In independent side-by-side views both 480 × 540 cameras can see the same marker. Prescribe one copy for A, B or each. Swap their viewports and repeat for six fixtures. A and B now identify the recipients, independent of side.

| Method | Missing copies | Extra copies | Cases with correct total but wrong owner |
| --- | ---: | ---: | ---: |
| Send to every view | 0 | 4 | 0 |
| Draw only the first eligible copy | 2 | 0 | 0 |
| Remember the original side | 2 | 2 | 2 |
| Check each current recipient | 0 | 0 | 0 |

The first eligible policy removes a required copy in both two-recipient cases. Remembering a side passes a total count in all six fixtures, including both failures after the swap. Store the intended audience with the cue. Look up the current viewport for each recipient at presentation time. [Per-case records](roles.tsv)

## What the verifier does

[Independent checks](oracle.py) project through full lenses and 2D scrolling layers, cast rays back to the known planes and compare every main center. The checker compares root counts with exact polynomial extrema and the centered locations with closed-form roots. It includes a linear plateau, a cubic zero slope, roots at turns, exchanged cameras and reversed normals. [The verifier](check.py) also clips exact rational sample positions against stripes independently of the scan accumulator, checks area and recipient counts, and compares regenerated tables and SVGs with the saved files. No external source is fetched during verification.
