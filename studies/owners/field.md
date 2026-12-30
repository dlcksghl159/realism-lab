# Trace the first accepted command

Use a disposable local scene. Pick a marker straight ahead and another above it. Give each player a different door and a visible seat number. Record a short sequence with local labels such as A and B. Skip serial numbers, account details and real player identifiers.

| Record at the boundary | Record at the motor or UI |
| --- | --- |
| Connection, current assignment, control mode, sample order | Which character received movement, yaw and pitch on every tick |
| Whether each reading was available, both mapped axes, button state | What unlocked each control and which seat the prompt names |
| Pause, removal, return, assignment change or explicit tap | First command accepted, first door opened, old commands discarded |

## Did the player ask to change modes?

1. Test a tap that switches from walking to aiming. Show **Aim on** and, if waiting, **Center the stick to start**. Try moving immediately, holding the view level and tapping back to walking while still deflected. End locomotion when the stick leaves walking. Our round trip carries direction into Aim and waits for center on the way back to avoid an unintended step. The same held button cannot toggle twice.
2. Inspect the value **on enabling** the new action. [Unity Input System 1.11](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/api/UnityEngine.InputSystem.InputAction.html#UnityEngine_InputSystem_InputAction_wantsInitialStateCheck) describes a state check for Value actions on the next input update. An unchanged deflection can trigger the action. A callback alone gives weak evidence of a fresh gesture.
3. Repeat with any external remapping enabled. [SpecialEffect demonstrates a switch that changes which logical stick a single physical joystick operates](https://gameaccess.info/how-to-play-two-joystick-games-using-one-joystick-with-an-xac-and-titan-two/). [TechLab's French QuadStick assessment](https://techlab-handicap.org/produit/quadstick/) describes using the joystick itself to choose a configuration. Check what keys and values actually reach the game. A device's mode indicator and the game's Aim indicator can describe different states.

Observe center on the **active** control after its known mapping. In the [fresh trace](angles.tsv) one center sample lets every rule reach 3° right and 4° up. Removing that reading keeps the center gate shut. Test a quick return between polls. Inspect both raw and mapped travel with the [stick guide](../../skills/realism-lab/references/look.md#inspect-the-stick-at-three-places).

## Who owns this connection?

- The [Gamepad working draft](https://www.w3.org/TR/2026/WD-gamepad-20261119/#dom-gamepad-id) describes a product identifier and [reuse of the lowest vacated index](https://www.w3.org/TR/2026/WD-gamepad-20261119/#dom-gamepad-index). A new logical connection needs fresh state even at a familiar slot.
- [SDL 3 joystick IDs](https://wiki.libsdl.org/SDL3/SDL_JoystickID) identify a connection. [Unity Input System 1.11](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/api/UnityEngine.InputSystem.InputSystem.html#UnityEngine_InputSystem_InputSystem_disconnectedDevices) describes possible mistaken reconnection matches based on device descriptions.
- A host may supply stronger evidence. [Xbox distinguishes a device ID from a session user and allows multiple devices per user](https://docs.xbox.com/build/core-features/common/user/users-input-devices). Its [worked association change](https://docs.xbox.com/build/core-features/common/user/users-timing-of-user-to-device-association) includes a controller changing users while the game knows only the earlier user. Check changes even without an unplug. Use a verified current association only within its scope.

Keep unrelated seats active when possible. Give the remaining player access to recovery controls without granting control of the missing character. If needed, display the vacant seats. Let a fresh press choose the highlighted character, show its number and offer correction. Consume the press in this UI. Establish any intended sharing explicitly. Our model accepts one logical input source per seat, so combine authorized co-controls before routing. It has no knowledge of a silent exchange between people.

## Separate the two releases

With the seat confirmed, vary just the first reading after a break. Send the same next reading every time, with the stick forward and Use down. The helper treats the controls independently.

| First stick reading | First Use reading | Movement on next reading | Press on next reading |
| --- | --- | --- | --- |
| Unknown | Unknown | No | No |
| Centered | Unknown | Yes | No |
| Unknown | Up | No | Yes |
| Centered | Up | Yes | Yes |

These are input permissions. The game can still require the character to be at the door.

## Try the helper

[Router](handoff.py) gives every assignment or role a new `Visit` object. Keep it with the reading from collection through use. Here the pad returns with Use held. These statements can run together in the study directory.

```python
from handoff import Router

r = Router()
player = r.assign(source=0, seat=2)
r.deliver(r.sample(player, (0, 0), False))
pending = r.sample(player, (0, 5), True)
r.retire(player)

# Only after a confirmed pairing
back = r.assign(source=0, seat=2)
assert r.deliver(pending) is None
assert r.deliver(r.sample(back, None, None)) == (2, (0, 0), False)
assert r.deliver(r.sample(back, (0, 5), True)) == (2, (0, 0), False)
```

- Supply complete sampled state in order. A quiet event queue alone says nothing about release. Use `None` for an unavailable field. [SDL 3's axis read](https://wiki.libsdl.org/SDL3/SDL_GetGamepadAxis) can return zero for either invalid input or a centered axis. Our deliberate substitution of a released button too is a separate synthetic fault.
- For a button that swaps the role of the same mapped stick, use `toggle_sample` in place of `sample`. A fresh tap creates a new visit before processing the axes. Apply only the returned packet on that tick. The old role gets no movement and the tap is consumed.
- On removal retire the affected visit. On pause suspend active visits, cancel pending work and establish current assignments again at resume. A late packet carrying its original visit is refused. Giving it the new visit as the queue drains defeats that check.
- A valid center opens movement. A released button followed by down creates one press independently. If centering is unsuitable, try an explicit **Use held direction** choice on the recovery panel. In [the panel test](stress.py) we observe button up, then a fresh activation, consume it in the panel and call `r.change_role(back, "carry")`. Use the returned visit. The next sample moves the camera without also issuing Use. The choice requires another activation and no continuous button hold.

This is a one-button example for a trusted local adapter. The host supplies mapping, validity, confirmation, clock and focus. Test whether the recovery panel and its alternative are reachable on the actual setup. The [access guide](../../skills/realism-lab/references/access.md) covers the rest of the trip.
