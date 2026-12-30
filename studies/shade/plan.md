# Mulberry · two faults in one reveal

[Why this pairing](../origins/) · [Folding process](../origins/makers.md) · [Light spill](../origins/screen.md)

Build a small theater around a painted shade. Before the cue its motion is meant to stay hidden. After the cue the player should be able to follow the paper as the lower rim rises, stops and falls again. Keep the paper and screen in the scene throughout the comparison. The brief calls for a cloth reveal. Another game can ask for an obvious silhouette from the start.

This is a plan for the first engineering comparison, written before measuring the model. We know the source accounts, basic geometric relationships and desired failure modes. The dimensions below are our own choices. They are small enough to reason about and deliberately challenge spill. We are not trying to reconstruct a specific artifact or an existing stage.

## First run

Use millimetres. The shade is upright along Y. X points right, Z toward the audience. A circular paper band has radius 100 and height 20 at full extension. Stack 14 bands, with a fixed upper ring at y = 140 and the lower ring starting at −140. Use a taper only in the reserved case. No thickness, stiffness, time integration, bounce light or silhouette of a metal fitting enters the first run.

### Does the painted strip shrink?

Take 61 poses at integral fold angles from 0 to 60 degrees. The ring spacing is 20 times the cosine of the angle. Reverse those 60 steps. Compare two surfaces with the same rings, paint coordinates and fully open profile.

- **Scale.** Leave the center of each band halfway between its end rings.
- **Pleat.** Move the center inward by 10 times the sine of the angle. Keep the painted strip measured along the profile. On a taper use exactly the same radial displacement from the midpoint, without adapting the formula first.

Track each half of each band in a meridian section relative to its own rest length. Inspect the maximum error per half and the total length separately. Also check the ring sequence, the circumference lost at each crease and the true lateral area. At each pose project the same marks on the material. Count visible marks and compare with one on a supporting ring. Cross-check with a separate side view. A fold may hide a mark. Sliding a texture under the rib is a different problem.

Choose the pleat for a close view only if it holds both halves within 0.05 mm on the original shape, stays between its two rings and retraces the same profile on reversal. Reject a claim of inextensible paper if **any** measured circumference changes. Report even a tiny failure on the reserved shape before attempting a correction. At a distance, consider a simpler silhouette when motion cannot be resolved. No player threshold is assumed.

### Does the screen leak?

The scrim receives light in an aperture from −320 to 320 in X, −205 to 205 in Y, at z = 270. Use a directional front source in the YZ plane. Compare light straight through with light tipped downward at **68°** to the screen normal. Normalize the incoming intensity to give the same irradiance at the flat curtain, record the compensation factor and keep the screen's pattern fixed. The same rear cue follows. A test with the lantern itself glowing is a deliberate challenge to both arrangements.

Before the cue give a neutral shade no emission. Give the surfaces behind it zero return. Trace the ray back from a surface point to the aperture. Test light-facing orientation, cover by the shape itself and the audience line of sight separately. Compare the direct component with the empty stage at the same screen location. Record any positive extra contribution and also the area above a named reporting threshold. Keep a dark control and a screen-only reference. Use a diffuse return and a fixed mean transmission for this first comparison. Record the constants in the replay.

We expect the steep path to miss the shade at all 61 poses. Any direct return in this reference geometry disqualifies it as a complete geometric guard. Keep the lower-cost normal direction if it too admits no light. Check whether the same recommendation would follow from the wrong metric of matching screen brightness alone. Try a second audience direction and compare both profiles. A strictly positive direct term says nothing about when a player can tell what is behind the curtain.

### Keep the two witnesses apart

Cross the two shapes with the two lighting choices. Keep the same upper ring, input, camera and lit patch. Observe the paper with the rear light up. Observe the early spill with that light off. Changing just the front rig should not alter the strip length. Fixing the fold should not by itself remove a frontal beam from the lit side of a white shade. Also compare an authored opacity fade as a presentation option. Count it separately because the screen itself changes.

## Reserved setting

First score the cylinder seen from the front and from the side with the flat screen. Keep a second configuration for later. Taper the shade from radius 70 at the fixed top to 112 at the lower ring, varying evenly across the 14 bands. Bow the screen toward the shade to z = 205 at its center, returning quadratically to 270 at x = ±320. Raise the audience 18° and turn the view 24°. Keep the original poses and lamp angles. Evaluate each change separately if the result reverses.

Before tuning any proposed remedy preserve the first results, including their worst cases. Changing lamp angle can cost power or introduce uneven light. Correcting half lengths can shift a crease across a support. Recheck both the old and the changed arrangement. If the drawn example adds light transport, thickness, scenery, camera effects or art direction, document how it differs from this reference.

## Reader test

Show someone a previously unseen motion with the screen present. Ask when the shape behind it first moves, what the shade is made of and where a painted bud goes on the return. Include an empty or stationary interval, then a fresh motion with the comparison reversed for another viewer. Keep the seat and actual image size. Report detection, identification and preference separately. Software measurements cannot substitute for those answers.
