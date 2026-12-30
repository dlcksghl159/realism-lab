# What we held fixed

The [runner](rig.py) carries a raised lamp. The game aims from the central hub, 1.50 m above the floor, to a point on the floor. Every pose gets that same target, hub path, leg heading and pair of foot positions. Only the displayed chest and lamp can change. A hit here means the **visible spot** lies within 50 mm of the center, including the rim. Scoring never reads it.

The socket is 180 mm left of the chest axis. The barrel extends 320 mm from the socket along unit direction `v`. From the tip `p`, intersect the forward ray with the floor at `p − v (p.z / v.z)`. Reject a tip below the floor or an upward or level ray. Compare that intersection with the original mark in metres.

## Vary the stance and the aim

For each of eight leg headings 45° apart, place 24 marks at 15° azimuth steps for each dip of 30°, 60°, 80° and 89° below horizontal. Add one directly below the hub. These are rotations of the same 97 tests. The [table](coverage.tsv) shows one set after verifying all eight match. Positive bearings turn left relative to the feet. Pick +180° at a rear tie and zero directly below.

| Take | Chest turn | Where the lamp points |
| --- | --- | --- |
| Turn | Face the mark | From socket to mark |
| Copy | Face the mark | Parallel to the game ray |
| Stop | Limit turn to ±75° | To a spot ahead of the chest at the mark’s horizontal range from the hub |
| Swivel | Apply the same limit and ease near the hub | From that neutral direction, swing toward the mark by up to 35° |

For the swivel, scale the limited turn by `u²(3 − 2u)` for `u = min(1, horizontal range / 0.50 m)`. Rotate the beam in the plane of the two rays. The [last four columns](coverage.tsv) give this chest turn, swivel required for the center, swivel used and a lower bound for reaching any part of the disk.

- **Parallel rays.** The copied beam shifts by exactly the socket offset. Put the socket on the hub and the error vanishes. In the pictured shot the accurate beam departs from parallel by 5.933°.
- **Stopped chest.** The error is the chord `2r sin(excess turn / 2)` at horizontal range `r`. At 135° it equals `r`. Ranges of 49 and 50 mm pass, 51 mm fails. A forward mark needs no correction.
- **Limited swivel.** At +150° and 60° down, the center needs 36.079°. Using 35° lands 31.847 mm off center, still inside. For the 12 misses the disk fits in a sphere that the beam cannot reach. At distance `d` from socket to center, subtract the sphere’s angular radius `asin(0.05 m / d)` from the needed swivel. The result still exceeds 35°. This bound holds at the chosen chest pose.

## Vary the timing

Run east at 2 m/s across a fixed mark from −250 to +250 ms. The two foot tracks alternate by 320 ms with 220 ms of fixed contact per 640 ms stride. Keep the hub level. Store keys at 30, 60 and 120 Hz, with a key at zero and again with a half-step shift. Include bracketing keys. Interpolate the chest turn linearly and normalize the linear blend of the lamp’s world directions. Rebuild the socket on the turning chest.

[Playback](playback.tsv) reports the largest change between chest keys, maximum sampled swivel, largest errors on keys and on a separate 3,840 Hz grid, and samples beyond the rim. The 1,921 samples include both ends. Re-aiming from the socket after interpolation also puts the spot back on center, even with the chest jump. At a 0.50 m range switching between +179° and −179° still jumps the eased chest from +75° to −75°. Plan the turn side separately there.

These are sampled geometric checks. The cuts, limits and clock belong to this fixture. We do not model skin, contacts with the lamp, optical roll, occlusion or viewer judgments. The overhead drawings use schematic body shapes. The axes, feet, socket, mark and beam use fixture positions.

[Check the numbers](check.py) with `python -B -S studies/low-aim/check.py`. It compares both tables and both drawings in memory. Append `--write` to regenerate those four files.
