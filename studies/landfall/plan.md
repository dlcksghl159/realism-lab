# Landfall · the first frame on the pier

## Decision

A clockwork kingfisher must arrive facing the signal on the other pier. Choose which state to carry through an accepted teleport, when to apply the destination pose and who owns facing on the next tick. Preserve a smooth ordinary pivot and the existing motion if a jump is refused.

The [Korean report and later clarification](https://forums.unrealengine.com/t/topic/2705860) distinguish a changed actor rotation from the visible character. A reply first had difficulty reproducing an in-place turn. The later reply proposes both a compensating root offset and a possible controller overwrite in strafe. The [sample](https://dev.epicgames.com/documentation/en-us/unreal-engine/game-animation-sample-project-in-unreal-engine?application_version=5.6) and [offset modes](https://dev.epicgames.com/documentation/en-us/unreal-engine/python-api/class/OffsetRootBoneMode?application_version=5.6) suggest tests. They do not establish a cause. The exhibit, numerical model and Godot probe use original motion and geometry. None recreates that project.

## Fixed shot

Use metres, Y up, yaw from +Z toward +X, shortest signed differences in [−180°, 180°). At 60 Hz step 0 moves the actor from (−2.4, 0, −0.8) facing −60° to (0.2, 0, 0.5) facing +60°. Follow through step 24. Record the actor, compensating root, animated breast and presented breast separately. Use the horizontal forward axis of the rigid breast, independent of any head or wing motion.

- The first displayed landing sample is one quarter through the previous to current presentation interval at step 0. Also check fractions 0, 0.5 and 1. Log angular error, horizontal displacement, first step within 1° and 1 cm, first step staying there through the remaining samples, peak error and any later loss. A successful arrival must hold both bounds throughout. A one-step pass alone can hide a turn beginning later. These are art tolerances.
- Use a small authored pose search. Compare the requested heading relative to the stored past heading against −120°, 0° and +120° using squared unit-vector distance. Also match the prior wing opening to folded 12° or raised 54° by squared angular distance in radians. Minimise the sum. Preserve the exact wing pose when carrying a load.
- Ordinary turns offset the actor change at first, then unwind over 24 steps by cubic smoothstep. The selected signed turn also adds a local 16° breast lead times `16 u² (1−u)²` at phase `u` from 0 to 1. Neutral adds zero. This motion is a constructed counterexample to diagnosing a turn from the first frame.

## Comparisons and controls

Keep the old heading query, offset and display history. Bypass turn selection and compensation together, with and without presentation history. With a presentation cut, separately keep the old query or keep the old offset. Try relaxing the offset with a six-step half-life. Compare carrying prior transforms in the actor's new frame, resetting all state and refreshing heading, compensation and presentation only on confirmed arrival while preserving wing pose. Include a blind reset on a large ordinary yaw change or a requested jump.

- For the same 120° command with no location change, keep the full reference pivot. A refused jump at step 8 of that pivot must leave it intact. Compare every sample to the uninterrupted turn within 0.1° and report the largest single step. Repeat an ordinary crossing from +170° to −170° to expose wrong-branch interpolation.
- After a successful landing let an old aiming command write the previous actor yaw from step 1 onward. Compare aligning that writer. Treat such a change separately from an animation fault.
- In Godot 4.8 headless, measure actual child transforms through a manual AnimationPlayer clip change before and after immediate evaluation, with and without a parent offset. Separately move warm Node3D hierarchies in a physics tick and compare retained interpolation with resets before and after the move. Record returned interpolated transforms and fractions. If no interior sample is observable say so. Do not infer engine pixels from these calls.
- Save original tables. Independently recompute the motion in Python and the offline 3D viewer. Check transformed model landmarks and rendered differences at a fixed camera with matching clock, materials and background. Check a second viewing direction. Report limits on identifying the cause from a silhouette.

## Reserve

Only after inspecting the main comparisons, take off during an existing turn from +50° to +170° at phase 8/24 with a raised wing. Land at −170°. The outgoing actor, visible body and load no longer share a neutral frame. Compare actor-relative transport, complete clearing and selective refresh. Check both immediate facing and preservation of the load pose. Record failures without retuning.
