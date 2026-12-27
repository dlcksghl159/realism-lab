# Does a directional lobe recover the missing streak?

We saw the horizontally stretched reflection on brushed aluminium disappear in all three isotropic fits in the [first study](../reflect/README.md). We know the earlier results and the material labels. This is a prospective follow-up on the **same** 53 processed RGB materials. It uses a new evaluation grid. This design is committed before computing those outcomes. It is not an independent replication or an external preregistration.

## Inputs and comparisons

- Retain all eight entries tagged anisotropic and all 45 remaining entries as a comparison group. Do not tune on identities. Related surfaces and colorways are not independent draws.
- Keep the same 24 directions as `wide`, then add a second copy of the layout rotated by 45° about the surface normal. Rotate both light and view. This gives a separate 48-direction training condition. Hold the sample count equal across response models at each budget. The 48-sample condition is primary. The 24-sample condition tests sensitivity to sparse training.
- Refit the previous single isotropic GGX + diffuse response. Keep roughness 0.04 through 1.00 by 0.01. Compare an axis-aligned anisotropic model with two independent roughnesses, and one that also fits orientation. Keep the same isotropic candidates in both larger sets. For unequal axes, choose two distinct values from 0.04 through 1.00 by 0.02, with the narrower one first. Test narrow-axis angles of 0° and 90° for the aligned model and 0° through 165° by 15° for the free model. Reuse the same weighted least squares and RGB bounds. Report if the best direction collapses to equal roughnesses.
- As a tangent sensitivity check only, rotate the free fit 90° without refitting. Both model axes are in the measured material's tangent frame. A fitted angle is an input to a stress test. It does not supply a mesh's UVs or define an artist's brushing direction.

## New angular evaluation

At each of three view polar angles (20°, 50°, 65°) and four view azimuths (15°, 60°, 105°, 150°), place a light on the mirror ray and on six rings about that ray (0.5°, 1.5°, 3°, 6°, 12°, 20°). Each ring has 12 azimuths in steps of 30°. Use the direction toward the normal as the zero azimuth and the local transverse direction as +90°. This yields 876 test directions per material. Samples have equal weights for the response error. This is a stress grid near glints, not a uniform sky integral.

**Primary comparison** — free versus isotropic with 48 training samples, averaged once per material. Use the previous root mean square residual divided per component by `0.1 + abs(reference)`. Keep linear mean absolute error as a separate outcome. Also evaluate a shape cue. For each ring divide the response by light cosine and take the nonnegative part of the channel mean. Compute the two weighted means of `cos(2β)` and `sin(2β)` for ring angle β using these values as weights. Set both to zero for a zero-signal ring. The resulting vector encodes the second angular harmonic. A quarter turn changes its sign. Compare predicted and measured vectors by Euclidean distance and average across rings. It is sensitive to elongation and orientation. It cannot describe every highlight, angular frequency or color shift.

## Decision

Report counts, ties, median percentage changes and pooled changes by group. Preserve per-surface values. Use an anisotropic candidate as a first trial for directional surfaces only if a strict majority of the eight tagged materials improve on both scaled response and shape at 48 samples. Show failures even if that criterion passes. Report changes for the aligned model, wrong-tangent control and lower budget. Look for spurious anisotropy and overfitting among the 45 comparison materials. Include the brushed-aluminium case regardless of outcome.

Reuse the [same studio lighting](../reflect/swatches.py) to illustrate the reference, isotropic, free and wrong-tangent responses. Verify the formula reduces to the isotropic implementation and respects a paired axis swap and 90° rotation. Check the mapping of the *larger* slope parameter to [KHR_materials_anisotropy](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_anisotropy/README.md). This check concerns lobe widths only. Full appearance, material cost and perception need separate validation.
