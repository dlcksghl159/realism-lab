# Before measuring the metal

The film compares turn commands −37/60 s and −38/60 s. Its ruler uses the
[game line](../../../web/glass/motion.mjs). What does the visible brass
actually promise in either shot?

1. Freeze the line model's closest pose. Intersect the animated
   [load](../../../web/glass/cart.mjs) with the entry rim, centre plane and
   exit rim of the [strip](../../../web/glass/house.mjs). Measure signed
   horizontal clearance to the inner edge at each depth. A positive number
   means open space. Use both sides, in render coordinates with forward −Z.
   See if both outer cuts can look clear while the centre overlaps.
2. Let the pose vary continuously. Find the tightest clearance on each rim
   and through the whole depth of the strip. Repeat for the wider but
   deeper backing. Include the yaw and time of the limiting corner. Inspect
   both detail settings and check for other intruding triangles. A line
   score and a side-wall clearance can agree in sign while differing in
   size. Record reversals and inconclusive cases too.
3. Probe the analytic early touch command, then move it 0.5 ms and 1.5 ms
   earlier. At 1 m/s the entry rim advances the encounter by one millisecond
   in the turn schedule. Predict a sign change only inside that offset,
   allowing for mesh rounding at equality. Use no turn and maximum
   side reach at the line as controls. Reserve the *late* boundary plus
   0.5 ms to check the limiting side and rim after fixing the method.

Read the emitted positions, object transforms and triangle connectivity.
Check the relevant vertical span and the assumed rectangular support of
the rack. If a protrusion defeats that shape, flag it and bound or clip the
protrusion separately. Require actual points on the moving mesh for extrema
and an independent bound on missed reach between poses. Target 0.001 mm
agreement with the published line values at their cut, and at most 0.0001 mm
unresolved reach for a pass. Treat smaller differences cautiously. Report
coordinate precision separately from geometric changes. Keep geometry,
animation, film timing and scoring fixed. Pixel visibility, response forces
and a replacement scoring rule are outside this test.
