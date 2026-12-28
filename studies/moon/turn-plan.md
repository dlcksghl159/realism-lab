# Can a baked shadow follow a moving prop?

The body of each watch bird turns in place. The current floor bake leaves both shadows pointing north. A fixed shaft, fixed lights, rigid opaque body and planar receiver allow a cheaper option than a new general shadow map. Store only the light missing from a local patch at several yaws. Interpolate this loss and subtract it from an unoccupied bake. Include the ambient channel so changing proximity to the desk also follows the motion.

## Before the capture

Each patch spans 32 cm at 128 pixels. The guard bases remain fixed. Sample the table both with the body and without, using the same rays. Blur their difference with a small Gaussian, round to RGB8 and verify after lossless WebP decode. Fade the last 1.25 cm inward on each edge to meet the untouched table. Use explicit pixel centers and linear filtering without mipmaps. Atlas tiles may touch. Any filter reaching an adjacent tile must have zero weight. The two patches have disjoint interiors.

Compare in the same pixel budget per heading.

- One frozen heading at zero.
- Nearest of 8.
- Linear blend of 8, wrapping the last to the first.
- Nearest of 16.
- Linear blend of 16.

Render both stations at 32 new headings halfway between adjacent 32nds of a turn, offset by one 64th. None is an atlas heading. Test a 72 by 72 regular lattice over 36 cm per station, omitting samples inside the top-down gameplay obstacles or off the bench. Include the outer strip to count loss outside the patch. Use 64 rays per lighting channel on the atlas, and 128 for the reference. Rays use the [floor baker](roomlight.py). Measure the change caused by adding the single rotating body to the **static** mesh at each probe. Score absolute errors on the ambient term, the warm key and the blue directional light, before the material shader. Keep mean, p95, max, counts above 0.10 and the mean over probes with at least 0.10 reference loss on any channel. Separate stations.

## Decision

Prefer the smallest blended atlas that at least halves the mean direct-light error relative to frozen across both stations for **each** light, and beats nearest at that resolution on the combined direct-light mean. Require at most 524,288 compressed bytes for both birds together. Do not let a lower direct-light mean conceal a worse ambient mean. Report that channel separately. If neither passes, retain the failing results. No inference about performance or preference from geometry alone.

These captures cannot evaluate shadows on other receivers, moving light sources, the two birds blocking the same ray, player shadows or human detection of errors. Check actual rendering, including the seam, separately before generalizing.
