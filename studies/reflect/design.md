# Can a near-normal fit predict a grazing reflection?

This internal plan was written after checking one RGB file could be evaluated, before fitting or scoring the materials. It is not an externally registered protocol. The aim is to help a game artist allocate a limited set of light/view checks.

## Inputs and support

Use the [EPFL RGL database](https://rgl.epfl.ch/pages/lab/material-database) as distributed in [RGB](https://rgl.epfl.ch/materials). From the 62 entries visible at collection, exclude studio-specific sample IDs beginning `ilm_`, `weta_` and `laika_`. Include the rest without replacement. Predefine four metadata groups in priority order, anisotropic, TeckWrap, felt and other. Do not infer populations from these families of related colorways. Keep the entries even when an isotropic fit is an implausible model.

Use Mitsuba 3.10's `scalar_rgb` measured BSDF. The reference is the evaluated **processed RGB approximation** from an instrument-based dataset. Some directions are interpolated or extrapolated. Preserve finite signed RGB values, report negative components and fail on nonfinite evaluations. A sweep is not a new measurement session, photograph or perceptual experiment. Do not read raw pickle data.

## Budget and model

For each material, choose a single isotropic diffuse + GGX response with a shared perceptual roughness selected from 0.04 through 1.00 in steps of 0.01. At each roughness solve for nonnegative diffuse and normal-incidence reflectivity per RGB channel with their sum bounded by 1. Schlick Fresnel, height-correlated Smith visibility, cosine-weighted outgoing evaluation and white illumination. No separate coat, sheen, iridescence, tangent anisotropy or multiscattering. The constraint is a pragmatic parameter bound, not a proof of energy conservation. Compare an independent diffuse-only fit as a sanity baseline.

For each color sample use the residual `(prediction − reference) / (0.1 + abs(reference))`. Minimize its mean square. The fixed additive scale limits amplification near black. Report the square root of that mean on held-out samples as the primary metric. Also retain raw linear mean absolute error to reveal sensitivity to highlight intensity.

1. Use the local normal as +Z. Both directions point away from the surface. Positive view angle v and signed light angle `−v + offset` lie in a plane with azimuth a. Exact mirror corresponds to offset 0. Compute the cosine factor at the light.
2. Spend exactly **24 evaluations per fit**. Cross azimuths 0° and 90° with offsets −18°, −12°, −8°, −4°, −2°, −1°, 0°, 1°, 2°, 4°, 8°, 12°. Front uses v = 15° throughout.
3. For each distributed fit, assign v cyclically from a permutation of (10°, 35°, 60°) in offset order. Use the same assignment on both axes. Evaluate all six permutations. Report their mean held-out score per material, never pick the best phase or blend predictions. Each phase is a separate 24-sample fit. Report consistency across phases.
4. Hold out **v = 25°, 45°, 70°**, planes 0°, 45°, 90°, 135° and offsets −10°, −6°, −3°, −1.5°, −0.5°, 0°, 0.5°, 1.5°, 3°, 6°, 10°, 15°, 25°, 40°, 60°. Each test has 180 directions per material. Report an additional 70° slice and one slice excluding exact mirror. Test angles share the same measured representation as training. This assesses interpolation and extrapolation within a material, not generalization to a new material.

## Decision

Count a material once and preserve ties. Report wins, losses, median relative change and the change in the mean score. Compare the direction of both metrics. Show family breakdowns. Prefer distributed checks on this grid only if more than half the materials improve on the primary metric, with a negative median relative change. If the secondary metric reverses or anisotropic cases resist a fit, surface that limitation. Never claim the fitted values recover physical properties or predict a viewer preference.
