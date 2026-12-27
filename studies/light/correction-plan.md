# Where does the error correction belong?

[The preceding test](transport-plan.md) returned 49/72 wins and 4.2583% median error reduction for limited MacCormack. The 15% goal failed. It helped smooth spots in 18/18 cases (64.6% median reduction), stripes in just 8/18. Its worst loss was on a fine grid with large steps. We are keeping that result.

[Selle et al.](https://www.andyselle.com/papers/7/maccormack.pdf) distinguish correcting the field after advection from correcting the original field **before one more forward advection** (BFECC). For rapidly moving fine structure it may matter where the correction is evaluated. The third pass also costs another sample from the donor field. We have seen no numbers from this follow-up.

## Follow-up

- Use the same semi-Lagrangian trace, bilinear interpolation and local min/max clamp on the original four donors. Measure a three-pass variant by subtracting half the return error from the **initial** scalar and tracing that corrected scalar forward. Compare it against limited MacCormack and the first-order method. Keep the original 72 as a retrospective check. Supply identical first-order and MacCormack checkpoint rows from the first experiment as a regression check.
- Score an additional 72 cases separately. Grids of 80, 160 and 240, 16, 64 and 128 steps. One periodic translation by (−0.371, 0.209) periods. One reversible, area-preserving shear on the [−1, 1]² torus. From material coordinates (u, v), first add 0.346 sin(πt) sin(π(v + 0.1)) to u. Then add 0.491 sin(πt) sin(π(u′ + 0.14)) to v using the updated horizontal coordinate. Obtain each footprint by undoing these operations in reverse order and then applying the start-time map. Use four new signals, a smooth ring, a sharp cross, modulated oblique stripes and a group of small beads.
- Keep the four checkpoints, metric, threshold and aggregation from the first study **for each method versus first order on the new 72**. Require 48/72 wins, a median gain of at least 15% and a largest range excursion below or equal to 10⁻¹² to call a method useful in this follow-up. For a separate claim that the extra pass helps, apply the same rule to the three-pass method versus limited MacCormack. Record every failure, step stratum and the worst case. A comparison of sample counts cannot establish hardware cost.

These are new analytic fields designed by the same authors after the previous result. Both suites test resampling of scalar grid values, not the correctness of a fluid solver. A rendering choice for the film remains a separate artistic decision.
