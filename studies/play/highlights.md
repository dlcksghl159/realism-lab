# A better still can be a worse highlight

[Move through the four tracks](https://dlcksghl159.github.io/realism-lab/lens.html#motion) · [Original protocol](glint-plan.md) · [Filter code](../../web/bar/footprint.js) · [Frame sums](snapshot/glint.json)

On the grate, a directional filter made a single image look promising. Mean color error fell from 23.25 to 14.62, a 37.1% reduction. Yet the discrepancy in frame-to-frame change **increased 15.47%**. None of the three challengers met our selection rule. The game keeps the original Three.js rule.

## What changed

A polished curved surface can concentrate most of the reflected light into less than a pixel. When the eye moves, a highlight can sweep across the sampling grid. Filtering the distribution of normals addresses one part of that problem. It cannot repair a wrong reflection, a moving silhouette, missing geometry or a poor light estimate.

Our starting points were the [Three.js r180 shader](https://github.com/mrdoob/three.js/blob/r180/src/renderers/shaders/ShaderChunk/lights_physical_fragment.glsl.js), [filtering distributions of normals](https://research.nvidia.com/sites/default/files/pubs/2016-06_Filtering-Distributions-of/NDFFiltering.pdf) and [projected-space NDF filtering](https://www.jcgt.org/published/0010/02/02/paper-lowres.pdf). The following are local approximations. The caps and moment mapping are design choices for this test.

1. **Engine.** Take the maximum absolute component of the geometric normal derivatives along either screen axis. Add it to the base perceptual roughness before clamping. Three.js handles the direct GGX lobe and filtered environment using that scalar.
2. **Limited.** Add only `min(0.14, 0.25 × geometricRoughness)`. The angular model is still isotropic.
3. **Isotropic.** Project the two derivatives of the unperturbed normal onto the shading tangent plane. Call the resulting 3 × 2 matrix `J`. For a uniform square pixel the two independent sample coordinates have variance 1/12. Linearizing the normal gives tangent covariance `J Jᵀ / 12`. Compute its two nonzero-axis magnitudes through the smaller `Jᵀ J`. Replace both eigenvalues of the latter with half the trace.
4. **Directional.** Keep both eigenvalues and the principal tangent. Use an elliptical GGX density with directional masking in the direct-light path. For the environment, filter at the narrower width, then average three lookups with weights 1/2, 1/4 and 1/4. Tilt the normal in both directions along the wider axis by the square root of the excess squared width. Fall back to the circular filter below the cutoff.

For each unscaled eigenvalue `e` and perceptual roughness `r`, the proposal uses `b = r⁴`, `k = min(e / 6, 0.32) × (1 − b)` and width `α = sqrt((b + k) / (1 + k))`. The factor 1/6 is twice the box variance. This bounded mapping approximates broadening. GGX has heavy tails and the mapping does not equate its full slope variance to a Gaussian's. Scalar paths take the square root of the geometric mean of widths. The separate clearcoat widening, diffuse light, aperture, geometry, camera and shadow paths remain unchanged.

## The test

Commit [5b8fd67](https://github.com/dlcksghl159/realism-lab/commit/5b8fd67) records the shader and input hashes. Four motions have 21 fixed cameras each. All four variants draw a single current sample. Each receives precisely the same 8-bit reference crop from a 160-sample Cycles render. The reference includes a border for denoising where space permits. We also rerendered the entire grate track with seed 239. The [capture code](truth.py) makes the second pass explicit.

Let `E[t]` be the signed RGB difference between candidate and reference in a frame. Starting at the second frame, average `abs(E[t])` and `abs(E[t] − E[t−1])` over channels, pixels and steps. The first frame initializes history. Taking the absolute difference of two already averaged errors would erase sign changes. The [installed tool](../../skills/realism-lab/scripts/temporal.py) uses the signed convention.

| Region | Engine | Limited | Isotropic | Directional |
| --- | ---: | ---: | ---: | ---: |
| Grate | 23.25 / 6.60 | 16.38 / 9.06 | 18.64 / 7.65 | 14.62 / 7.62 |
| Gauge | 9.87 / 3.27 | 10.26 / 3.44 | 10.05 / 3.42 | 10.00 / 3.35 |
| Nozzle | 20.80 / 11.11 | 20.75 / 11.14 | 20.74 / 11.14 | 20.73 / 11.14 |
| Spoon | 7.75 / 4.09 | 7.91 / 4.39 | 7.83 / 4.27 | 7.89 / 4.34 |

Each cell gives color / change error in display-code units. Lower is closer. The grate reference compared to the other seed measured 2.49 / 3.34. This indicates the scale of noise and variation from denoising on that track only.

| Filter | Median color reduction | Median change reduction | Worst change reduction | Decision |
| --- | ---: | ---: | ---: | --- |
| Limited | −0.93% | −6.16% | −37.35% | Reject |
| Isotropic | −0.38% | −4.35% | −15.91% | Reject |
| Directional | −0.54% | −4.17% | −15.47% | Reject |

The rule required both medians to improve and no track's change error to increase over 10%. All three also worsened change error on each individual track. The retained engine had its highest single-frame color error on grate frame 20 (24.07) and its highest change error on nozzle frame 17 (12.06), indexing from zero. [5b12f86](https://github.com/dlcksghl159/realism-lab/commit/5b12f86) recorded that choice before the [adjacent-view lighting scores](rendering.md).

These camera increments have no exposure duration. Signed change error includes different occlusion, blur and small placement offsets. Use it to diagnose disagreement. Judging comfort requires players. For another game, test a steady eye, normal player speed, a cut and the release temporal pipeline before adopting a filter.

## Replay

`python -S studies/play/highlights.py` recomputes the decision. With the [original 441 PNGs](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/glint-frames.zip) downloaded to `dist/`, run `python studies/play/archives.py glint --measure` to recompute every frame sum. It reads the archive into a temporary directory. See [rebuild notes](rebuild.md) for a new capture.
