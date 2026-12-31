# Keep a command intact

Use this page for changing controls, dropped presses, sticking sticks, inconsistent jumps and collision snags. For global latency, feedback timing and playtesting use the [playable loop](play.md). The examples run as JavaScript modules from this skill directory. Integrate the technique through the project's own engine.

## Find the owner

Follow one action from a button to its visible result in a controlled playtest. Note device, context, action, event order, accepted tick and rejection reason. Check the release too. Give the settings screen priority over gameplay. A menu confirmation that also spends an item usually means two contexts were live.

- Separate saved bindings from held state. Clear held state and pending gameplay commands on pause, focus loss, reassignment or controller removal. Decide whether a stick must return to neutral before re-engaging. Suppress stick noise when choosing prompt icons.
- Measure rest noise, full travel and diagonals. After a radial dead zone, remap the surviving magnitude to 0–1 and preserve direction. Give movement and aim separate curves. A stick is a rate. A drag delta is already displacement. Compare a slow sweep across frame rates. [Trace a first-person turn through zoom](look.md).
- Give each touch contact its own owner and ID. Handle [capture](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture), release, [cancellation](https://developer.mozilla.org/en-US/docs/Web/API/Element/pointercancel_event) and fingers leaving the canvas. Keep movement independent of jump and look. Check reach, occlusion by a thumb, left-handed play and a controller connecting mid-gesture.
- Let players invert each axis. Offer alternatives to holding, repeating or pressing simultaneously. Verify pause, navigation, confirm, cancel and retry on each device alone. Include disabled players when assessing usability. [Xbox input guidance](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107)

### Aim beyond the first object

Place a second selectable object on the way to a distant one. Try a short sweep as well as a long one, then switch back on purpose. Keep apparent sizes fixed. With assistance off and on, log when it grabs, what it affects and when it lets go. Check the name or cue against the reticle and the action that actually fires. Repeat while looking around or moving past cover. Offer an off switch. [A stick replay](https://github.com/dlcksghl159/realism-lab/tree/main/studies/aim-path/) shows why a short step alone makes a poor signal of intent.

### When two buttons mean Right

Can the player keep scrolling by moving from keyboard to gamepad? Hold Right on the key. Press Right on the pad just before the first repeat. Keep the pad down for at least two more repeats. Release the key on the pad press, then one tick later, then after the first repeat. Swap roles. Leave a one-tick gap as a separate check.

If the game promises a continuous hold, keep physical sources separate and sample their union per simulation tick. Drive repetition from the action's age. Record **every requested step and every visible step**. A restart can land on the same final color. A release that clears a shared flag can lose the next repeat. Check deliberate device takeover, toggles and end stops against their own rules. [Two hands and six clocks](https://github.com/dlcksghl159/realism-lab/blob/main/studies/one-more/clocks.md).

### Interrupt an action

In a disposable profile, hold forward, open the menu and release outside the window. Repeat with a stick deflected and with a second finger on a button. Record the tick, physical sources, command queue, menu focus and sound before leaving, on return and after resume.

| Transition | Required observation |
| --- | --- |
| Lose focus while moving | Clear all transient owners and edges. In a local game, verify the clock and world stop together. In an online game, neutralize local commands while the simulation continues. |
| Release elsewhere and return | One pause layer at most. No item spent, jump, stuck movement or new best time. Require an explicit resume where appropriate. |
| Disconnect the active controller | A second device can reach Resume. Clear capture and old axes. A held button on reconnection needs a deliberate new edge. |
| Cancel a rebind and reload | The previous mapping still works. Corrupt one device table and check that unrelated controls and records survive. |

Check [window blur](https://developer.mozilla.org/en-US/docs/Web/API/Window/blur_event), [page visibility](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event), canvas focus and the engine separately. In Godot inspect both [window and application notifications](https://docs.godotengine.org/en/stable/classes/class_node.html#class-node-constant-notification-wm-window-focus-out). Make repeated notifications safe. A browser test dispatching an event checks the handler. Also physically switch tabs or applications and unplug a real controller on target hardware.

### Two controllers, two seats

Give each player a different door. Reconnect two similar pads in reverse order. Then exchange them and press one at a time. Log the seat that received each press. Both doors can finish open even after a complete swap. A device can persist while its user changes. Respect intentional shared or paired controls. Give an uncertain assignment a visible way to reclaim it.

Clear stale state on transfer. Distinguish missing samples from a reported center or release and recheck assignment when the command actually runs. [Replay the handoffs](https://github.com/dlcksghl159/realism-lab/tree/main/studies/owners/).

## Change bindings safely

Separate players, contexts and devices. Keep a reliable cancel path and a reset control. Show the conflicting action before changing either binding. Refresh the tutorial, HUD, control list and tooltips from the same mapping. A keyboard binding can follow position or typed symbol. On the web [code](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code) tracks physical position. A displayed letter can be wrong on another layout. Check the [gamepad mapping](https://developer.mozilla.org/en-US/docs/Web/API/Gamepad/mapping) before using standard labels.

```js
import { Bindings } from './scripts/bindings.mjs'
const defaults = { interact: 'KeyE', jump: 'Space' }
const keys = new Bindings(defaults, ['KeyE', 'Space', 'KeyZ'])
const offer = keys.assign('jump', 'KeyE')
console.assert(!offer.ok && offer.owner === 'interact')
// Only in the player's confirmation handler, while gameplay is paused.
const edit = keys.assign('jump', 'KeyE', offer.owner)
console.assert(edit.changed && keys.action('Space') === 'interact')
const profile = keys.snapshot()
keys.reset()
console.assert(keys.restore(profile) && keys.code('jump') === 'KeyE')
```

This table has one control per action and requires unique strings. An invalid saved record leaves the current table intact. For chords, shared bindings or accessibility switches, model those relationships explicitly. Migrate old profiles by stable action IDs and keep a rollback path.

| Project | Integration point |
| --- | --- |
| Godot | Inspect [InputMap events](https://docs.godotengine.org/en/stable/classes/class_inputmap.html). Let the GUI handle menus first. Check [unhandled input](https://docs.godotengine.org/en/stable/tutorials/inputs/inputevent.html) and guard physics polling separately. |
| Unity Input System | Choose the binding within its control scheme. Save and restore [binding overrides](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/manual/ActionBindings.html). Test each composite part and the [UI input module](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.11/manual/UISupport.html). |
| Unreal | Check active [mapping contexts and modifiers](https://dev.epicgames.com/documentation/en-us/unreal-engine/enhanced-input-in-unreal-engine). Where available, inspect [MapPlayerKey and its failure reasons](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/EnhancedInput/UEnhancedInputUserSettings) per local player. Check what [CommonUI](https://dev.epicgames.com/documentation/en-us/unreal-engine/input-fundamentals-for-commonui-in-unreal-engine) restores when the menu closes. |

### A second press disappears

Hold keypad 7. Press the separate Home key and release it. Finish the original hold, then tap 7 again. Repeat with keypad 0 and Insert. For a physical binding, compare position codes on **both edges** with the names, repeat flags and time the action is held. A changed name can strand the first press. Accepting either name on release can let the other key end it.

Check an effect with duration. In [a synthetic jump](https://github.com/dlcksghl159/realism-lab/tree/main/studies/key-up/#what-happens-on-screen), both rules accept one jump and end idle. A tap of Home cuts **52.5 cm** off one arc. Logging just the starts or the final state hides it. For an ambiguous release, write down what the next tick actually knows. A later event can explain a wrong decision too late to prevent it. Check blur and return with a key already down and with a fresh press. Keep text editing and symbol-based bindings on their intended paths.

### A visible remap with no effect

Rebind Launch from K to C on the pier. Enter the boat. Steer and keep that direction pressed while trying **C first, then K**. Check the shot count and binding source after each key. Leave the boat and test steering again. Even with a broken remap the correct total can appear. In [Beacon Run](https://dlcksghl159.github.io/realism-lab/arcade-keys/), both routes finish with the same flare. [The history](https://github.com/dlcksghl159/realism-lab/tree/main/studies/arcade-keys/) shows which key fired it.

Give Launch the same letter as a menu direction. Enter while still holding it. Compare a repeat with a release and a fresh down. For a sampled pad, include a neutral sample. An observed held state alone cannot prove there was a new press between screens. If neither key arrives while steering, inspect the device and event path before changing the lookup.

### Whose left is it?

Point down on a map. Ask for one left step relative to the character, then one relative to the screen. Both can be perpendicular and send the character in opposite directions. Test the sign of the step in the intended frame as well as its length. A finite sideways step can increase range to a target. Holding the range exactly calls for a different path.

On a bank, start with the oriented ground normal `n` and look vector `f`. With right-handed axes, +Y up and forward −Z, `normalize(n × f)` gives left. Check the length before normalizing. Define what happens when the aim points into the roof. Hold the last valid tangent projected onto the new ground, or stop if that matches the brief. In [Orchard shift](https://dlcksghl159.github.io/realism-lab/pivots/), try Down and A. The [roof test](https://github.com/dlcksghl159/realism-lab/tree/main/studies/pivots/) shows a one-metre move leaving a bank by half a metre when it uses world up.

## When no event arrives

Hold two directions. Trigger the label action once. An empty event log is consistent with several stories. Write a practice sequence **outside** the log. Show one requested chord at a time, with an independent way to skip it. Record attempted, skipped and unknown trials separately. Compare a press alone, the two held keys, all three together, and releases in another order. Check focus and device identity first.

If a candidate **replaces** a key, repeat the working and failing directions. If it adds a **second binding**, check what the two bindings cover together and what else the new key can trigger. Include a route without a simultaneous hold when appropriate. Test on the actual keyboard and layout. The [two switch grids](https://github.com/dlcksghl159/realism-lab/tree/main/studies/unseen/) are counterexamples, with no ranking of physical products. [Practice card](https://github.com/dlcksghl159/realism-lab/blob/main/studies/unseen/practice.md).

## When a button changes jobs

Hold a control through the transition from **act** to **next**. Test pointer, keyboard with and without focus on the button, a canceled pointer, and activation without a pointer. Give the current action an identity. Carry it from press through release and invalidate a pending activation if the owner or the action changed. Ignore repeat for a one-shot command. A user who returns from pause should know whether their next press resumes or commits.

Write down the edge used by each route. Map the timestamp to the game clock at the last resume or speed change, before rounding for display. Keep the old segments for delayed events if that matters. Compare a press just before, on and after the threshold under different paint schedules. [Glasshouse timing tests](https://github.com/dlcksghl159/realism-lab/blob/main/studies/threshold/clock.md) separate the input edge, frame and completion deadline.

## What authorized the second jump?

Move the second press across a real landing **and** a glancing contact during descent. Record the support, the time it qualified, the input time and the vertical speed on either side of the launch. A press can be early and valid for the approaching landing. A brush can also spend it first. Repeat after leaving a legitimate ledge. Keep any intended wall jump separate.

In [one fixture](https://github.com/dlcksghl159/realism-lab/tree/main/studies/slope-tap/), three controllers pass 51 flat checks. One mistaken tick of support then grants **15 possible launch timings**. Turning off both timers still grants a jump on the tick itself. Trace each surface normal against the design’s slope limit and check approach speed relative to the surface. Averaging a steep V can give an upright normal, while a steep neighbor can hide a usable ledge. See [moving platforms](platforms.md#depart-fall-land).

## Carry a short press to a fixed tick

Queue each press edge. Maintain held state separately. Use active milliseconds on one monotonic timeline for events and advances. An edge between ticks goes to the next boundary. Its step runs when enough time has elapsed to finish that tick. Repeating a sampled state across multiple catch-up ticks can invent or lose actions.

```js
import { TickQueue, JumpWindow } from './scripts/ticks.mjs'
const q = new TickQueue(120, 4)
const jump = new JumpWindow(3, 2)
q.queue(9, 'down')
q.queue(11, 'up')
const fired = []
function tick(dt, edges, i) {
  const landed = i >= 4
  if (jump.step(i, landed, edges.includes('down'))) fired.push(i)
}
let result = q.advance(50, tick)
console.assert(result.backlog === 2)
result = q.advance(50, tick)
console.assert(fired.join() === '4' && result.backlog === 0)
```

The first window keeps a press before landing. The second grants time after leaving support. Both include the boundary tick. Send one edge per deliberate attempt. Call `step` once per simulation tick. Clear grounded state on takeoff and reset on teleport. Tune with early and late attempts, holds, low ceilings and a moving platform. Handle a rejected impulse explicitly. A single pending press is unsuitable for a combo queue.

The queue counts late deliveries and clamps them to the next uncommitted tick. It cannot recover a press the device never reported. A batch limit exposes remaining work. Define a recovery policy for sustained overload. Interpolate only when caught up. Keep rollback and server reconciliation in the project's network model.

### Test a winning route too

Give a short successful crossing one held movement, a reversal and a press just inside reach. Keep the simulation rate fixed. Replay the same input times under steady, uneven and stalled display intervals. Vary arrival lag separately. Compare commands per tick, contact, alerts, completion time and maximum position difference even if every run succeeds. For each batch consume each press once, use the final held state at the boundary and keep releases. A sampled controller cannot tell you the time of a transition it never observed.

Check which tick the gameplay clock names. If it names the **next** step, interrupt a pending action at the last resolved step. Skip that call before tick zero. Pause twice without advancing and then resume. Confirm that the very next step can still resolve and the old action cannot fire. On touch, log both pointer and synthetic click events. One tap that toggles a setting twice looks like a dropped press.

### Finish a tile on one tap

Release in the first pose. Record the accepted destination, each distinct pose submitted and the tile at rest. Drive the committed step from elapsed time once. A held key can request the next tile separately. A single late frame can skip poses while the destination stays exact.

Try [Study a step](https://dlcksghl159.github.io/realism-lab/postman/) at 483 ms. Holding the bird back alone lets its refund appear early. Delaying the whole turn preserves the sequence and costs 200 ms here. Check the next legal tap under [both schedules](https://github.com/dlcksghl159/realism-lab/tree/main/studies/postman/). If play has an external deadline, preserve it and try a lasting arrival cue.

## When a press is still pending

Trace one attempt by ID. A press near a door might arrive before the post-move reach test succeeds. If it is allowed to wait, a “too far” prompt on that same tick can contradict a later success. Show neutral feedback while it waits. On expiry, explain the actual reason. Compare both the accepted actions and the time to a definite rejection.

```js
import { Interaction } from './scripts/intent.mjs'
const use = new Interaction(2)
const target = 'door-9'
use.step(70, { target, pressed: true })
use.step(71, { target })
const events = use.step(72, { target, ready: true })
console.assert(events[0].result === 'accepted' && events[0].start === 70)
use.interrupt(72)
```

- Create one instance per player and action slot. Supply a stable, unique target ID including its generation. Resolve exactly once per active tick after movement, range, visibility and permissions. Treat a target change as cancellation. Give immediate actions a zero window. Do not queue purchases or destructive interactions by default.
- The last allowed age is inclusive. Age 2 checks ticks 70–72 and rejects on 73. A new press replaces a waiting one. A rejected old press and a fresh acceptance can share a tick. Keep separate IDs and give the current result priority on screen. Drive each local effect once from acceptance. Networked authority and rollback need their own confirmation rules.
- Interrupt pending commands in their owners as well as clearing device state. Resume at a new tick. Repeat just before landing, on a lost controller and after a warp. Verify that a fresh press still works. Timeouts can prevent false success messages while making genuine misses feel late. Test both.

### Steering stops while an action is unavailable

Hold the direction. Repeat with the unavailable action held too. Before releasing it, reverse, ease off or return to neutral. Compare the **signed displacement at each tick**, the first drawn refusal, the speed at release and any launch afterward. In [Lantern Regatta](https://dlcksghl159.github.io/realism-lab/rowing/) the boat that ignored four reverse steps gained 64 units and won. It traveled the right distance in the wrong direction.

Check the creator’s rule for readiness. Requiring a new press and firing if still held can both preserve steering. Put a release and a new press between updates. A single held flag can lose both events. [Skip eight draws](https://github.com/dlcksghl159/realism-lab/tree/main/studies/rowing/) and check what the cue now means. A delayed refusal can arrive after release or after the player's next success.

## Stop at the surface

Test a thin post at top speed and a glancing corner. With an XZ disk on a flat surface, a sweep along the displacement catches thin barriers. Expanding a box by the radius on both axes creates square corners that steal space around a post.

```js
import { sweepDisk, slideDisk } from './scripts/motor.mjs'
const wall = { min: [0,-1,-3], max: [0.1,1,3] }
const hit = sweepDisk(-1, 0, 3, 0, 0.25, wall)
console.assert(hit.time === 0.25 && hit.x === -1)
const end = slideDisk(-1, 0, 2, 0.7, 0.25, [wall])
console.assert(!end.blocked && !end.exhausted && end.x <= -0.25 && Math.abs(end.z-0.7) < 1e-7)
```

Inputs are X, Z, displacement X and Z, radius, then bounds. Filter the vertical interval first. A miss returns `null`. On a hit, `time` is a fraction and `x,z` are the normal. The slide result contains the final position. Inspect `hits`, recover from a blocked start and handle an exhausted iteration budget. For stairs, ceilings, rotating obstacles and slopes, use the engine's 3D controller with [support-relative movement tests](play.md#movement-and-collision).

When the disk hits opposing walls, inspect the **next** step. One wall can put velocity back into the other. [Clip against the active planes together](stride.md#when-two-walls-disagree) and test escape from a wedge as well as a free slide around a corner.
