# Which light should you move?

A green felt fit looked too blue under a studio sky, even though its angular test score improved. The original test moved the light through a narrow range of directions. A follow-up changed which directions we measured.

[Try all 53 materials](https://dlcksghl159.github.io/realism-lab/#materials) · [Initial design](design.md) · [Exploratory extension](extension.md) · [Input manifest](inputs.json) · [Recovering the missing streak](../direction)

![Green felt. From left, measured RGB reference, one view, three views and three views with off-plane illumination.](../../docs/media/probes/acrylic_felt_green.webp)

Each row shows **RGL reference → one angle → three angles → three angles with side lighting**. The spheres are numerical renders under one studio environment. The score grids below are separate from the images.

![Green Malachite wrap. The fourth sample is darker and more saturated, but misses some hue shifts.](../../docs/media/probes/cc_green_malachite.webp)

![Brushed aluminium. The horizontal streak in the reference is still missing from all three fits.](../../docs/media/probes/aniso_brushed_aluminium_1.webp)

**A useful check for artists** — orbit a source through the reflection at more than one view angle. Then move it to the side, away from the plane formed by the eye and surface normal. Confirm color and highlight shape independently. If the highlight follows a brushed direction when the object rotates, more views of an isotropic model may still miss the shape.

## What the reference means

The [EPFL Realistic Graphics Lab](https://rgl.epfl.ch/pages/lab/material-database) measured real surfaces and processed their directional reflectance into a compact representation. We used the published **RGB approximations** via the [authors’ RGB reader](https://github.com/rgl-epfl/brdf-loader/tree/c9ea6f9f8a5fae7135cd359d29c50302a8a3b9ab). These can include interpolation, extrapolation and out-of-gamut values. There are 847 negative components among the original 43,884 RGB components. We retain signed data for fitting and scoring. RGB cannot convey the full spectrum. We measured no new physical specimens or observer preferences. See [Dupuy and Jakob's acquisition method](https://rgl.epfl.ch/publications/Dupuy2018Adaptive).

We retained 53 of 62 entries, including related colorways. The [selection rule](design.md) excludes nine studio-specific samples. The four groups are 8 anisotropic, 6 felt, 24 TeckWrap and 15 others. The data and IDs are from the [RGL database](https://rgl.epfl.ch/materials), distributed under the license specified by [RGL](https://rgl.epfl.ch/pages/lab/material-database). Full binary inputs are not bundled.

## 1 · Change the view

Use **24 observations** to fit either a 15° view with varying lights or a mix of 10°, 35° and 60° views. In each case the surface normal, view and light are coplanar per observation. Keep the offset sequence and the two planes fixed. Compare at 180 unused directions spanning three other elevations. For the mixed design we run all six assignment orders independently and average scores **within** each material. The browser displays one fixed order to make the next comparison unambiguous.

| Held-out measure | Improved | Median change per material | Change in mean score |
| --- | ---: | ---: | ---: |
| Scaled RMSE | 41 / 53 | −19.433% | −62.313% |
| Scaled RMSE at 70° | 45 / 53 | −26.971% | −63.191% |
| Scaled RMSE, no perfect mirror ray | 41 / 53 | −20.385% | −63.431% |
| Linear mean absolute error | 39 / 53 | −28.829% | **+14.181%** |

Lower is better. Thirty-four materials improved on the primary measure in every assignment and four in none. The absolute error responds strongly to narrow bright peaks. Large increases on some wraps, including `chm_orange` and `cc_green_malachite`, reverse the pooled linear result. Even the near-normal GGX fit lost to a diffuse-only baseline on 20 materials. [Scores by order, family and outcome](snapshot/summary.json) · [Fitted parameters](snapshot/fits.json).

## 2 · Change the light

This part was designed **after** seeing the initial scores and five pilot renders. It uses the same materials. Take the first three-angle order and keep the two directions closest to mirror for each view and plane. Replace the other 12 measurements with side illumination. Compare against the same order, preserving the sample budget. This changes the distribution of both azimuth and elevation. The 384-direction off-plane grid is new. [Protocol](extension.md).

| Revised vs three-angle layout | Improved | Median change per material | Change in mean score |
| --- | ---: | ---: | ---: |
| Off-plane scaled RMSE | 50 / 53 | −57.588% | −64.944% |
| Off-plane linear MAE | 52 / 53 | −63.420% | −62.571% |
| Coplanar scaled RMSE | 26 / 53 | +0.033% | +0.132% |
| Coplanar linear MAE | 28 / 53 | −0.294% | −37.184% |

The three off-plane scaled regressions are `aniso_miro_7`, `cm_military_green` and `vch_frozen_amethyst`. On blue paper the coplanar score more than doubled. Replacing directions is a trade-off. The initial angular grid alone would not have revealed the gain outside that plane. [All contrasts](snapshot/offaxis_summary.json) · [Per-material scores](snapshot/offaxis_fits.json).

## Model and scoring

- Fit one isotropic GGX lobe plus Lambert diffuse. Slope parameter α = roughness². Use Schlick Fresnel, correlated Smith visibility and the cosine at the light. Directions point outwards. [Code](model.py).
- For each of 97 roughnesses in [0.04,1.00], the response is linear in per-channel diffuse and normal-incidence specular reflectivity plus a known angular term. Solve weighted least squares inside `d ≥ 0, f ≥ 0, d + f ≤ 1` using the interior solution and all three edges. Select by training error alone. This pragmatic bound does not establish energy conservation or recover unique physical parameters.
- Scaled RMSE is the square root of the mean squared residual `(prediction − reference)/(0.1 + abs(reference))` across all channels and directions for one material. The 0.1 is a floor for dark samples. Linear MAE is the mean absolute difference without this normalization. Both scores measure response to unit illumination. Neither is a human perception metric.
- For the median, compute percentage changes before taking the median. For the pooled change, take the ratio of mean scores. The tests share samples, surfaces and processed representations. Treat related material families and the exploratory choice of lighting as limits on generalization.

## Correction in v0.2

We could replay the saved [v0.1.0 tables](https://github.com/dlcksghl159/realism-lab/tree/v0.1.0/studies/reflect). Four fresh evaluations using the original Mitsuba 3.10 `scalar_rgb` path on unchanged files did not produce identical values here. Differences included some large near-mirror samples. We have not isolated a cause. We switched numerical acquisition to the authors’ standalone C++ reader, retained signed RGB and repeated each evaluation in two processes. Two complete captures produced byte-identical response tables on this setup. Different compilers or floating-point settings may still affect narrow peaks.

The primary count changed from 42 to **41** of 53. The change in mean linear MAE went from +13.490% to **+14.181%**. The 50/53 off-plane and 26/53 coplanar scaled results held. Coplanar linear wins changed from 27 to 28. The initial [design](design.md) records the original plan. The results above, browser scores, fits and illustrations use the revised tables for all fitted parameters. The reference spheres still use the renderer’s measured plugin as a separate visualization.

## Reproduce

Both fits can be recalculated offline with Python 3.10+ and the [original](snapshot/samples.csv) and [additional](snapshot/offaxis.csv) response rows. These CSV files contain 14,628 and 20,988 evaluated directions, respectively. The latter includes 12 new training and 384 new test directions per material. The first 12 training rays in the revised fit reuse previously evaluated directions.

```sh
python studies/reflect/analyze.py
python studies/reflect/offaxis.py
```

For fresh inputs the [collector](collect.py) checks file size and SHA-256 before loading the processed `.bsdf` files. It does not read pickle data. The [wrapper](reference.cpp) requires the [upstream reader](https://github.com/rgl-epfl/brdf-loader/blob/c9ea6f9f8a5fae7135cd359d29c50302a8a3b9ab/LICENSE.md) (BSD 3-Clause, Jonathan Dupuy and Wenzel Jakob). Neither the dependency nor a compiled executable is included. Only pass an executable you built and trust to `--binary`. From the repository root, on a system with Git and a C++17 compiler, use

```sh
python studies/reflect/collect.py --download
git clone https://github.com/rgl-epfl/brdf-loader.git .local/brdf-loader
git -C .local/brdf-loader checkout --detach c9ea6f9f8a5fae7135cd359d29c50302a8a3b9ab
c++ -std=c++17 -O2 -ffp-contract=off -I.local/brdf-loader studies/reflect/reference.cpp -o .local/brdf-ref
python studies/reflect/reference.py --binary .local/brdf-ref
python studies/reflect/analyze.py --live-cache
python studies/reflect/offaxis.py --live-cache
```

Our Windows run used `zig c++` from Zig 0.13.0 and `.local/brdf-ref.exe` in both commands. Files and new results stay under `.local/reflect`. Compare against `snapshot/` before using new fits. The bridge reads a unit view and light in the local frame, passes them in that order, and stores the RGB response including the light cosine. `POWITACQ_CLIP_RGB=0` preserves signed values.

To rebuild the illustrations from the distributed fits, install Mitsuba 3.10.0, Dr.Jit 1.6.0 and NumPy 1.26.4 in a separate Python environment (we used Python 3.10). For the [measured BSDF](https://mitsuba.readthedocs.io/en/latest/src/generated/plugins_bsdfs.html#measured-material-measured) and the three fits run `python studies/reflect/swatches.py` after downloading the pinned files. This optional step needs FFmpeg and either CUDA or `--variant llvm_ad_rgb` with a compatible LLVM setup. It writes `docs/media/probes`. Override `--out` for experiments. [Source](swatches.py).

The renderer integrates a shared continuous studio light field over each orthographic sphere. Each spatial sample uses 4,096 deterministic angular samples concentrated around its mirror ray. The solid-angle Jacobian follows from `1 − cos θ = 2t⁴`. The reference evaluates the measured model and the other three evaluate the fitted lobes against the same directions. Tangents follow the local horizontal. All four get the same exposure, a simple channel-wise shoulder, sRGB encoding, 2× spatial supersampling and WebP compression. Residual integration artifacts, particularly near narrow anisotropic highlights, can affect the illustrations. Use the numeric rows for the directional comparisons.
