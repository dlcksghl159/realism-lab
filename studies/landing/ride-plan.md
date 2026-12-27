# Can the player stand still on a turning floor?

A player stands at a painted mark on a ferry, jumps and lands again. Three different failures can look like a bad animation. The character can drift relative to the deck. The visible deck can be one step away from its collision surface. The jump can lose or double the ferry's velocity. Measure these before adjusting any bones.

## Prior observations

In a small Godot 4.8 pilot at 60 physics ticks per second we moved one box in a straight line. With [physics synchronisation](https://docs.godotengine.org/en/4.8/classes/class_animatablebody3d.html) off in Jolt, the node could be one step ahead of the physics transform during the callback. On a lift descending at 1.5 m/s a requested 5 m/s jump left a stored upward velocity of 3.5 m/s with full inheritance and 5 m/s with downward inheritance suppressed. This motivated the following tests. We have not run these rotation paths or the landing grid.

## Common setup

Use the official Godot 4.8 stable editor, standard precision, with Jolt Physics and Godot Physics 3D separately. Confirm the direct body state class at runtime. Use 24, 30, 60, 90, 120 and 144 ticks/s, fixed time, gravity 9.8 m/s². No presentation interpolation. Use a horizontal AnimatableBody3D with a 20 × 0.3 × 20 m box ending at local Y = 0. The CharacterBody3D has its origin at the sole, an upright capsule 1.8 m tall with 0.35 m radius, default safe margin and 0.18 m of floor snap. Give it no input during a ride. Capsules collide with the floor only. Start at Y = 0.003 m, settle for 12 ticks. Update the platform target before moving the character. Compare methods using the very same support at each tick. Preserve raw state, including any lost contacts, failures and invalid starts.

## Ride

Hold one point on the deck for three seconds. Initial local XZ points in metres are (0, 0), (0.55, 0), (−1.2, 0.9) and (1.44, −1.92). Test both values of `sync_to_physics`. With time t in seconds, rotate around +Y. Set the target at the end of each step. Use these motions.

| Route | X, Z origin in metres | Yaw in radians |
| --- | --- | --- |
| Rest | 0, 0 | 0 |
| Ferry | 1.7 t, −0.8 t | 0 |
| Turntable | 0, 0 | 1.125 t |
| Reverse | 0, 0 | 0.87 sin(2.2 t) |
| Bend | 1.63 sin(1.17 t), 1.14 (cos(1.17 t) − 1) | −0.81 t + 0.35 sin(2.1 t) |

Compare four strategies. Send horizontal displacement through the normal character movement call as velocity. Retain downward pressure while supported.

1. **Built-in** uses the engine's default moving floor handling.
2. **Translation** disables platform following and adds the change in the support origin from the physics server.
3. **Rigid** disables platform following and maps the character's previous world point through the previous inverse and current physics transforms. Take the resulting horizontal displacement. Do not teleport or continuously force a return to the original point.
4. **Double** leaves platform following on and also applies that rigid displacement. This deliberate ownership error is a negative control.

Record peak XZ offset of the sole from the initial mark in the physics surface's frame and, separately, the support node's frame at the end of the callback. Record peak normal separation and lost floor ticks. The node metric is a transform check. A screen capture can see a different interpolated pose.

Primary sample per backend is 54 rotating rides (three turning paths × three noncentral marks × six rates) with sync enabled. Compare the median, nearest-rank p95 and maximum of the per-ride peaks. An explicit rigid displacement is a candidate for a precision requirement only if it reduces median error by at least 80% against built-in, keeps maximum error below 2 mm and loses no floor contact. Require a maximum below 2 mm at rest and in straight travel too. Report each backend independently, all regressions and the effect of ignoring rotation or adding motion twice. A positive result is restricted to flat, unobstructed, known supports without player motion. Try blockers and control handover before using any result in a game.

## Leave and return

Run separate synchronised translations with horizontal speed −2.25, 0 or 2.25 m/s and vertical speed −1.75, 0 or 1.5 m/s. Start at the origin. Move for 0.5 s before a jump. At takeoff assign a vertical speed of 3.5, 5 or 6.5 m/s without gravity that tick. Afterwards apply gravity before movement and preserve horizontal velocity. Follow for 2.5 s. Compare [the three engine policies](https://docs.godotengine.org/en/4.8/classes/class_characterbody3d.html) and a negative control that adds the platform velocity to the jump command while leaving full engine inheritance on.

Record the stored velocity immediately after takeoff, the measured first-step displacement, peak rise in world and deck frames, first return to the deck, horizontal miss of the initial mark at that landing and any missing takeoff or return. Include failures in the attempted count. Compare matched stationary runs. Test two separate design targets.

- **Stay with a translating deck.** Keep the landing within 2 cm of its mark and the deck-relative apex within 2 cm of a jump from rest at the same rate and speed.
- **Keep world height on a descending lift.** On downward runs only, preserve the stationary world apex within 2 cm and land within 2 cm of the moving mark.

Report pass counts and largest errors. Never select a universal winner from the two targets. Compare to the continuous ballistic model as a diagnostic. Do not substitute the continuous apex for the measured stationary reference. Platform acceleration, rotation in flight, hand-authored air control, ceilings, changing gravity and root motion are outside this test.

## Sources and scope

[Godot character motion](https://docs.godotengine.org/en/4.8/classes/class_characterbody3d.html) and [its 4.8 source](https://github.com/godotengine/godot/blob/4.8-stable/scene/3d/physics/character_body_3d.cpp) identify potential owners. [Unity point velocity](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Rigidbody.GetPointVelocity.html) and [Unreal movement base velocity](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/UCharacterMovementComponent/GetImpartedMovementBaseVelocity) give related inspection points. The experiment measures Godot only. These targets are design tolerances for a reusable fixture. They are not perceptual thresholds.
