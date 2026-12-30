# Can the tram see through a roof?

The first [camera study](../presets/) followed four world points. While making that study playable, we drew the kites on top of the scenery. In a preview the edge of a paper crane appeared over a platform roof closer to the camera. This was a **visual observation before this plan**. It does not tell us whether the center or most of the crane was actually hidden. We have already seen the motion, scene and projection scores.

## Geometry to hold fixed

Use the same [three flights](../presets/sky.json), [steering rules](../../web/sky/rig.mjs), sixteen settings, both edits and 350 ms shutter. Keep all **96** primary traces. No manual offset or substituted flights. Do not change the camera, mission or input to make the result look better.

Compare two [towns](../../web/sky/hills.mjs). Both include the same curved track, terraces, waterline, lighthouse and starting platform. In the first, the [station canopy](../../web/sky/rail.mjs) extends from z = −10 m to +15 m. In the second it stops at +5 m. That removes the matching ironwork, lamps and benches for the two far bays. No other part of the bay moves. The sea plane is below every test segment.

## Primary measurement

Test a segment from the eye to the exact center of each kite, double sided against every static triangle that could meet it. Exclude endpoints. Screen eligibility still uses the center. Include every press-to-photo tick, both endpoints. Count a center as clear if it projects inside the frame and the segment is clear. Count other fliers separately from the scenery. Ignore ribbon and string in these measurements.

For each edit and each town, report the following.

1. How many of the original centered prints have the chosen center blocked by the scenery? Do **not** choose again. Show projected, blocked and retained totals.
2. On how many ticks are none of the three centers in the original trio clear? Always use IDs 0–2, including the mark if it is one of them. Compare with the prior projection counts. Report the change of count in each direction for each flight.
3. How many projected centers have scenery in front? List the first, last and length of each continuous blocked interval. The same center on the same path recurs across settings. Show unique geometric queries as well as counts with repetitions.

Use a second calculation for the segment results. Check obstruction before, across and beyond a simple surface in both windings. Check a displaced control and a segment that ends on the surface. Record near-degenerate contacts if they produce disagreement.

## If the center survives

An unobstructed center can coincide with a large loss of visible paper. Independently render opaque ownership masks for each **photo**, at 960 × 540 without multisample antialiasing. Use the actual textured body for each design with alpha at least 0.5. Exclude lines, tails, interface and motion effects. Count the body alone in the viewport, after the other three bodies, and after adding each town, using a depth test. Report the largest incremental scenery loss as a fraction of the in-frame body among cases with that center in frame. Show the worst retained fraction for the chosen kite and any cases with less than half of the in-frame area left. Include a separate worst loss to other bodies. These are raster observations for this drawing and viewport. Do not infer the smallest readable area.

Prefer the canopy with fewer blocked centered prints, then fewer extra ticks without any clear trio center, then less total lost in-frame area to scenery across all four bodies on the photos. Keep the full canopy on a tie. If both obscure a chosen center, document that failure even if the player can still see part of the body. Report any further staging experiments separately. This rule is for deciding how to illustrate a point study. A level designer can have a reason to hide a kite.
