# What changes when the drawing buffer shrinks?

The [initial contact test](contact.md) kept the drawing buffer at 1,152 × 728. A follow-up at 320 × 285 and pixel ratio one found a very different answer. At 120 camera samples per second, 90% compression, the 60° crossing setting and time 6⅔ s, the original two-pixel chord falls about 9.16 mm below the surface at the center. Here one pixel is almost a centimeter. The same comparison at full size stays within 1 mm. A point can be correct in the world and still miss the edge drawn between its neighbors.

## Outline before comparing alternatives

Preserve a uniform line as a control. Test anchoring three additional coordinates to the actual surface at the center and ±34 cm. Also try refining the whole nearby interval, including a margin beyond the probes. A method that only protects our three named points can leave an equally bad gap **between them**. A global spacing of half a drawing pixel is the costly control. Keep the inverse tolerance the same on the uniform and locally refined paths. Log the extra surface queries each method needs.

Use the matched camera shot with a 120 Hz travel table and default method B. Test 320 × 285, 390 × 347, 780 × 694 and 1,152 × 728. Include the failing shot. Repeat on both wave modes and steepness 0, 35, 65 and 90%. Use 120 samples at regular eight-tick intervals over eight seconds. Inspect the three named points and seventeen intervening or neighboring points in a 72 cm strip. Keep the targets in metres and report drawing pixels too. Keep the 1 mm engineering target from the first sweep, including the additional positions, but show the displacement on screen. A fit can be unnecessarily expensive if a coarser target suffices in the actual game.

Hold back other steepnesses and subframe positions, other buffer widths and the A camera. Replay with no new threshold or changes to the solved water. In the final app, count actual line vertices. Use an independent forward evaluation from known labels to check that the inverse itself is accurate enough. These tests stop before rasterization. They cannot establish which error a person will notice.
