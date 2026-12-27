# Cost and verification of a sampled return map

This check follows the [inverse lookup](inverse-plan.md). Two extra updates repaired the local regression in all three NumPy flows. The [earlier GPU timing](transport-gpu-plan.md) used analytic paths in the shader. It cannot price a sampled vector field or the revised lookup. We have not yet implemented or measured this new GPU module.

## Contract

One periodic R32F scalar texture plus one RGBA32F input per step. R and G are the per-step displacement in **texels** (x right, y up). For a reconstructed concentration x, write B × x + A. This lets each cell fade and receive dye without an extra pass. Use explicit four-neighbor sampling on both inputs. Compare bilinear, bounded BFECC with a sign flip and bounded BFECC with two fixed-point updates of the return map. Apply the affine term only on the final pass. The same portable WebGL 2 implementation ships in the skill. The caller supplies the motion and source term.

## Functional check

- For the movie, reversed and stronger trajectories defined in the inverse plan, start at the original initial dye on **160²**, then advance 24 steps at the production times of dye indices **229–252**, inclusive, with production velocity and source terms. No warm-up. This is a new sequence. Store exact float32 inputs. Build a separate float64 NumPy reference that consumes those inputs, including bilinear interpolation of the sampled displacement for the fixed-point iterations.
- Across **all pixels** at steps 1, 8, 16 and 24, compare each GPU variant with its numerical algorithm. In addition, check each method after four steps from the same initial dye at both 512² and 1024² with the fixed frame-240 input of the original motion. No hardware timing if a field exceeds mean absolute error 0.0001 or maximum 0.01 in this concentration scale. Reject nonfinite values. Check again in each hardware session. A software check can catch code errors but cannot supply performance evidence.

## Timing

Use three fresh hardware Chromium sessions with WebGL 2 time-elapsed queries and no concurrent rendering jobs. Reject context loss, disjoint clocks or nonpositive times. Measure a batch of **four** successive scalar updates from the immutable initial dye and a fixed resident frame-240 input, using two output textures. Include the return lookup, limiting, source application and pass state changes. Exclude setup, texture generation, transfers, readback, physics, drawing to screen and presentation. Use 24 matched warmup rounds followed by 72 retained triples per resolution and session, balancing all six orders and alternating which size goes first.

Report per-step medians, nearest-rank p95 and paired ratios for both grids and all sessions without trimming. Call the extra cost small for this specific pass only if the refined lookup is within 25% of ordinary BFECC at the median of paired ratios and below 0.5 ms at p95 **in every 1024² session**. Publish the measured results either way. These are local operating goals. They do not set a recommended frame budget for a game.
