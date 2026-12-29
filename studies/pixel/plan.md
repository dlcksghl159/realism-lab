# Does an integer zoom keep a runner steady?

**Use case.** A courier runs to the right while a camera follows at exactly the same speed. Ideally the courier stays at one screen coordinate and the roof moves. On the approach to a ledge the player cares about the distance between the two. Keep simulation and collision identical and change only how the scene reaches pixels.

**Inputs.** Use art pixels as world units. Try display scales 1 through 6, cadences 24, 30, 60, 90, 120 and 144 frames/s, speeds ±8.125, ±15.875, ±23.5, ±54.125 and ±97.25 units/s. Try locked screen positions 107, 107.125, 107.375, 107.5 and 107.875. Sample eight seconds at each combination, starting the runner at −91.625. Repeat with a second pass over an interactive rooftop run. The first pass uses a constant target in screen space. The second includes acceleration, jumping, landing, camera boundaries and a lead.

**Projections.** Let `x` be the actor’s world coordinate, `c` the camera origin, `s` the positive integer zoom and `R` round to nearest with ties toward positive infinity. The final unit is a display pixel.

| Rule | Draw position | Trade-off to check |
| --- | --- | --- |
| World | `s × (R(x) − R(c))` | Separately rounded actor and camera |
| View | `s × R(x − c)` | A common low-resolution grid |
| Camera remainder | `s × R(x) − R(s × c)` | Subpixel scroll of a whole low-resolution world |
| Output | `R(s × (x − c))` | Actor and terrain may land on different art grids |

**Measurements.** For each run count non-zero changes in the locked actor’s screen position. Measure absolute error against continuous projection, and the absolute error in the distance to the nearest integer ledge at or to the right of the actor. Count how often motion in a static landmark stalls even though the continuous camera moved, and how often the actor can appear outside the roof while its chosen contact point is still inside. Specify whether the pixel is sampled by its centre or left edge. Keep the results for a zoom of one separate.

**Guardrails.** Check exact agreement with an independent rational calculation over negative and positive coordinates including ties. Check integer translation and absence of seams between adjacent tiles. Check a real browser raster at multiple zooms by reading colours from a diagnostic layer. Draw the actor once and give the scarf and letter integer offsets from the same anchor. Count uneven source columns at fractional zoom. If a one-pixel error is expected at a moving contact, show an example.

**Choice before measurement.** Default to Output if it has no locked-position changes, at most half a display pixel of projection error, at most one display pixel of separation error and lower mean projection error than View above 1×. Offer View for art that needs one shared pixel grid. Keep the interactive option if there is a meaningful cost. These numbers will not establish which treatment a player prefers.
