# Beyond the flat arc

Follow-up specified after the planar panel and before evaluating the moving cases. The earlier analytic answer applies to a stationary vertical target. This time both objects travel and the axes can tilt.

## Cases

Use 4,096 deterministic swings of 240 ms. Use a published generator with seed 192929. Place the blade in its own local frame with an oblique axis. Vary the radial endpoints, turn (up to 5.4 radians in either direction), radii and target orientation. Move the pivot and target independently with constant velocities. Four equally populated families will target an interior crossing, offset the target, let the two volumes start together, or place a random target nearby. A family name describes the construction. Calculate every verdict independently.

Run the portable JavaScript reference on the entire active span with 96 evaluations and a tolerance of 0.00001 of the span. Compare with checking the full capsules at 60 Hz, phases cycling 0, 0.25, 0.50, 0.75. Include both active boundaries for all methods. Try a second implementation in GDScript using a real engine build. Report different precision policies and unavailable runs.

## Independent reference

Find the distance between the axes with a separate Python routine. Search left to right. Use a scalar speed bound equal to the relative translation length plus the maximum distance to the pivot times the absolute turn in radians. Over a half span this bounds how far the gap can close. Discard intervals that cannot reach contact. Confirm a contact only with measured overlap. Bracket first contact within 0.0000001 of the span if possible. Flag unresolved rows instead of discarding them. This is a floating-point comparison.

## What counts

For each family and overall, split incorrect decisions, unresolved intervals, starts in contact, timing error above 0.05 ms and inaccurate brackets. A method with an unresolved result cannot claim complete coverage. Keep its first failure and examine which condition made it difficult. Distinguish a known hit at an uncertain time from an uncertain hit. If any comparison fails, preserve the first run and document subsequent changes separately.

Directly exercise a forced budget limit, exact tangency, a point versus a segment, two stationary shapes, reversal, a moving target and the same motion after rigidly transforming the entire fixture. Test an interval that straddles the active window separately from geometry.
