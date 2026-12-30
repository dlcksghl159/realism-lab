# Before the first run

Can a player watch one copper crown beside the rails without a whole row abruptly widening? Keep visible detail up close and spend less geometry across the ride. This is a constructed version of [question F11](../first-route/questions.tsv), following its [test](../first-route/rubric.tsv). The [original report](https://rail-sim.de/forum/thread/39392-b%C3%A4ume-ploppen-auf-bzw-ver%C3%A4ndern-sich/?postID=800436) separates changes in nearby vegetation from late shadows. The precise shape and rows come from the exercise. The responsible code in that game is unknown.

## Why this experiment

[Geometry](../../skills/realism-lab/references/geometry.md) already suggests oscillating at the boundary. The [canopy comparison](../docks/canopy.md) measures turning past a tree at fixed size and the [mask study](../foliage/) measures losses inside a texture. Neither tests how many crowns change simultaneously as a moving eye crosses a switch. Here a single independent tree and a visible stand must both survive. [Source notes](sources.md) explain the choices.

**Prediction.** Matching the outer shape of a cheap mesh and gradually changing the vertices will reduce both the largest width jump and the worst change in the stand. A permanent, stable distance offset per tree could spread out the wave more cheaply. It could also leave a large jump in the very tree someone is watching.

## Fixed setup

- Use opaque triangle meshes for twelve trees in three rows 9.6 m apart. Generate five clumps per crown with six equatorial points and two poles each. Split every coarse triangle into four and push the new points outward to form the detailed mesh. Keep the original vertices. Use seed 47. Rendered art can add scenery. Measure crowns alone.
- Perspective with a 384 × 216 image, 300 px focal length, horizontal gaze, 2.8 m eye height and horizon at y = 128. Travel straight from 68 to 20 m short of row one and return. Use axial depth to the trunk to force rows to cross together. Keep tree positions, projection, fine geometry and sample clock common.
- Use 30 samples per second at 3 and 24 m/s in both directions. Start once on the regular grid and once half a step later. Test a stop and three small excursions of ±0.8 m around each rule's entry point, from each side, on the inner right tree of the front row. Count topology changes even if the shapes coincide.
- Reserve seed 918 with an oversized cheap mesh (1.48× horizontal scale) for a possible reversal of the sign of the error. Repeat both speeds, directions and phases. Separately interrupt the regular 24 m/s ride by skipping eleven updates starting at the switch. Keep endpoints 400 ms apart. This stress case limits any recommendation.

## Alternatives

Use high detail at depths ≤52 m for the instant switch. Move that cut to 62 m as a distance control. Offset the four cuts by a fixed permutation of −4.8, −1.6, 1.6 and 4.8 m per row. Try holding detail until depth exceeds 54 m on exit. With this same hysteresis, cross two changes independently.

1. Keep the cheap shape or scale each cheap clump horizontally to match the detailed mesh. Fit one multiplier per clump by least squares on its projected extents from the centre in 16 horizontal directions. No camera trace enters the fit.
2. Switch instantly or move fine vertices linearly between their positions on the coarse triangles and their final positions over 52 to 42 m. Beyond 52 m a retained fine mesh must reproduce the cheap surface. Submit one mesh per tree.

Also run always cheap and always detailed as controls. Keep a strict reference for every pose, including the ones where the cheaper policy never switches.

## Decide before looking

- For each tree calculate exact projected width from its extreme vertices. Subtract the width of its detailed reference at that pose. A **step** is the absolute first difference of this signed error in pixels. Take the maximum over trees and time and the maximum sum on any one row in the same interval. Also inspect the worst 200 ms change for slow deformation. Trace the same front tree through the trip.
- For the regular travel grid, rasterize both directions. Test the union of all projected crowns at two by two subpixel centres per display pixel. Use the fraction of mismatched samples relative to detailed area in that frame. Measure the absolute first difference of the signed error at each sample, summed and divided by the mean detailed area of the pair. This includes occlusion of crowns by other crowns. Report mean shape and worst change separately.
- A candidate must stay at or below 1 px per tree and 3 px per row at both speeds, in both directions and phases. Require no repeated switching during the small excursions. Require mean stand mismatch and peak stand change each no worse than the instant switch per direction. A numerical tie passes. The 200 ms measure and interruption are warnings outside this decision.
- Require exact fine geometry at depths ≤42 m. Count crown triangles submitted for all twelve trees before culling. Cap each uninterrupted leg's mean at 65% of full and its maximum at 100%. This leaves at least 35% savings on this trip. Report vertex storage separately. These are authored engineering limits. Frame times and player thresholds need independent tests.
- Prefer the passing rule with the lowest worst mean count. At equal cost prefer the fewest changes from the original cheap mesh and instant switch. Keep a tie visible. Judge the second seed separately without refitting any thresholds. If no method passes, report the failed gates and keep the evidence for a follow-up.
