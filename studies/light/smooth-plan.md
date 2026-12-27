# A switch that the light solver can actually see

A diagnostic follow-up to the [production-light plan](sun-plan.md). In the first 320 × 180 previews at frame 20 the shadow-caustic version looked dark. We inspected the generated mesh and checked the local 4.5.11 Cycles source. The [solver checks a smooth-shading flag on caster intersections](https://github.com/blender/blender/blob/v4.5.11/intern/cycles/kernel/integrator/mnee.h#L1013-L1018). Our [lathe](../motion/hardware.py) flat-shades its two caps. One of those caps covers the whole back of the glass. Setting a caster property on the object can leave it ineligible.

## Intervention

Preserve all positions and triangles. Split the shading at the cap boundaries using sharp edges, mark the caps smooth and compare the resulting per-corner normals in local space. Abort this comparison if any corner vector changes in length of the vector difference by more than 0.0002 or the triangles change. The point is to let the solver consider the surface without rounding the disk into a lens. We have read the flag check. We have not rendered the intervention or seen any high-sample score.

Repeat `thin`, `path` and `mnee` in the three frames and three seeds of the parent transfer test. Compare all **27** frames to their corresponding originals with the same camera and settings. Reuse the exact same reference images and metrics. Quantify how much this representation change alone moves output RGB with the solver off in each of the first two modes. Compare that with its effect when the solver is on.

## Decision

- A solver-specific response here requires the median of the frame-mean absolute RGB changes on the face to be above 5 with the solver on and below 1 for both controls. Also report all frame means and the change of error against the references. A change need not be an improvement.
- Keep the parent treatment comparisons intact. If this check passes and the corrected solver beats both original baselines and the original solver by the parent's paired rule, consider it for the production shot. Look at temporal behavior in full HD first.
- A flag check is a necessary condition for this path in this release. Neither this check nor a visual match proves convergence of a nonlinear solver or physical correctness for curved and rough glass.

Local source identifier for `intern/cycles/kernel/integrator/mnee.h` in Blender 4.5.11 LTS, SHA-256 `9f09616f675a807298fca5ef0a0e39331fe90b0bf991af3bd6be8f91d4bc66c2`.
