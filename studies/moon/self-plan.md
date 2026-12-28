# Can a planted foot still break the model?

The [room](actor-plan.md) screened limbs against walls. The [animation checks](bake-plan.md) followed the joints and pads. Neither rules out a knee through the lid or one leg crossing another. Test the full rigid surfaces with [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh/blob/master/API.md) 0.10.1, Three.js r180 and the same glTF reader.

## Scope

1. On each of the three detail levels replay the one-second Sweep and Ease clips from the earlier Blender study at 241 instants, including both ends. Confirm that the new tool sees a leg through a lid during Sweep with clear endpoints, sees no such crossing during Ease, and that both Ease posts stay attached. Flag disagreement with the [Blender results](imported.json) in counts. Different surface kernels can disagree on touching edges.
2. Animate the fitted geometry with the real-time pose code. After a full stop at yaw zero, open over one second at the same 241 instants. Try the original neutral stance and the compact one. Also reverse the opening if the forward evaluation has any state history. Use stationary feelers, a level body and a moving gear train and hands.
3. With closed covers, run the [384-tick clip](bake-plan.md) and room seeds 985–996 at 120 Hz. Use each tick and midpoint. For the compact 15-swing walk check all three detail levels on the clip and the highest on the new seeds. Compare the original 20-swing walk on the same new seeds at high detail. Use the same ankle corrections, bank, acceleration and combined response as the actor study. Keep wind and time advancing from zero at one radian and one second per second. Record failures including which links meet, the time and affected poses.

## Pairs

Require each cover to meet the lift in the fitted opening. Inspect both covers against each other, all leg parts, the body, hands and train. Check the lower two pieces of each leg against the body, each femur against its own shoe, every pair of parts belonging to different legs and both feelers against every leg. Include both sides of the machine. Exclude intended overlaps at the hip housing and adjacent joints. Contacts between gears and their pivots need a separate analysis.

Report the **union** of poses with a forbidden pair, then the individual families. A sampled surface intersection is an inspection flag. It does not tell us which part is visible, by how much it penetrates, whether it lies entirely inside a solid, or what happens between samples. Preserve the uncorrected controls. If both gaits cross, design an independent correction and test more routes before shipping.
