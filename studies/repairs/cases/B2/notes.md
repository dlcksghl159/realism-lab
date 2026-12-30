# Inspection car checks

An especially useful run leaves the ground at an incline and bends sideways at that incline. The camera can lose its roll on this track without ever pointing straight up. A fix that swaps the sign of a horizon vector at the top of a loop can still add twist at this bend.

- Symptom covers a sampled vertical tangent, one skipped by coarse rail keys, a dive, and a whole loop with varying bank. These all exercise travel through the vertical.
- Transfer changes the turn plane, the entry orientation and the length of the tangent. It includes an exact reversal while banked and a nearly opposite tangent. Only the former uses the designated half-turn axis.
- Preservation checks the original flat corners, independent bank changes on a straight, a climb without a flip, and a reversal in the starting plane. All checks include both camera offsets, so a fix limited to the display axes is incomplete.

The oracle builds the track in the car's own coordinates, specifying each bend direction and angle in advance. It compares the resulting frame and mounting points at every key. A basis rotation, a quaternion update or two suitable reflections can all give the same ride. The important part is carrying the orientation through changes of plane while keeping bank separate.

An unwanted twist turns the horizon and moves the offset camera to the other side of the rail. The checks examine the sampled transforms. They cannot judge comfort, the interpolation between keys or collisions with the environment.

## Preflight

In the irregular sequence the second station moves sideways while keeping its authored tangent. Inferring the tangent from station spacing fails here. The initial up hint has the same minimum sine as an ordinary turn, excluding a projection too small to normalize reliably.
