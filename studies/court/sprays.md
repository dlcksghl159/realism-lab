# The cutoff that won at rest

A cutoff fitted to centered texels reduced mean area error from **0.828 to 0.105 percentage points**. Shift the mask by half a texel and the same fit increased mean error slightly, from 1.578 to 1.589 points. On one maple at seven texels across, the aligned fit lost eight points to the original setting after translation.

The [plan](spray-plan.md) specifies the held-out cards, eight offsets and movement test. We fit from each card's center and evaluate on the same card at new offsets. The shader settings were chosen separately, after inspecting one card per original atlas row. The remaining ten cards and six sizes give 60 cell and level pairs. All measurements use the alpha of the decoded original WebP.

| Setting | Center area error, points | Shifted area error, points | Shifted local error | Error change |
| --- | ---: | ---: | ---: | ---: |
| Base cutoff 0.5 | 0.82779 | 1.57759 | 0.07390 | 0.08420 |
| Level fit at texel centers | 0.10495 | 1.58942 | 0.07470 | 0.08603 |
| Three settings by row | 0.84195 | 1.20480 | 0.07433 | 0.08495 |

The three settings pass the planned group rule. They reduce mean shifted area error and add 0.00075 to mean change error, within the 0.01 allowance. They still increase shifted area error in 27 of 60 pairs and change error in 31. The largest change penalty is 0.01839 on a grass sprite at seven texels.

| Held-out family | Pairs | Base shifted area error | Per-level fit | Row setting |
| --- | ---: | ---: | ---: | ---: |
| Ginkgo | 12 | 1.025 | 1.294 | 0.936 |
| Maple | 12 | 1.233 | 2.101 | 1.082 |
| Pine needles | 6 | 1.425 | 1.302 | 0.770 |
| Fern | 12 | 1.567 | 1.481 | 1.700 |
| Grass | 18 | 2.234 | 1.613 | 1.280 |

**Decision.** Keep the three values as a starting point for the sprays. For fern cards, start at the old 0.5 and check the actual screen motion. The fern exception follows from inspecting the held-out family. It needs confirmation on fresh examples. Do not infer a general plant preset.

## Why two measures disagree

The mean signed difference can cancel across a silhouette. A missing leaf on one side can balance an extra opaque patch on the other. For the change score, subtract true box occupancy from displayed binary coverage at each pixel. Then subtract that signed residual at rest from the one after translation before taking absolute values. This penalizes an invented change and a missed change.

The test shifts by exactly half an output pixel along one or both axes. The next finer binary occupancy grid represents half a pixel per sample, so a shifted two-by-two integral is exact for this test. The shader's alpha is instead bilinearly sampled from the selected level. We exclude one pixel on each side. This isolates the interior. It cannot detect leakage across a tile boundary. A camera orbit, arbitrary footprint, mip transition, anisotropic sampler or cutout in a shadow map requires its own check.

## Reproduce

The [table](sprays.csv) contains the development cards too. The first command below summarizes it without optional packages. The second runs a direct independent integration over the original raster. The last three use the local art dependencies and the updated [skill tool](../../skills/realism-lab/scripts/alpha_mips.py).

```sh
python -S studies/court/sprays.py
python tests/test_tiles.py
python studies/court/leaves.py
python skills/realism-lab/scripts/alpha_mips.py .local/court/site/gear/shoot.webp --tile 1 1 4 4 --motion --candidate 0.496
python studies/court/sprays.py --write
```

Keep the source mask separate from its tested mip levels. `--candidate` changes only the latter. The [earlier conifer test](../docks/canopy.md) changes geometry and viewing angle. Here we changed only sampling.
