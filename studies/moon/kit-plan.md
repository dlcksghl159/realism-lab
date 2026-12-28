# Delivery check

The [self-contact test](inside.md) changed the gait. The [earlier compression comparison](keys.md) used a different walk. Check the actual deliverable independently.

## Files and actions

Use the original rig with a 2 mm shift at the front ankles and 20 alternating swings per second. Build three detail levels with rigid hierarchies, centimetres converted to metres. Include the following actions.

- **Across**, the same 3.2 s command path used in the first export test. The file drives the root.
- **Walk** and **Creep**, each four complete 0.1 s cycles in place. Replay on a root moving forward at 0.12 or 0.06 m/s. Use steady-state poses from the simulation after warm-up. Require the last pose to match the first one for a loop.
- **Wake**, an opening at rest, hold and close. Raise the lids before rotating. Run the clockwork and move the feelers slightly during this action. Keep a one-shot end pose.

For the three locomotion actions, compare the full-rate tracks with the 0.075 mm marker stopping rule used in the previous study. Keep the non-leg channels full rate. Retain the full-rate versions if a reduction fails or if the file is larger. Validate structure and reimport with the same reader used before. Compare the reduced and full world markers at 960 samples/s. Check horizontal slip of the planted pad centre relative to its support anchor and vertical error to the plane using each pair of bounding planted samples as before. For in-place clips restore the intended moving root. Confirm chain endpoint agreement, both seams for the loops and no surface flags on the [same 240 pairs](self-plan.md) at 240 samples/s. Use 0.1 mm limits for marker error and stance, 0.01 mm for the seams and joints, and record the actual maxima. Keep the control clips in the kit separate from the selected character.

Only these four actions are covered. Inspect interpolation, events, retargeting and compression after importing into another engine. Tests on pad centres do not rule out edge or bevel contact.
