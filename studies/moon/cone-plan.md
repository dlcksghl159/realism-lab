# Will the warning disappear around a corner?

The [watchers](hunt.md) use an angle, range and open-interior box test on the floor. We have seen two [direct shader](../../web/moon/warning.glsl) beams in the game. We have not measured how their footprint or a sampled fan compares with this rule.

## Task

Project the bare floor using three perspective cameras in WebGL 2. Render each watcher's footprint separately at 18 evenly spaced headings starting at 5 degrees clockwise from the back. Keep the camera and cover fixed during a sweep. Use the [game layout](../../web/moon/bench.json), spread and reach. Use these reference-render dimensions in pixels and views in centimetres.

| Frame | Eye | Aim | Vertical field of view |
| --- | --- | --- | ---: |
| 512 × 344 | (0, 83, 0.5) | (0, 0, 0) | 46° |
| 544 × 360 | (13, 46, 53) | (0, 0, −3) | 48° |
| 301 × 543 | (−19, 31, 33) | (−18, 0, 2) | 57° |

One sample per pixel, no antialiasing or color conversion. Read back these binary masks.

- Cast **12** and **48** equal angular intervals per wedge. At each boundary keep the first hit or the nominal range. Connect neighbors to the observer with triangles, including across depth jumps.
- Split the 12 intervals at the bearing of every relevant box corner. Determine the first blocking face within each subinterval. Clip each triangle against that face. Enclose the circular cap and apply the actual radius per fragment.
- Evaluate the game's **direct** floor test in a fragment shader, including the same corner clipping and sector calculation as the game's bright beam. Read the central hard classification before softening or tone mapping.

For the reference, intersect each pixel-centre view ray with the horizontal plane in double precision. Exclude the floor boundary and points outside or under a solid or perch. Compare the [actual simulation query](../../web/moon/dial.js) at that location with each mask. Count false safe pixels (test sees, mask dark) and false warnings (test misses, mask bright). Report both separately. For any mismatch, check eight neighboring pixel centres. Count an interior error only when all eight are eligible and agree with the centre in the reference. Count test cases affected, maximum errors in one case and triangles for the geometry treatments. Preserve the error locations and the total reference positives and negatives per case. Keep unequal denominators visible, including views with no footprint on screen.

Prefer a solution with no interior errors, then fewer false safe pixels. If both precise options are close, keep the direct shader for two watchers on a floor that already computes world position. Provide a geometry alternative for other renderers. Geometry counts are not time measurements. Do not infer what players will see from a binary buffer. The final beam, camera coverage, HUD, shell sample points, attention and reaction time are separate questions.
