# The triangle outside the wing

[Compare the landing](https://dlcksghl159.github.io/realism-lab/reed/bench.html#wing) · [Plan](shape-plan.md) · [Why we first tried depth](coverage.md) · [Apply this check to another model](../../skills/realism-lab/references/layers.md)

![Two views of a half-folded bird. The first column shows a flat triangular extension. In the second column, the feathers define the edge.](shape.webp)

**The game leaves the inner sheet out.** At 7.660 seconds into the dive two hard corners stick out beyond the feathers. The first [depth experiment](coverage.md) was successful by a misleading criterion. It preserved every occupied sample, including the corners.

## Trace the empty space

Take the same ID masks. Draw the bird without the backing. Mark empty pixels connected to the image border by a chain of empty horizontal or vertical neighbors. Then add back the sheet and check what is behind it. In the top view above, the sheet was the only geometry at 544 samples. All 544 belonged to that exterior. Its smooth edge cut across the direction of the feather shafts. This view motivated the check.

| Views | Only the sheet | Connected to exterior | Inside enclosed gaps | Biggest enclosed area, before → removed |
| --- | ---: | ---: | ---: | ---: |
| [Initial](shape.csv) · 600 × 450 | 9,442 | 9,367 | 75 | 100 → 100 |
| [Intermediate](middle.csv) · 600 × 450 | 8,459 | 8,385 | 74 | 121 → 121 |
| [Initial](large.csv) · 1,200 × 900 | 37,745 | 37,445 | 300 | 335 → 335 |
| [Intermediate, half density](thin.csv) · 1,200 × 900 | 34,022 | 33,703 | 319 | 502 → 502 |

Each row pools 174 views with some positive wing spread. The extra 12 folded controls in each CSV are excluded. We added the larger grids as a sensitivity check after seeing the first two results. The final row changes body feather density and resolution together. All views include clear margins. [Layer tests](../../tests/layers.mjs) compare the flood against graph connectivity on 148,612 small grids and neighborhood choices.

In the first run the total area of all enclosed space rose from 3,044 to 3,115 pixels after deletion. A change in connectivity can classify previously exterior air as a new pocket, so this difference need not equal 75. The largest enclosed regions include natural gaps around the body. A pixel connected to the outside can also be part of a bad crack. Inspect the images.

## A more complicated attempt

We fit a [ruled surface](lining.mjs) through interpolated positions of the 22 long shafts, from 4% of the way down each vane to several candidate endpoints. Fade the new shape in from a folded pose. Keep the depth priority fixed. In the initial sweep the 40% and 56% lengths had exactly the same occupancy as deletion. The 72% length covered two exterior samples. The 88% length covered nine exterior and one enclosed sample. The other visible sheet samples covered existing geometry. At twice the dimensions, the 56% strip filled one enclosed pixel per set.

Removing the backing saves **1,230 vertices and 2,240 triangles** per bird. It also removes the need to carry a special depth rule into the runtime and the asset. The [depth tests](coverage.md) and [cadence study](cadence.md) can still build the original geometry. The [test](../../tests/layers.mjs) compares every remaining wing attribute and triangle index with the original after excluding those grids, in six poses.

## What changed in shadow

Using the same [shadow setup](coverage.md#hold-the-view-still-and-change-the-shadows), keep the simplified bird in view and vary the caster. Removing the backing left 13,549 previously covered depth samples clear over 31 maps. Of those, 13,405 connected to the exterior and 144 were enclosed. In 186 color views, 19,523 pixels moved at least 16 codes in one channel. The largest change was 89. The [rows](cut.csv) repeat depth counts once per direction. Sum one direction per time for depth.

The [branch collision test](grip.md) again found all 9,011 planted samples and zero unintended intersections across 11,200 times at both detail settings. The tests cannot rule out a brief gap at an untested view, another cutout threshold or after retopology.

## Repeat

Run from the repository with dependencies and Chromium installed. The reference GPU and software path are described in [the first sweep](coverage.md#repeat).

```sh
node tests/layers.mjs
node studies/reed/shape.mjs --d3d11 first.csv
node studies/reed/shape.mjs --d3d11 --extra second.csv
node studies/reed/shape.mjs --d3d11 --double high.csv
node studies/reed/shape.mjs --d3d11 --double --extra --half low.csv
node studies/reed/cast.mjs --d3d11 --cut shadow.csv
```

In the shape CSVs, `value` is −1 for removal, 0 for the original backing with tapered depth and a fraction for a fitted endpoint. `inner` and `outer` describe samples occupied only by the backing. `empty`, `count` and `largest` describe all enclosed air in the current mask. `lost` and `gained` compare occupied pixels to the original. `leaked` would catch a pocket of the bare wing opening to the exterior when adding geometry. It should always be zero for this construction.
