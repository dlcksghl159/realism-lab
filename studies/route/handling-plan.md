# What slips between two frames?

A courier can pass through a narrow rail if the controller checks only where it ended the frame. A jump can vanish if a press and release both occur between two polls. These are separate failures. Test both ahead of the playable course.

## Swept travel

Use metres and a circular footprint against static axis-aligned XZ bounds. With an unsigned 32-bit linear congruential sequence (seed 782103, multiplier 1664525, increment 1013904223, emit the midpoint of each of the 2³² bins after stepping), generate 4,096 paths at each of 24, 30, 60, 90, 120 and 144 Hz, in order. No per-rate reseeding. Draw independent uniform values in this order.

- Width from 0.015 to 0.22, depth from 0.025 to 1.4 and radius from 0.03 to 0.38.
- A left-to-right start gap from 0.001 to 0.36 before the expanded left face. Start Z from −0.65 to depth + 0.65. Use a box from (0, 0) to (width, depth).
- Heading from −1.08 to 1.08 radians about +X and speed from 1.2 to 30 m/s. Travel for exactly one frame. This includes fast projectiles and vehicles as well as ordinary walking speeds.

Compare an endpoint-only test, an expanded square-corner box test and a finite swept disk. As an independent reference, minimize squared point-to-box distance on the segment by interval reduction, then bisect first contact. Exclude numerical tangencies whose minimum differs from the radius by less than 10 nanometres and disclose the count. Report misses and false contacts at every rate. Check travel to first hit within 0.01 mm for the continuous method. Separately exercise two walls, sliding parallel to a face, initial overlaps, narrow passages and a move too large for the iteration cap. The valid result must neither end inside a blocker nor silently report an impossible fit as clear.

## One press, one jump

Run 120 simulation ticks per second. Latch timestamped edges at the first tick boundary at or after an edge. Feed the clock at all six rates, including a 90 ms render hitch. Supply a constant world support schedule independent of the press. On a ledge, support ends after tick 120. On a landing, it begins on tick 120. At each offset from −18 through +18 ticks send one rising edge and release after 2 ms. Compare to polling held state once per render frame. Use the same 12-tick input buffer and 10-tick grace window for both. Score accepted, lost, extra and mistimed impulses against the schedule. Test monotonic advance, a delayed input, a bounded catch-up, equal-time ordering and no re-trigger on hold.

This is an event-transport check. It cannot choose the most enjoyable grace window or measure controller-to-photon latency. A device that exposes only polled state cannot recover a tap it never sampled.
