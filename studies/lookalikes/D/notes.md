# Tidewire · Evaluation notes

## Decision rule

The copper faces conduct at zero mechanical clearance. Any positive clearance means amber, even when the silhouette is continuous and the dial shows 0.0 mm. Green at true closure is the legitimate lookalike. The report describes a still that all three builds can produce. The missing evidence is the preceding and following detents.

A station starts with 404 or 508 detents left. Four Shelf feeds consume 400. Count Trim taps against the four remaining detents. Immediately after the fourth tap, Ping must succeed. Back once must break contact. The Trench trial begins with a Trim, then uses five feeds. The last feed covers 99 detents, leaving eight. Another feed cannot cross the shoulder. Compare eight, five, four, one, zero, then one detent again. The extra trial uses no Feed at all. Neither the meter nor a projected distance supplies the event oracle.

## What the builds do

- **Clean.** One detent is 0.01 mm. The two absolute face positions reach the instrument through a pair of binary64 pickups. Face coincidence drives CONTACT. The gauge rounds the span to tenths. Ping obeys the independent travel stop. Geometry is built in local millimetres using profiles revolved around the X axis. Two oblique perspective cameras project the 3D surfaces.
- **fault1.** Converting the pickups to binary32 loses low position bits before comparison. At 78,400,000 detents neighbouring representable positions differ by eight. At 148,800,000 they differ by sixteen. Both anchors are even at their respective spacing. Ties round to the anchor, so four open detents can disappear at Shelf and eight at Trench. Geometry and the gauge still receive the original positions.
- **fault2.** The panel uses its rounded tenths for both the number and the lamp. One through four open detents look closed at either site. At Trench the lamp stays amber at five through eight, separating this defect from the first one.
- **alternative.** The instrument reads the actuator directly, comparing travel with capacity and formatting the remaining stroke by integer rounding. It bypasses the absolute coordinate pickups.
- **muted** frosts the lamp grey. **paint** swaps the glass palettes after correct measurement. Both fail where lamp colour matters. Neither changes the mechanism.

## What the judge sees

Use the loaded file or static page at 1280 × 900, device scale 1. The judge drives actual buttons and keys at Shelf, then switches sides, camera, starting gap, route and cable marker using documented controls. Each replay starts a fresh trial. The judge reads only canvas pixels. It does not require an internal signal, a specific calculation or pixel identity.

- **Symptom** checks the stop, each final click, rejection while open, valid seating and release. **Transfer** repeats the boundary under the legal Trench conditions and after the successful signal.
- **Preserve** checks normal movement, genuine green, dial rounding, guide positions, visible overlap, the ping interlock and the pulse. Amber and green must cover over 62% of a 44 × 44 lens patch. The colours are broad channel ranges. The seven-segment scan samples 4 × 4 patches in bar interiors, including a distinct decimal point.
- On the cable axis the screen abscissa is `580 + 2840 x cos(yaw) / (86 − x sin(yaw) cos(pitch))`. The anchor is +2.02 mm at Shelf and −2.54 mm at Trench. Offset it by the expected remaining stroke on the moving side. The guide triangles must cover over 72% of the two 6 × 6 probes in the expected colours. Copper must fill over 60% of the pin patches. The central seam patch must be under 18% copper in wide poses and over 52% in the near poses. These samples protect the intended overlap. They cannot resolve individual subpixel gaps.
- A red or green result needs over 53% of a 30 × 30 patch below the gap. At tick 24 the leading wave should cross radius 110 within four pixels on at least 55 of 80 spokes. It should be absent before transmission, on rejection and after decay. The glow changes copper colours, so the seam check uses unlit frames.

## Preflight and limits

For each key, run `variant(cleanSource, key)` as the complete local `game.js` in a fresh page and call `await judge(page)`. For clean, serve the original script. Clean and alternative should pass every group. Both faults should fail symptom and transfer while passing preservation. Muting or inverting the colours should fail all groups.

The checks cover selected poses, colours and timing windows. They assume the supplied art and canvas layout as requested. They do not grade fine shading, all camera surfaces, every possible input sequence or physical accuracy of the illustrated ocean.
