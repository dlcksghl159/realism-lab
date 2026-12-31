# Contact, characters and response

## Find the first physically implausible frame

Put a visible marker at the contact, draw its support frame, record timestamps for input, simulation, selected pose, final pose, rendered frame and observable response. Use separate clocks explicitly. A logged event may precede the heard sound or displayed frame. Avoid estimating end-to-end latency from the simulation log alone.

### A grip or attached prop shifts

Trace the wrist and a point near the tip of the object. For two links of lengths `a` and `b`, the distance from the shoulder to the wrist must stay between `abs(a-b)` and `a+b`. Leave some room at both limits. A shoulder can turn into the free hand during a blend. Watch for a pole flip and check the elbow against the torso.

Sample **between** good keys. Compute the wrist from the intended grip and apply the actual chain solution. Then project the tip from the solved grip, including the hand rotation. Blending wrist offsets relative to the shoulder in common axes keeps feasible endpoints inside the outer ball, but the line can pass through the inner hole. It also changes the tip path. Compare the [contact query](impact.md) before changing an active cut. If the free hand folds into the chest, try a recovery pose on the outside.

### Gripping a curved surface

Record a point on each pad in the support's local space. For each displayed pose, move that point by the new support transform, then by the inverse of the current limb parent. Constrain the tip to that target and distribute the correction toward the next free joint. Inspect reach, stretch and deformation. A finger resting on the far side of a lip may need to uncurl **before** the wrist can move away.

Measure three things separately. Did the required contacts persist? Did any other surface cross the prop? Did the contact points slide while both surfaces still touched? Test at least one deliberately deeper motion. In the [kingfisher landing](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/grip.md) a small change to the body motion led to 65 sampled crossings with a dense coat and none on the lighter mesh. Check the detailed model before relying on a passing proxy.

### Sliding or locked feet

For a procedural walk, [forecast the stance and check the solved ankle](stride.md) during turns, braking and glancing hits. Keep the underlying controller independent so you can replay one route with several rigs.

1. Inspect a raw cycle on a straight path. Compare displacement of the pelvis or root with the intended support-relative stride. Check units, playback rate, capsule speed, root-motion extraction and animation retargeting before procedural correction.
2. Mark heel strike, flat stance, pivot, toe-off and swing. Track a fixed physical marker in the coordinate frame of its actual moving support, transformed to orthonormal metres. Switch or release the marker during a pivot. A toe lock and heel lock do not apply for the same interval.
3. Inspect transitions and foot choice near sudden reversals. If the source motion or search database lacks the needed turn or stop, add it before widening the IK reach. Blend leg correction during the contact window. Bound pelvis offset by both legs' reach and check the knee pole. Release on lost support or a jump.
4. Compare horizontal travel, vertical separation from the true contact plane, penetration, knee velocity and time to regain control. Run on level ground, a ramp, alternating steps, a stop and a rotating platform. The [contact tool](evidence.md#planted-markers) measures drift and change in height. For a known local plane, include its height to catch constant penetration. For moving supports, first test [platform carry](platforms.md) without animation.

### Decide whether a foot needs a lock

Try a constant straight walk first. Match the distance the sole moves backwards during stance to **speed relative to the surface × stance time**. A speed curve needs integration. A turn needs the actual change in facing, too. If a straight cycle works, try a tight weave and the same weave on a turning prop. Check the final rig against the surface before tuning the controller.

For a rigid support, let `S` map the support into the world, `C` map the character to the world and `F` place the intended sole in character space. Save `A = inverse(S) × C × F` once on contact. On subsequent ticks the target is `inverse(C) × S × A` in character space. Evaluate all transforms at one time. Lock a tread point, derive the ankle using the boot offset, and blend out into the toe pivot. Use a different frame per foot when straddling two objects. Drop the old anchor on a support change, a jump or a teleport. A bending bridge may need a local surface patch.

Measure the **solved** sole even when the IK target is stable. Count reach clamps. Measure the worst joint change on release as well as flat drift. Compare your actual display poses if the physics result is clean. A good lock can still cause knee pops, hold a stale pose or slide in render interpolation. The [moving-deck test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/docks/gait.md) includes a straight-path control, a wrong-frame example and a CSV cross-check.

For rapid changes of direction, [redirect a transfer](stride.md#redirect-a-foot-in-the-air). Watch for both feet releasing together and for a stale landing after a hit.

### Hand, weight and impact

Use a shared prop-local handle target. Match approach direction and movement range first, then constrain the hand near grasp. Maintain grip while the door hinge rotates. If out of reach, step closer or release. Test different bodies, interruptions, lagged network corrections and closing the door from the other side.

For an impact, align pre-contact acceleration, collision time, impulse direction, support reaction, follow-through and recovery. Compare object displacement against mass and constraints. Do not add camera shake to disguise missing resistance. Check slow motion for tunneling and regular speed for agency. Compare reduced motion and sound off. Respect the user's assets and audio permissions.

### Who has the weight?

On a set-down, mark support, the first fingertip opening and the last fingertip leaving on the **same take**. Let the support carry the weight while the hand finishes. Try a moving tray and a re-grab on the next tick. Compare a simultaneous release with one finger peeling away. Check what the player can see from behind the wrist and when the first drawing goes missing.

In [3,528 recorded lifts](https://github.com/dlcksghl159/realism-lab/tree/main/studies/spool/fingers/), the median interval between the two release labels was 18 ms. Subtracting the two separate medians would give 53 ms. The detector starts at support and cannot establish whether contact broke earlier. Test your own timing. Keep the command separate from that last bit of acting and show its result even if a brief pose falls between frames.

### Faces, eyes and silhouettes

- Lock the head pose and move a light. Inspect diffuse color, specular lobes, pore scale, ear transmission and shadow terminators separately. Check scattering length in world units. Waxy skin can arise from lost microcontrast, an oversized scatter radius or a clipped color transform. Test the join to the neck.
- Inspect a catchlight under a moving source. Separate corneal reflection, iris depth and lid occlusion. Check gaze convergence at near and far targets, eyelid follow and blinks around attention changes. Require a stable target during a short head turn.
- Test a close groom and card LOD in front light, rim light and motion. Inspect root anchoring, tangent orientation, thin transparency, silhouette change, temporal shadows and pass cost.

### A scene that responds

For a closed metal door compare nearest hand distance to the handle, latch event, door rotation, changing sound obstruction and a nearby character's line of sight. Trigger state changes from the observed world and avoid reactions through sealed walls. Retry across a cancellation and a blocked path. For a heavy backpack, compare shoulder motion against strap lag, clipping and recovery under a quick turn. Test a still frame and a time series separately.

[Footskate cleanup](https://graphics.cs.wisc.edu/Papers/2002/KSG02/), [an IK implementation](https://www.theorangeduck.com/page/inverse-kinematics-foot-locking), [Unreal pose warping](https://dev.epicgames.com/documentation/en-us/unreal-engine/pose-warping-in-unreal-engine), [motion matching](https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-matching-in-unreal-engine), [skin profiles](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-a-subsurface-profile-in-your-unreal-engine-materials) and [a Korean foot placement example](https://www.youtube.com/watch?v=0rjhNtdmgVI&t=40s).
