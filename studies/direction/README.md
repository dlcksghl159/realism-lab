# The missing streak

A brushed surface gave us a practical test. More views and better placement of the light [improved many fits](../reflect), but the light on brushed aluminium was still a little square. Would a model that could stretch the reflection get the direction right?

[**Try eight surfaces**](https://dlcksghl159.github.io/realism-lab/?study=direction#materials) · [Design recorded before the new scores](https://github.com/dlcksghl159/realism-lab/blob/f8016de/studies/direction/design.md) · [Results by surface](snapshot/scores.json) · [Full summary](snapshot/summary.json)

![Brushed aluminium. The third sphere recovers a horizontal highlight. A quarter turn stretches it vertically.](../../docs/media/direction/aniso_brushed_aluminium_1-48.webp)

Left to right, **measured RGB model · equal widths · fitted widths and angle · same fit turned 90°**. All four spheres share the same analytic studio lights, the same tangent field and one exposure. On brushed aluminium the third fit lowered shape error by 78.5% and scaled response error by 38.2% relative to equal widths on a separate angular grid. Some structure in the measured reflection is still missing.

## A result that depends on what you already know

Our primary decision was to try the directional model if it beat the equal-width model on **both** scaled error and shape for a majority of the eight directionally tagged materials. With 48 training directions, five passed. Six improved on each measure considered alone. The passing groups overlap only partly.

| Training rays | Change | Both improve / 8 | Scaled error, median | Shape error, median | Linear MAE, median |
| ---: | --- | ---: | ---: | ---: | ---: |
| 48 | Free angle vs equal widths | **5** | −9.54% | −30.78% | −12.59% |
| 48 | Two axes vs equal widths | 5 | −9.54% | −31.58% | −12.59% |
| 48 | Quarter turn vs free angle | 0 | +46.81% | +98.02% | +23.29% |
| 24 | Free angle vs equal widths | 3 | +15.77% | −5.85% | −0.67% |
| 24 | Two axes vs equal widths | **6** | −8.79% | −39.54% | −14.74% |
| 24 | Quarter turn vs free angle | 1 | +61.19% | +74.30% | +27.82% |

At 48 samples the free fit tied the axis-restricted fit on six surfaces and worsened all three errors on the other two. At 24 it tied on three and worsened all three on five. Use the known manufacturing or brushing direction as a challenger when available. This dataset may be favorably aligned with its capture frame. Nothing here identifies an arbitrary mesh's UV orientation.

The mean can tell a different story. At 48 the free fit changed the mean scaled, shape and linear errors relative to equal widths by −4.47%, −42.54% and −19.81%. At 24 the corresponding changes were **+506.55%**, −12.62% and −0.92%. To see why, look at copper sheet.

### A lower fitting error hid a bad extrapolation

![Copper sheet with 24 observations. The free-angle fit overfits a sparse angular layout.](../../docs/media/direction/aniso_copper_sheet-24.webp)

On [copper sheet with 24 observations](https://dlcksghl159.github.io/realism-lab/?study=direction&brush=aniso_copper_sheet&budget=24&score=scaled#materials), the free fit's training error was 0.392 vs 0.406 with two axes. On the 876 held-out directions those scores became **16.869 vs 0.638**. With 48 observations the two fits agreed. This comparison changes the azimuth coverage along with the sample count. It cannot separate their effects.

### A better outline can still be a worse response

![Miro 7 with 48 observations. The directional model gets closer in shape yet misses the intensity.](../../docs/media/direction/aniso_miro_7-48.webp)

On [Miro 7](https://dlcksghl159.github.io/realism-lab/?study=direction&brush=aniso_miro_7&score=scaled#materials) the free fit reduced shape error by 30.3% while **raising scaled error by 73.6%**. The two-tone silk got worse on all three measures. Keep the held-out light and look at several surface types before choosing a model.

**The remaining 45 materials** served as comparisons. At 24, the free method chose different widths for 12. Neither shape nor scaled error improved for any of those 12. The other 33 tied. At 48 all 45 converged to equal widths. The [RGL processed inputs](https://rgl.epfl.ch/pages/lab/material-database) can encode rotational symmetry. This is a check against those representations, not 45 new physical measurements of isotropy.

## Measurement and model

- Use the same [53 processed RGB files](../reflect/inputs.json) and [numerical reader](../reflect/README.md#correction-in-v02). The same surface can appear in a related colorway. The test directions are new, the surfaces are familiar, and the original model's failure motivated this follow-up.
- For each material, [capture](capture.py) 48 training and 876 test responses. The first 24 match the earlier side-light layout, including 1,272 cross-checks over the dataset. Rotate that layout about the surface normal by 45° for the next 24. Hold out 3 view elevations from the normal × 4 azimuths × (1 mirror + 6 radii × 12 phases). [Exact layout](paths.py) · [48,972 rows](snapshot/samples.csv). Ray indices 0–47 are for training and 48–923 are held out.
- Keep the same Lambert diffuse, Schlick Fresnel, correlated Smith visibility and constrained RGB coefficients as in the [earlier model](../reflect/README.md#model-and-scoring). Let αₓ = rₓ² and αᵧ = rᵧ² in a rotated tangent frame. For half vector h, use `D = 1 / (π αₓ αᵧ ((hₓ/αₓ)² + (hᵧ/αᵧ)² + h_z²)²)`. [Model](lobe.py) · [Microfacet theory](https://www.pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory) · [Heitz, 2014](https://jcgt.org/published/0003/02/03/).
- The equal-width model has 97 candidates. The restricted search adds 1,176 unequal pairs with two axis choices each. The free search spans all 12 angles in 15° steps, totaling **14,209** shapes including the equal-width candidates. Solve the bounded color problem independently per candidate. Recompute close contenders in scalar arithmetic. Select by training loss only. [Search](fit.py) · [Parameters](snapshot/fits.json).
- Scaled error is the root mean square of `(prediction − reference)/(0.1 + abs(reference))`. Linear MAE preserves the absolute magnitude of bright peaks. Both include the light cosine. Shape error divides that cosine back out, takes the positive part of the RGB mean, and compares two-dimensional second angular moments around 72 rings. Average the Euclidean distances. The [design](design.md) specifies the zero-signal case. The moment loses color and cannot represent every highlight. All three are proxies for specific errors. No human preference, game performance or general realism score was measured.
- Count a tie at relative tolerance 1e−9 or absolute tolerance 1e−12. Medians summarize percentage changes within each material. Pooled changes compare mean errors. All counts and ties including the 45 comparison materials are in [summary.json](snapshot/summary.json).

## Try the direction in glTF

The brushed fit has perceptual widths 0.10 and 0.36. Its *narrow* axis is at 90° in the capture frame. [KHR_materials_anisotropy](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_anisotropy/README.md) specifies the direction of the *broader* slope. For an untextured material use `roughness = min(rx, ry)` and `strength² = (max(rx, ry)² − roughness²) / (1 − roughness²)`. For equal widths set strength to zero. Turn by another 90° when y is broader.

```sh
python skills/realism-lab/scripts/gltf_audit.py --lobe 0.10 0.36 90
```

This gives a base roughness of 0.10, strength ≈ 0.348 and a rotation of 0 radians. Only the two slope parameters are matched. Account for a different tangent frame, roughness floors, textures, material factors and the lighting implementation. See the [practical check](../../skills/realism-lab/references/surface.md#when-the-reflection-stretches-along-a-surface).

## Repeat it

Offline, `python studies/direction/replay.py` verifies the saved fits and recomputes all scores from the CSV with Python 3.10+. Run `python tools/check.py` for the cross-study comparisons, grid checks, rotation tests, glTF width round trips and browser data checks. To refit only, copy `snapshot/samples.csv` into `.local/direction/` and run the last two commands below. The search used NumPy 1.26.4.

For fresh inputs, first [build the reference reader and collect the earlier tables](../reflect/README.md#reproduce). Use your own trusted executable (append `.exe` on Windows). The following writes to `.local/direction`.

```sh
python studies/direction/capture.py --binary .local/brdf-ref --prior .local/reflect
python studies/direction/fit.py
python studies/direction/replay.py --live-cache --prior .local/reflect
```

To render the 16 illustrative strips using the committed fits, use the [sphere dependencies](../reflect/README.md#reproduce) and `python studies/direction/swatches_direction.py`. The [renderer](swatches_direction.py) compares the accelerated fitted models against scalar predictions on all 876 test directions before integrating them. It uses 8,192 deterministic angular samples per spatial sample and 2× spatial supersampling. The reference sphere uses the Mitsuba measured plugin. Finite quadrature, the reader, the display transform and compression can affect the spheres. No score comes from these WebP files. `python web/probes.py` rebuilds both browser tables from the committed snapshots.
