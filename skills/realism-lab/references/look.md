# A first-person camera at two speeds

Use this guide for fine corrections, turning to face a sound, panning a telescope or moving a reticle through zoom. The same tests work for a third-person orbit. Keep [camera collision](camera.md), [remapping](controls.md) and [visible selection](selection.md) separate.

## Find what the player wants to preserve

In a copy of the project, put one landmark just off center, one halfway to the edge and another behind the player. Offer both a slow correction and a quick turn. Capture the actual input, the result after each processor, the camera pose at the action and the frame shown. Try a second field of view and a narrow viewport. Repeat one adjustment while moving the character. Ask which task got harder.

- **Aiming at a small detail.** Preserve direction through the full circle. Put a mark a little outside rest, creep around it and try to hold still. Compare a straight response with a gentler start at the same maximum turn rate.
- **Finding a door behind you.** Measure the largest sustainable turn rate. At 180 degrees per second a full-stick reversal of view takes one second before any acceleration or easing. Include an accessible way to turn without holding a direction for a long time.
- **Following a ledge.** A little cross-axis suppression can help a straight run. Use a different action or curve for the camera. Test diagonal movement away from the ledge too.

## Name the unit before tuning the value

| Source | Meaning to verify | Integration |
| --- | --- | --- |
| Pointer displacement or touch drag | Delta since the last consumed reading in declared units | Sum each increment once. Multiply by degrees per unit. |
| Absolute pointer or finger | Position in a known coordinate system | Subtract the previous point for the same contact. Rebase on capture, resize or owner change. |
| Held stick or key | Current request for a turn rate | Integrate degrees per second over the interval the request owned. |
| Gyroscope | Device-specific angular velocity or orientation | Integrate a rate over sensor time once or take the relative rotation of orientation samples. Check device axes and recentering. |

A navigation stick may control an absolute cursor, a rate or a turn toward a bearing. Read the binding first. A slow and a fast physical sweep with equal travel can also differ because of device or OS acceleration. Log both.

For mouse lock in a browser, [movement units vary](https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/movementX). Do not promise a physical cm/turn without a device measurement. A request for [unadjusted movement](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API) may be ignored. For a CSS drag, subtract client coordinates. If processing [coalesced readings](https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/getCoalescedEvents), avoid adding the parent delta again. Keep the canvas backing size out of that calculation. In Godot compare [mouse](https://docs.godotengine.org/en/stable/classes/class_inputeventmousemotion.html) and [finger](https://docs.godotengine.org/en/stable/classes/class_inputeventscreendrag.html) `screen_relative` against `relative` under content stretch.

## Inspect the stick at three places

1. **At the boundary.** Record each released position, a slow full circle, a straight push and another circle after reversing direction. Identify the device and any upstream mapping in a private test log. Check both sticks separately. Test the weakest reachable direction with the intended player. Do not tune around a single spike.
2. **After the input layer.** A second dead band can hide the entire useful part of a small correction. For example, remapping 0.18 to 0 and 0.94 to 1 twice with a linear curve makes the second threshold occur at 0.3168 of original travel. Trace small diagonals through both layers.
3. **At the motor.** For a circular mapping, measure radius `r`, clamp `(r − inner) / (outer − inner)` to 0–1 and raise it to a positive exponent. Multiply by the unit input direction. Return zero inside the center, including at zero. Apply the curve to magnitude only when preserving direction. Saturation before the physical rim can help reach a full turn. It costs precision near the edge.

Use the project's native path if it already does the job.

- [Godot](https://docs.godotengine.org/en/stable/classes/class_input.html#class-input-method-get-vector) `Input.get_vector` combines four actions with a circular dead zone. The default uses their mean. Two `get_axis` calls can disagree with it on diagonals. For a custom curve start from an unshaped pair, for instance the two signed differences of `get_action_raw_strength` on isolated bindings. Check whether the platform has already filtered them.
- [Unity Input System](https://docs.unity3d.com/ja/Packages/com.unity.inputsystem%401.4/api/UnityEngine.InputSystem.Controls.StickControl.html) exposes a stick and its component controls. Inspect processors on the device, binding and action before adding one. Compare the pair with the two components. Follow the input update mode and avoid accumulating a running frame total as if each notification were new travel.
- [Unreal Enhanced Input](https://dev.epicgames.com/documentation/unreal-engine/API/Plugins/EnhancedInput/UInputModifierDeadZone) exposes lower and upper thresholds and a type. Inspect modifiers in their actual order. Test the active context with a menu held open.
- [Browser](https://www.w3.org/TR/gamepad/) axes are the readings the page can see. Check the mapping before assuming a stick layout. If a slot is replaced or input disappears, release its held actions. Wait for neutral before accepting another rate.

## Compare a trace offline

Open [Stick Check](../scripts/stick.html) directly in a browser. Switch among nine languages while keeping your input trace. Choose **Compare fine aim** for the 0.25-radius example. Step across the diagonal with the slider under the dials. Compare **Silent** with the peak direction error. A silent output has no direction. Then try **Ledge** and see which setting holds exactly horizontal.

- For a controller, choose **Gamepad**, press a button on the desired device, select the stick and record the release separately from the outer sweep. Stop before switching windows. Inspect **Travel by direction**. A sector reports the maximum among observed samples. It may miss a peak. Empty means unobserved.
- If the browser or mapping is unsupported, use a local CSV with header `x,y` and up to 8,192 readings in order, one pair per line, each component between −1 and 1. Capture both sides of your game's processing separately. Remove identifiers before sharing. No network connection is required.
- Export preserves step, input and output. Reopening an export uses just the input pair. Save your method, inner and outer limits and exponent alongside the file. The playback speed is illustrative. Use timestamps in the engine log for a rate or latency measurement.

## Choose a zoom rule

Use the actual field of view after lens, crop and aspect. For a symmetric perspective camera, a ray at a fraction `d` of the half-width has an angle of `atan(d × tan(horizontal FOV / 2))`. Use radians in trigonometric functions.

| Desired invariant with a fixed viewport | Gain relative to the base sensitivity |
| --- | --- |
| Equal world angle for equal input | One |
| Equal infinitesimal screen travel near the center | Ratio of the tangents of the half angles, active over base |
| Equal input to center a target at fraction `d` | Ratio of the two ray angles at that fraction |
| Equal input to the edge | Ratio of the full angles on that axis |

These tests use separate targets at the same screen fraction in each view. A fixed world landmark moves on screen under zoom. A zoom centered on a cursor may require a camera rotation or a pivot translation to keep the selected world point under it. Reproject the point after moving. Use unprojection for lens shift, a cropped render, stereo, distortion or a view that straddles a pitch stop. For an orthographic pan, check world units per displayed pixel.

A horizontal edge match and a vertical one may disagree. Matching each independently can change the direction of a diagonal. Test this explicitly. A single center match under uniform optical zoom preserves the local ratio. For a player who values a familiar 180-degree turn, also try keeping the angular gain.

## Try a turn and a snapshot

Run this as an ES module from the installed skill directory. Use one time origin in milliseconds. The example uses positive right and down. The output is continuous yaw and bounded pitch in degrees.

```js
import { Look, radial, span, gain } from './scripts/look.mjs'

const turn = new Look()
const [x, y] = radial(0.56, 0, 0.18, 0.94)
turn.rate(0, 180 * x, 180 * y)
console.assert(Math.abs(turn.at(100).yaw - 9) < 1e-8)
turn.pause(100)
turn.pause(2100, false)
console.assert(Math.abs(turn.at(2400).yaw - 9) < 1e-8)

const shot = new Look()
shot.drag(3, 6, 0)
shot.scale(5, gain(75, span(75, 1 / 4), 0))
shot.drag(6, -4, 0)
const photo = shot.at(8)
shot.drag(10, 7, 0)
console.assert(Math.abs(photo.yaw - 5) < 1e-8)
console.assert(Math.abs(shot.at(12).yaw - 6.75) < 1e-8)
```

The same operations are in [GDScript](../scripts/look.gd) and [C#](../scripts/Look.cs). GDScript writes return a success flag. Check it before reading `at(t)` and reject non-finite outputs. Pass both scale factors and use 1 for fixed angular gain. C# uses `RealismLab.Look` with PascalCase names and returns a pair of doubles. JavaScript and C# reject malformed inputs with exceptions. Wrap the final yaw for the engine if needed. Verify rotation order and axis signs with one visible marker.

- Commit events in order. An input at time `t` first settles the previous rate up to `t`. Send the sum of all active rates when any device changes. A drag is an increment already in base degrees. Insert zoom changes and actions at the point where they took effect. A pose query does not advance the event clock. Copy the pose and lens at the action, before any later input.
- If you poll a controller, the next reading cannot tell you exactly when a change happened. Decide how to handle a long gap. Holding the old rate, using the new one retroactively and limiting catch-up each have costs. Record raw readings separately from the rendered path. On focus loss clear pending movement, stop the rate and explicitly rearm on return.
- Check a held turn, an equal-distance drag, a reversal at the pitch stop and a shutter between two updates at several refresh rates. Include a second touch, an interrupted zoom and a second attempt with the controls remapped. Test a digital or step alternative and a steady camera with reduced motion. Keep a player judgment separate from the arithmetic.

## Keep the center of a pinch still

Two fingers can move in opposite directions while their midpoint stays fixed. If the input layer sends two events and the first event changes the focal length, adding half of each displacement at its own gain can move the camera. Check both event orders. Include a pinch close to a zoom stop.

For a rectilinear view near its center, measure the finger midpoint relative to the viewport center in the same units before and after the event. Let `old` and `next` be those two signed offsets along one axis. After setting the **clamped** zoom, the content drag in new screen units is

```text
ratio = tan(oldFov / 2) / tan(newFov / 2)
drag = next - old * ratio
```

Apply the same equation on the other axis. This maps the old offset into the new lens before taking the difference. With a fixed sensor the ratio is also new focal length divided by old focal length. Convert the drag through the new screen gain, with the sign appropriate for moving content. A world-space anchor and a ray through the new pixel are more appropriate for a wide field, oblique board or constrained camera. Rebase when a finger lifts, the viewport changes or gesture ownership moves. The [Reedlight input adapter](https://github.com/dlcksghl159/realism-lab/blob/main/web/reed/input.mjs) uses this local approximation.

After closing a menu, clear held directions and disarm face buttons **at the transition**. A later notification may arrive after the next controller poll. Try a cancel immediately followed by a held confirm, a controller that disappears mid-turn and another pad taking its place without an empty poll. Require a neutral sample on the newly active device before accepting its rate.

[Comparison and measured limits](https://github.com/dlcksghl159/realism-lab/tree/main/studies/look) · [Stick wear](https://blog.hypersect.com/interpreting-analog-sticks/) · [Accessible analog settings](https://specialeffectdevkit.info/input/4_analog_sensitivity/) · [Focal length scaling](https://www.kovaak.com/sens-scaling/)
