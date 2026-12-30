# Fixed-width follow-up plan

**30 December 2026, after seeing the [width table](widths.tsv).** The main comparison left one practical problem open. Suppose the composition reserves exactly 72 px on each side of the split. Keep both endpoint cameras, the prescribed alignment plane and the 0.5 derivative budget. Add the requirement that the first derivative match the constant camera outside the strip. Can a different ramp satisfy the brief? This is a designed example, with its intended result known before implementation.

## Select one opportunity and one boundary

Use the same 12 eye-offset and alignment combinations, five depths and straight seam. Among the settings where linear fits and cubic fails the budget, take the largest displacement D strictly below 36 px and the one at 36 px. The [first sweep](widths.tsv) gives 30 px at a 15 cm eye offset and 2 m alignment, then 36 px at 30 cm and 3 m alignment. Include zero offset. We know the mean change of offset per pixel across the strip must be at least D / 72. At D = 36, relaxing the rate near either edge should force a violation elsewhere.

## Test a piecewise quadratic

Compare linear, cubic and a ramp with a linear center and quadratic ends. Use u = x / 72 clamped to [−1, 1]. Keep the ramp odd. Specify the positive side by S(u) = 6u/5 up to u = 2/3 and S(u) = 1 − 9(1 − u)²/5 beyond. This fixes the peak normalized derivative at 1.2 and the outer derivative at zero. Predict an exact budget tie at D = 30 and failure at D = 36. Record the cost in rate of slope change, including the corners in that rate. There is no claim of perceptual smoothness.

- At every setting compute D over the five depths, peak change from identity, jump in the derivative at either strip edge and the largest magnitude of the second derivative within a smooth piece. Report jumps separately. Count settings meeting both conditions. A null camera displacement has no jump even with the linear weight.
- For the two selected settings use the aligned depth and 12 m. Reverse the seam normal as well as testing the original horizontal one. Move the center from −160 to 160 in steps of 1 px. Independently verify the hits in 3D and 2D, the normal relation and the inverse when admitted. Test both one-sided derivatives at the edges, the two internal joins and the middle using a three-point estimate within each smooth piece, with 0.001 px spacing and a tolerance of 0.0000001.
- Test the extra ramp against the previous 300 stress cases at the fixed width. Include a central flat interval and a folded case. Keep the earlier tables and the two original scan plans unchanged. Check that the proposed implementation rejects out-of-budget HUD placement.

The new requirement concerns spatial derivatives across the seam. We do not vary timing, reassign recipients, fit a new scene or estimate user preference.
