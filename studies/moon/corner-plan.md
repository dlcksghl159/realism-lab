# Does the stance survive unfamiliar turns?

The [single wall](wall-plan.md) favored a 38 mm footprint at 6 and 12 cm/s with turns capped at 5 rad/s. Braking faster on release kept the centre closer to its intended stop. The three original top speeds, three starts and scripted angles do not cover a player reversing near the corner of a box.

## New paths

Use a level room with X = ±15 and Z = ±12 cm. Place two boxes with opposite corners (−8, −4) to (−4, 1) and (4, −1) to (8, 4). The centre starts at (0, 0) with a 3.8 cm disk, yaw sampled from the eight compass directions. Use the post-collision pose to drive the legs. Keep the body at fixed height with covers closed and antennae still. No camera, sensing or input delay. Skip the idle foot cycle once both triplets have returned to rest.

Generate command schedules for seeds 1–192. For each seed, choose a heading out of 16 every 0.1, 0.2, 0.3, 0.4 or 0.6 seconds, and choose speed from 0, 6, 12, 12, 12 cm/s. Stop at 5.0 s and wait to 5.5 s. Use the same choices at 60, 120 and 240 ticks/s and alternate the starting tripod with seed parity. Use the existing settings with 270 cm/s² acceleration and **instant release**. Test a second speed set scaled by 1.5 as a stress condition only. Keep acceleration, turn speed, footprint and step count. Record actual wall hits.

## Compare

For each path use three ankle rules. Keep the same root motion.

- Project without regard to obstacles, as before.
- At each swing sample, keep the proposed landing outside each obstacle using a circle centred on the ankle. Set its radius to the maximum horizontal distance to any toe vertex in the high-detail model plus 0.1 mm.
- Additionally project the resulting interpolated swing point out of obstacles with the same circle.

The planted target stays fixed. Record an ankle that still needs correction after the solve. At every tick check the six actual solved shoes against the vertical boxes using the planar hull of the detailed toe and pad vertices. Count any projected vertex more than 0.1 mm inside a box as a failure and keep the maximum depth. Independently flag any limb other than the shoe or any rigid body part outside the enclosing disk using a conservative radius bound or support vertices. Do not equate this second flag with a collision. The vertex test can miss intersections without a vertex inside and any between samples.

Keep planted reach clamps, peak knee and swing speed, controller failures and any ankle correction failures. Verify the three root trajectories match. Prefer the least intervention with no observed shoe vertex intrusion in the slower set. Inspect residual problems and the cost in velocity separately. A new layout or wing animation still needs its own clearance test.
