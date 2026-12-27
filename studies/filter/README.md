# When a single floor decides a benchmark

In a simplified specular test, adding a roughness adjustment made **35 of 64 materials worse**. Averaging the absolute errors across all materials made the same adjustment look spectacular.

| Slice | Materials improved | Change in pooled error | Median material change |
| --- | ---: | ---: | ---: |
| All | 29 / 64 | −72.839% | +7.177% |
| Remove the largest baseline contributor | 28 / 63 | +0.385% | +10.065% |
| Remove exact mirror configurations | 32 / 64 | −13.685% | −1.123% |
| View aligned to the surface normal | 29 / 64 | +4.177% | +10.036% |

Negative values mean less absolute error. [Remove the outlier interactively](https://dlcksghl159.github.io/realism-lab/#findings) or inspect the [2,944 rows](snapshot/measurements.csv). The table rounds once to three decimal places. The web view rounds from the raw rows to two.

**Decision** — do not adopt one roughness boost across all assets. Inspect a nearly smooth and a rough material under moving glancing light. Track absolute changes and per-material regressions. Check the roughness floor in the renderer. [Moving-light follow-up](../sweep).

## How the comparison works

Specular shading is nonlinear. The average of many bright and dark reflections can be different from one reflection evaluated at the average normal. Our target for each square footprint is the mean radiance after shading every texel independently. It is a synthetic reference for this particular integrand.

1. Lock 64 previously unused [Poly Haven](https://polyhaven.com/textures) 1K OpenGL normal and roughness pairs. For each of asphalt, metal, fabric, wood, rock, brick, terrain and plaster-concrete, draw eight without replacement from a sorted eligible catalog, removing earlier picks and 22 pilot IDs, in that order. Python seed 417. The [locked cohort](cohort.json) fixes membership if the catalog changes. Some materials fit multiple categories.
2. Decode RGB normals to [−1,1] and normalize. Read roughness from red, clamp to [0.12,1] and crop both maps to a common full 16-pixel grid from the top left. Test square 4×4 and 16×16 footprints on that grid.
3. Evaluate the same linear dielectric GGX specular term, including the light cosine, at every scale. Input is one directional white light, F₀ = 0.04 and perceptual roughness `r`, with GGX `α² = r⁴`. Mask back-facing views and clamp light incidence at zero. The code uses a height-correlated Smith visibility term and Schlick Fresnel. The categories name the source maps. Even the metal group uses this dielectric model.
4. Test three normal-incidence configurations and twenty off-axis ones. For view 0°, lights are 8°, 30°, 60° in one plane. For views 25° and 55°, lights are −55°, −25°, 8°, 30°, 60° along both tangent axes. This deliberately includes exact reflected directions.
5. The `mean` baseline shades the normalized mean normal with mean roughness `r̄`. The `variance` candidate changes roughness to `min(1, r̄⁴ + 2(1 − clamp(length(meanNormal), 0, 1)))^0.25`. The separate `constant` control tries `min(1, r̄ + 0.1)`. The coefficient 2 was selected in a separate exploratory pilot and held fixed here. This is a heuristic. It does not reproduce a paper's algorithm.
6. Each CSV row gives the mean reference radiance and mean absolute error of each prediction over all footprints, with no exposure or tone curve. Average 46 cells per material. Compare the ratio of mean errors and the median of individual percentage changes. Ignore a zero baseline only for an individual ratio. For a sensitivity check, resample materials within categories with replacement 5,000 times, seed 451.

## Why the aggregate is fragile

[Diagonal Parquet](https://polyhaven.com/a/diagonal_parquet) supplies **88.363%** of the baseline error. Very smooth normals near a mirror configuration can produce intense, tiny highlights, and absolute error weights their radiance heavily. Report this failure and the full result together. Selecting a convenient exclusion after looking at the data would bias the conclusion. The middle 95% of stratified bootstrap changes spans −81.91% to +3.002%. This expresses variation within this cohort and sampling scheme. The constant boost lost on 59 materials.

No inter-texel occlusion, energy compensation, sampled environments, anisotropy, reconstruction, compression chain beyond the delivered JPEG or user judgements are modeled. There is no frame-time estimate here. See [the executable integrand](evaluate.py), [aggregate code](analyze.py) and [all slices](snapshot/summary.json).

## Replay

```sh
python studies/filter/analyze.py
```

A new pixel evaluation needs NumPy and Pillow. Preview or fetch the pinned source maps, then run the following commands. `--only diagonal_parquet` on `evaluate.py` makes a quick subset without replacing the complete measurement file. Use `--resume` only with identical code and inputs.

```sh
python studies/fetch.py filter --download
python studies/filter/evaluate.py
python studies/filter/analyze.py --live-cache
```

For background, compare [Physically Based Rendering on roughness and microfacets](https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory) and [Filament's material model](https://google.github.io/filament/Filament.html). The experiment isolates a much smaller function. The reported numbers come from this repository.
