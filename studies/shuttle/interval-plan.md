# Check the interval after the first replay

The first 64° turn at speed 5 returned zero matched rail flips with the pan grid. Yet the lens does not move the whole rail by exactly one pixel per frame. Rounding to a sampled pixel can hide that difference. The magnifier also needed a correction during development. Subtracting two separately rounded crop centers could give a different displacement from a matched point.

Use the same turn and compare frames 16 through 40 directly to the poses 1, 4, 8 and 16 steps earlier. Project the actual point across the interval in a single operation. Only match its visibility at the two endpoints. Count hidden and missed points separately. Repeat on both paints, with all three shifts, both patterns and every tile origin. Keep the one-step decision intact. A zero over one interval would be weak evidence about a longer one.

**Added after these comparisons.** Four, eight and sixteen steps all land on the starting column of a four-wide tile, so A and B have identical phases at the endpoints. Check the neighboring gaps of 3, 7 and 15 as a guard against reading that tie as general agreement.
