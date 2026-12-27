# Can the small differences on the dial survive reference noise?

This is a follow-up on the **same nine cells**, written after scoring the [first pass](gauge-plan.md). It improves the precision of a comparison on this object. It supplies no new object, viewpoint or light.

The first pass cleared the main visibility rule. Face medians against the mean of two 1,024-sample references on a 0–255 scale were 147.565 for the blocked lens, 18.305 with the lens removed, 12.716 with shadow visibility disabled, 12.207 for a straight shadow branch and 10.725 with refractive paths enabled. Median disagreement between the two references was 17.282. That is neither a standard error of a paired difference nor a resolution limit. It is a reason to check the ordering with a better reference. This plan precedes rendering the new references and seeds.

## Fixed procedure

- Preserve the scene, camera, kernels, mask, output transform, denoising policies and image error in [the first plan](gauge-plan.md). Retain the original 64-sample images at seed 411. Render the three retained-glass alternatives (`bypass`, `thin`, `path`) at 64 samples again with seeds 718, 1501, 3427 and 5199 shared between methods. Publish the extra crops.
- Render the two undenoised references again, now at 16,384 samples with seeds 8017 and 9539. Work on the arithmetic mean of their two **display RGB** values in each channel, exactly as in the first pass. Display conversion is nonlinear. This is not the display of a single 32,768-sample linear image. Report disagreement of the new pair.
- Compute face, center and rim errors. Report all cells and seeds. Give each cell equal weight by taking its mean over seeds followed by a median over cells. Keep a single-seed rescore of all five original variants to isolate the reference change. The primary quantity for comparing two methods is the median of **paired face-error differences** across the nine cells after averaging each cell over the same five seeds. This can differ from a difference of medians.
- For `thin` versus `bypass` and `path` versus `thin`, call an advantage consistent here if the putative winner has lower mean face error in at least seven cells, lower pooled median paired error using either new reference alone, and a favorable median paired error across cells for every shared seed. Call it substantial here only if that also reaches **one code value** in the primary comparison. Check both directions, publish the signs and magnitude, and report the rim separately. These are declared interpretation rules for this dial, not a visibility threshold or a statistical test.

The same scene, methods and denoising can share bias at every sample count. No measured lens, perceptual test or renderer timing is included.
