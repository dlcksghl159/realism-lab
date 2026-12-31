# Can I get back with the same device?

Use this when a menu looks right in a screenshot but a player cannot undo a step, reach a button or see where the next input will go. Inspect [one action and its owner](controls.md) first if two handlers fire.

For one-input navigation, start with [the switch route](access.md#when-a-single-button-is-available). Test a modal opened from a shortcut with no button focused. On close, remove or make the old contents inert, find a live return target and activate once. Include browsers where a dialog cancellation arrives after another key event.

## Find the first wrong step

Use the smallest problematic input route. For instance, start on Help, press Up to reach the wide Play button, then Down. If Watch now has focus, all three buttons may pass a reachability test. The missed expectation was the return trip. Decide whether the group needs fixed neighbors, a remembered column or a deliberately consistent default. Ask the player where they expected to land before showing the change.

- **One owner per device.** Keep a stack of player, active layer, last control ID and scroll position. Opening a modal suspends the parent. Release held gameplay actions and movement. Keep controller ownership through device changes until an explicit handoff. In local multiplayer, scope focus and pause per player where appropriate.
- **Enter on a visible, safe choice.** Use the actual landing control, including when the intended default would start below the fold. On close, restore the caller by stable ID, reveal it in its scroll area, then fall back to a surviving sibling or the heading if necessary. Preserve focus through changes to label, count and device glyph.
- **Separate navigation from editing.** A horizontal slider can own Left and Right. Offer Up, Down or a clear Done action to escape even at both limits. Give modal key capture a way back that cannot be rebound inside it. Confirm swaps and destructive choices. Stop a held button from activating the next layer.
- **Reveal focus in motion.** Inspect the full focused rectangle plus indicator after scrolling, and during easing. Account for sticky headings, overscan, the virtual keyboard and partially clipped lists. A hover highlight alone disappears when the mouse stops moving. Do not let a parked cursor steal selection.
- **Keep a sequential route.** Check every essential action without a pointer or analog precision. Include a long list, the last row, an empty state, a disabled item, disconnected pad and a closed dialog reopened at increased text size. Test the actual controls through resume and retry.

### A highlight can survive lost focus

Highlight the second command, click a gap, move down once and confirm. Record **which command received the activation**. Compare a hover and a click on another button. Repeat inside a conversation. In the [harbor cabinet](https://dlcksghl159.github.io/realism-lab/arcade-keys/), returning to the first item gives one activation on the wrong row. Dropping focus leaves the marker but gives none.

Log the pointer press, default focus change, release and click. A repair on click may be late. If the background is inert, preserve focus only for the relevant game buttons on that surface. Try the same action with a draft text field. It may need to blur to accept an edit. Preserve intentional dismissal, Tab navigation and the platform’s own focus rules. [Replay the 60 cases](https://github.com/dlcksghl159/realism-lab/tree/main/studies/arcade-keys/).

### Check the action and the panel

On a pause screen press Retry by keyboard, then in a fresh visit by pointer. Record the button under the pointer, the one with keyboard focus, the selected action, which request the game received and whether the panel closed. Start a second attempt to check the result. A successful request can leave the overlay open. A hidden overlay can resume the old attempt. Use a counter to test double activation. A flag only tells you that a request happened.

If the selector and focus move together in the first recording, open by keyboard with the pointer resting on another button. Nudge it by a pixel. Test an explicit click as well as navigation to the same action. [A masked comparison](https://github.com/dlcksghl159/realism-lab/tree/main/studies/keepers/) shows why the distinction matters.

## Changing the range while a control has focus

Test the longest replay, inventory stack or zoom range first. Move past the end of a shorter range. Switch to that shorter item. Then come back. Log the model value and every UI callback in order. In one replay viewer, switching from frame 915 of 1,345 to a 144-frame shot should have selected frame 81. The widget clamped the former value to 144 and sent an edit back into the new shot.

1. Decide which value belongs to the new item. Keep that stable while installing limits, step, units, focus and label.
2. Suppress your own edit handler during the complete UI update. In Godot, [changing the maximum](https://github.com/godotengine/godot/blob/4.8-stable/scene/gui/range.cpp) can change the value before you assign the new selection. [A silent assignment](https://docs.godotengine.org/en/stable/classes/class_range.html#class-range-method-set-value-no-signal) covers that assignment alone. Prefer a local guard for shared widgets. On a private widget, if you [block signals](https://docs.godotengine.org/en/stable/classes/class_object.html#class-object-method-set-block-signals), restore its previous state.
3. Read the result back. Trigger one genuine user adjustment and verify one response. Include a single-value item, a held direction, a language switch and a full round trip. Check the [picture](shutter.md#when-the-player-rewinds-a-clip) and the receipt or saved state as well as the thumb.

## Check the graph

On a layout change, give [focus.mjs](../scripts/focus.mjs) the enabled items of one finite scope in reading order. Use consistent top-left rectangles in content space, including offscreen scroll targets. For virtual lists, model logical neighbors first, then materialize and reveal the chosen row. Recompute geometry after text or resolution changes. Keep each player's state separate.

```js
import { focusMap, MenuStick } from './scripts/focus.mjs'

const map = focusMap([
  { id: 'play', x: 0, y: 0, width: 240, height: 64 },
  { id: 'watch', x: 0, y: 80, width: 112, height: 48 },
  { id: 'help', x: 128, y: 80, width: 112, height: 48 }
])
const { unreachable, noReturn } = map.audit('play')
const step = map.walk('help', 'up')
const back = map.walk(step.to, 'down', step)
console.assert(back.to === 'help')
const stick = new MenuStick()
stick.step(0, 0, 0)
console.assert(stick.step(0, -1, 50) === 'up')
```

`move(id, direction)` ranks gaps between rectangles and centre offsets with a penalty for changing lanes. Ties use the supplied order. `links: { up: 'play', left: null }` forces Up and reserves Left. The host must still edit the value. `next` and `previous` cycle independently. Choose wrapping per context. A list that loads more items at the end may need an explicit boundary.

`walk` optionally remembers just the last directional step. An immediate reversal can return to its source unless the destination reserves that direction. Drop history on a blocked step, activation, drag, pointer selection, sequential move, scope change or reflow. This rule can make the same direction depend on arrival. Avoid it when fixed spatial correspondence matters more, such as a grid of equipment slots.

`audit` walks static edges from the entry, then reversed edges to find controls that cannot return. Test arrows alone before adding a sequential fallback. For history-dependent behavior, visit states of (previous ID, current ID, incoming arrow), plus fresh entries. Search back from every state focused on the original entry. Record unreachable items, trapped states and failed immediate reversals separately. [A worked example with two baselines](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/navigation.md) includes a case where changing the geometry score increased one-way steps.

`MenuStick.step(x, y, milliseconds)` reads a normalized stick with Down positive. After `reset()` it waits for neutral. Use a higher threshold to engage than to release. Limit repeats to one per poll after a stall. Filter held buttons separately. On disconnect, stop movement and provide a way to resume with another device. Test drift and repeated diagonal input on hardware.

## Where to look in the engine

| Host | First check |
| --- | --- |
| [Godot Control](https://docs.godotengine.org/en/4.4/tutorials/ui/gui_navigation.html) | Set initial focus after controls enter the tree. Inspect directional neighbors separately from Next and Previous. Recheck on hide. |
| [Unity uGUI](https://docs.unity3d.com/Packages/com.unity.ugui@2.0/manual/script-SelectableNavigation.html) | Visualize Selectable links. Try Explicit around sliders, mixed size tiles and ragged rows. Inspect the selected object on enable. |
| [Unreal CommonUI](https://dev.epicgames.com/documentation/en-us/unreal-engine/input-fundamentals-for-commonui-in-unreal-engine) | Check the active widget's desired focus target and input configuration. Verify the owning player after popping the layer. |
| [Web dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) | Use native controls, label the modal, check Tab and Escape, then test controller polling separately. [Gamepad API](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API) |

Use [Xbox UI navigation](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) and [Android controller design](https://developer.android.com/games/sdk/game-controller/essential-design-considerations) to plan the route. A graph cannot tell whether the player can read a label, predict a move or recognize focus. Test those with people using their preferred devices.

## Reverse a moving highlight

Switch selection, accessible state, activation target and a steady focus outline together. Give only an extra accent a spring. At each new input advance to its timestamp with the **old** target. From [response.mjs](../scripts/response.mjs) use `critical(state, goal, omega, seconds)`, where `state` has position `x` and speed `v`. Use the same positive angular frequency `omega` in inverse seconds on each axis.

Critical damping can still let a moving accent retreat or cross a new goal. For a monotone response to a fixed goal, call `approach(state, newGoal, omega)` once at interruption. It limits velocity to the interval between zero and `omega * (newGoal − x)`. For a straight path in 2D or 3D use `alongSegment(position, velocity, goal, omega)` to get the new **velocity** vector. Compare the speed cut with retaining momentum. An axis-by-axis clamp can miss the line. Remove the accent under reduced motion. [Test rapid reversals and oblique views](https://github.com/dlcksghl159/realism-lab/tree/main/studies/handoff/).

For rapid input keep the timestamp of every command, including repeated destinations. A ring can leave and return to its permitted segment between two perfect frames. For a fixed goal and frequency, call `segmentTimes(position, velocity, goal, omega, seconds)` on the 2D or 3D state at each command. Evaluate `critical` on each axis at those candidate times. Project onto the **finite** segment, clamping the fraction to [0, 1]. If start and goal coincide use distance to that point. Check both sides of every switch and the end of the recording. Compare the largest excursion with the same path under reduced motion.

Try two quick reversals in [Wake](../scripts/wake.html). The [missed turn](https://github.com/dlcksghl159/realism-lab/blob/main/studies/wake/turns.md) fits inside one 60 Hz interval. For a perspective HUD or moving parent, check the visible path separately. A local maximum need not be a maximum on screen.
