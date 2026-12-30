# Do both views put the marker on the same wave?

## Why measure the drawing as well as the formula?

We traced an error during integration. A distance filter on short waves used the distance to the eye even in the contact strip. That made the water at the buoy depend on camera position. Our CPU sampler has no such filter. We will replay that version with the distance filter switched back on as a negative control.

## Test declared before capturing

Use the application's vertex program and exact vertex and triangle arrays. Read its displaced world positions with WebGL 2 transform feedback. Locate the triangle crossing a vertical line through the marker, then interpolate its height at that point. Compare it to a continuous surface query with the height and horizontal budgets set to 10⁻¹³ m. Check the underlying inverse separately using known label positions. In the cutaway, interpolate two neighboring points of the line the canvas draws. Use coordinates before pixel rasterization throughout.

- Test both 64 and 15 cells per metre. Sample 96 phases in eight seconds with a fractional phase offset. The camera trial rounds those times to the nearest 120 Hz tick. Include single and crossing waves, near-flat and steep settings, a second direction outside the player controls and a moving camera target. Change distance and azimuth in the same scene without changing the wave.
- Check the center and two points 34 cm to either side in world X at Z = 0. These probes test the surface. The roll and shape of the buoy need not fit a curved wave at three locations.
- Keep vertex error, interpolation error and the 2D line separate. Count lost triangles. Use the coarser path even if the full one is much better. A maximal error of 5 mm for a lightweight view, 1 mm for a detailed view and 1 mm for the 2D polyline would be a useful first target here. At 280 pixels per metre, one millimetre covers 0.28 pixels in an untilted side view. These are engineering targets chosen for this illustration.
- Record any failures before tuning. Raster coverage, all viewing angles, occlusion, lens effects, force balance and visual detection thresholds are outside this comparison.
