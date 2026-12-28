# Moving platforms and handover

Start with a question about the player's intent. Standing on a ship, should the camera turn with the deck or hold the horizon? On departure, should the same input return to a painted mark or reach the same window on a tower? Give each decision a test. Do not couple camera rotation, facing, foot placement and jump velocity by parenting everything to the floor.

## Find the first frame that drifts

1. Paint a mark, stop input and disable pose corrections. Try a stationary box, straight ferry, constant turn and reversal near the rim. Include the slowest physics rate you ship. **Capsule moves relative to the deck** leads to the controller. **Only a boot moves** leads to [contact and pose](contact.md). **Only the image moves** leads to transform sampling, interpolation, history or [camera](camera.md).
2. Record the tick, actual support ID and pose, capsule, fixed toe or prop point, player command, measured displacement, stored velocity, grounded state and contact normal. Record final visual poses separately. For a networked character include the movement base and its sample time in replay and correction. Never compare a predicted actor to a delayed visual platform.
3. Use [the marker tool](evidence.md#planted-markers) on each uninterrupted plant in the correct support frame. Report peak XZ drift, minimum clearance, path, gap and lost contacts. A switch to another ship ends the first interval even if there is no airborne frame. Measure intended walking against a moving local target. An intentionally moving foot is a poor anchor.

## Give displacement one owner

List every contributor. Check engine platform handling, hierarchy, animation root motion, custom velocity, conveyors and networking. Disable one at a time. Test the built-in path first, especially for straight travel. If it misses the target on a rotating deck, try a collision-resolved finite rigid step.

```text
p = current player contact or root in world metres
local = inverse(previous support pose) * p
delta = current support pose * local - p
requested displacement = delta + desired relative displacement
```

Use consistent rigid frames, excluding scale and shear. If custom code owns carry, opt out of equivalent engine motion and inherited leave velocity for that body. Do not add delta twice. Apply the request through the project's sweep, slide and step logic. Rebase next tick on the actual resolved point. Test pushing against a stationary wall while the floor reverses. An absolute anchor can pull the player across the deck after a block. Preserve deliberate slip on ice or conveyors.

## Depart, fall, land

- Choose a departure rule for each move. On constant translation, preserving deck-relative height usually means inheriting vertical speed once. For a stationary ledge on a descending lift, test suppressing the downward component. Keep horizontal inheritance a separate choice. Check both the first displacement and the velocity left for the next step. Compare with a measured rest jump at the same tick rate.
- On a turn, a finite carry step traces a chord. An instantaneous point velocity includes `angular velocity × (point − rotation centre)` plus translation. These differ at low tick rates. Decide which instant launches the jump. Air control should not accidentally erase inherited speed every frame.
- Reacquire from actual floor contact. Check an edge with the capsule centre outside but a rounded corner still in contact. A single downward ray can miss. If the engine hides snap contacts, try a short shape query filtered by walkable normal and layers. Log unresolved IDs. Handle deleted supports, warps and respawns by invalidating the previous frame. Do not carry the jump twice when buffered or during coyote time.
- Land on another support moving the other way, stop and jump again. Inspect the last grounded tick, first air tick, first return, relative velocity, slide and input availability. Check low ceilings, lifts, underside pinches and safe recovery separately before shipping. Record cost if a new shape test runs for many characters.

## Godot sample

Copy [deck_motor.gd](../scripts/deck_motor.gd) into `res://scripts/` in a test project. Use a `CharacterBody3D` with sole origin, +Y up, upright capsule, ground snap, mask seeing the floor and no translated parent. Use synchronised `AnimatableBody3D` decks. Move their targets before the motor runs. Integrate the call into a fresh controller or the existing single movement owner.

```gdscript
extends CharacterBody3D

const Motor = preload("res://scripts/deck_motor.gd")
var motor: Motor

func _ready() -> void:
    floor_snap_length = 0.18
    motor = Motor.new(self)

func _physics_process(dt: float) -> void:
    var axis := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
    var walk := Vector3(axis.x, 0.0, axis.y) * 3.0
    var kick := 5.0 if Input.is_action_just_pressed("ui_accept") else 0.0
    motor.step(dt, walk, kick)
```

This fixture changes the body's platform flags. It owns movement, contact identity, gravity and XZ inheritance. It assumes flat upright rigid decks with horizontal translation and yaw, air momentum without steering and no discontinuities. Call `motor.reset()` after a warp and reset actor velocity and interpolation in the caller. Recheck ground before allowing another jump. The flat example deliberately omits vertical lifts, coyote time, buffered input, moving walls, rotating facing, crush resolution and multiplayer prediction. Replace the sample input with the project's [actions](controls.md).

## Evidence and limits

In a [Godot 4.8 test](https://github.com/dlcksghl159/realism-lab/tree/main/studies/landing), the explicit step kept peak XZ error below 2 mm on 108 synchronised off-centre rotating rides across two backends. Engine carry was more precise on most straight rides. Vertical error still reached 15.4 mm on one backend. A separate wall, walking and crossing fixture [caught a lost contact](https://github.com/dlcksghl159/realism-lab/blob/main/studies/landing/transfer.md) at a ledge. These are flat-box results with specified tolerances. Re-run in your geometry.

Inspect [Godot floor and leave flags](https://docs.godotengine.org/en/4.8/classes/class_characterbody3d.html), [Unity point velocity](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Rigidbody.GetPointVelocity.html) or [Unreal imparted movement base velocity](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/UCharacterMovementComponent/GetImpartedMovementBaseVelocity) in the version you use. Only the Godot sample above was measured here.
