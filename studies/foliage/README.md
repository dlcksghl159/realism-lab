# A full canopy can still lose the wrong branches

A cutout is binary. Several source texels may collapse into one distant texel, and a new cutoff can restore the total area. Does it also restore the *right pixels*?

| Evaluation | Default | Area-fitted | Better / worse / tied |
| --- | ---: | ---: | ---: |
| Whole-mask area error, percentage points | 0.89756 | 0.02210 | 143 / 0 / 7 |
| Whole-mask local error | 0.04478 | 0.04592 | 18 / 110 / 22 |
| Held-out area error, percentage points | 0.93848 | 0.69499 | 70 / 57 / 23 |
| Held-out local error | 0.04774 | 0.04906 | 6 / 96 / 48 |

All values are means over 25 masks × 6 levels. Lower is better. Weights are equal per mask and level. One image contributes six correlated observations.

## Method

From the [intake screen](../intake), select the Nature entries that triggered `JPEG_ALPHA_PATH` and supplied a standalone `Alpha/1k/png` map. This produced 25 masks. The selection favors a particular export path and provider.

1. Read the mask as linear data. Threshold at **≥ 0.5** to get the full-resolution reference. One RGB mask has identical channels, so use red. The others are grayscale.
2. Repeatedly average adjacent 2×2 cells of the original alpha and, separately, the full-resolution binary mask. The latter gives each cell's true occupancy fraction in this model.
3. Compare fixed 0.5 with a cutoff minimizing the difference in total occupied area. Fit separately per level. Use positive observed alpha values, the original threshold and 1 as candidate cutoffs. On a tie, prefer a candidate nearest the original cutoff. Keep empty samples out.
4. **Area** is 100 × the absolute difference between two means. **Local error** is the mean absolute difference of corresponding binary predictions and occupancy fractions. A rule can improve one while worsening the other.
5. As a transfer check, fit only the top-left and bottom-right quadrants. Evaluate on the other two quadrants. This split shares an image, species and layout with training. The fitted whole-image result directly rewards the objective used for fitting.

This model omits projection, texture compression, trilinear and anisotropic filtering, alpha-to-coverage, animation and temporal reconstruction. Local error cannot tell which branch matters to a silhouette. Judge near outline, distant density and flicker on the target. The separate Blender scene uses a strict `> 0.5` test on its own inputs.

## Replay

```sh
python studies/foliage/analyze.py
```

For a new run with NumPy and Pillow, retrieve only the [pinned CC0 inputs](../assets.lock.json) for this study.

```sh
python studies/fetch.py foliage --download
python studies/foliage/analyze.py --live-cache
```

[Original measurements](snapshot/measurements.csv) · [Breakdown by level](snapshot/summary.json) · [Tool to test your own mask](../../skills/realism-lab/scripts/alpha_mips.py)
