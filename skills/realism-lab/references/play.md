# Make the scene playable

Use the project's input layer, physics, camera and save conventions. The checks below are prompts for an implementation or a playtest. Keep the ones that fit the genre. Give a player control as early as possible.

## Start with one decision

Write a sentence naming the player's goal, action, consequence and opportunity to try again. For example, stop a machine while liquid is still falling. A late stop changes a visible score. Press again to reset the same challenge. In a walking game, choose between a short exposed path and a longer covered route, then show the player what the choice cost.

1. Sketch the player's starting view and what they should notice first. Identify how they learn the next action. Leave space for occlusion, subtitles, safe areas and larger text.
2. Block out one repeatable route at the correct scale. Measure capsule width, acceleration distance, reach, stop distance, turn clearance, step height and sight lines in the running engine. Use those measurements for the layout. Test the route in both directions.
3. Write down legal state transitions. Include lost focus, two inputs on one frame, dismissal, pause during an action, failure and retry. Put changes to inventory or score behind the same transition that drives the feedback. A rerender must never give the reward twice.
4. Add one readable consequence at contact and a clear way to recover. Give the player time to see it. On retry restore the camera, actors, random sequence, timers, queued inputs and any persistent particle or history buffers that should be reset. Keep the player's settings. For a scrubber or takeover, [rewind one decision](replay.md).
5. Walk the route once without instructions. Then add a light cue, a meaningful prop or one short contextual hint at the first point of uncertainty. Test whether a new player finds it. Do a second route and check what transfers.

Keep a very small playable build working while replacing blocks with real assets. Check the [visual build](build.md) against the same route. A chair that fills the remaining aisle changes the game.

## Input and timing

For tested examples, see [changing bindings, buffering jumps and sweeping a player footprint](controls.md).

Trace one action from physical intent to feedback. Distinguish the event stamp, queue delivery, simulation tick, accepted or rejected command, first changed state, render submission and presentation. Sampled browser time starts after device and operating-system work. A software capture cannot establish the full input-to-photon delay.

- Map actions to devices. Separate held state, edge, repeat and release. Preserve the last active device for prompts without switching icons in response to stick drift. Keep a way to cancel, rebind or use a toggle where sustained pressure would otherwise be required. Try a disconnected controller and an inactive window.
- Test touch → keyboard with the last button still focused. Trace press, release, native activation and the command count separately. A keyboard shortcut can fire twice through a focused web button. Choose an owner. If gameplay handles the press, suppress the matching default action on release too. Preserve native activation for other controls, assistive clicks and two deliberate presses. A time-based lockout can swallow a valid retry. [Mixed-input case](https://github.com/dlcksghl159/realism-lab/blob/main/studies/play/input.md#one-press-two-activations)
- Normalize two-axis movement after applying a radial dead zone. Apply a response curve to the remaining magnitude, preserve direction and clamp length to one. Integrate a held stick as rate times elapsed seconds. Treat a mouse delta as an already integrated displacement. Do not multiply that displacement by the frame duration again.
- Timestamp commands on one monotonic timeline. Use one clock for the two edges of an interval and suspend it during a modal pause. Preserve ordered transitions between ticks. Do not let auto-repeat turn one action into two. Ignore stale or impossible commands at state boundaries.
- For a fixed-step simulation, queue commands to a defined tick, bound catch-up work and record overruns. Interpolate presentation without double-applying impulses. A late event needs an explicit accept, reject or replay policy. Re-evaluating a closed-form meter is cheap. A contact, a purchase or a shot at another player has stronger consistency requirements.
- For a jump, test the last grounded tick, the next airborne tick and an input just before landing. If the design calls for forgiveness, track both the last eligible support and a short-lived pending press. Consume a press once, expire it on timeout or cancellation, and avoid a second jump after launch. Tune the two intervals independently with clips of intended and unintended jumps.

**Portable example.** `scripts/input.mjs` accepts local milliseconds from a shared time origin. One consumer owns the event order. The caller decides how to resolve a late command.

```js
import { ActionClock } from './scripts/input.mjs'
const origin = performance.now()
const clock = new ActionClock(origin)
const commands = []
function action(event, delivered = performance.now()) {
  const edge = clock.edge(event.timeStamp, delivered)
  if (edge) commands.push(edge.time)
}
function pause(isPaused, now = performance.now()) {
  clock.pause(isPaused, now)
}
// Simulated delivery in milliseconds. In play, let the default clock run.
action({ timeStamp: origin + 4 }, origin + 9)
pause(true, origin + 12)
pause(false, origin + 32)
action({ timeStamp: origin + 30 }, origin + 34)
console.assert(commands.length === 1 && Math.abs(commands[0] - 4) < 1e-6)
```

A successful edge includes active time at the event, active time at delivery, queue lag and whether the stamp was usable. Replace `commands` with the local command queue. Invalid or future stamps fall back to delivery time. A stamp before an accepted edge or the most recent pause boundary returns `null`. Call `read(now)` to sample active time. This helper does not authenticate network messages.

**Replay.** Repeat with the same event times at 30, 60 and 120 Hz. Insert an isolated long task at the press, then at release. Log outcome differences and missed edges separately from visible delay. Repeat with a long background pause. Record one run with the UI hidden, one with the HUD on, then one in the packaged build.

## Movement and collision

Set distance, time and acceleration in project units. For a jump with constant gravity, chosen height `h` and time to apex `t`, the continuous starting speed is `2h/t` and downward acceleration is `2h/t²`. Check the actual apex after discrete integration, low ceilings, early release, a moving launch surface and the fall policy. A vehicle needs a traction and braking test instead.

Use swept collision for a fast body that can cross a wall in one tick. Separate intended velocity from the achieved displacement after contact. Project the remaining motion along a wall and handle a second plane at a corner. Check shallow grazing angles, stair edges and slide loops. Test stable floor classification on both sides of the slope threshold. Ground snapping must release during a jump. Include moving support velocity once. Trace a planted point in support space using [contact checks](contact.md).

| If this happens | Isolate it | Try this change |
| --- | --- | --- |
| The avatar bumps on a short riser | Sweep sideways, then up and forward with head clearance | Step only when there is space to stand and the landing slope is valid |
| A tap travels farther on a slow frame | Replay the same short action at different cadences | Separate press timestamps from continuous axis sampling |
| A foot slips during a stop | Compare animation travel with achieved velocity and remaining stopping distance | Try a distance-driven stop, then check stride correction and foot lock |
| A remote avatar snaps | Separate authoritative state, prediction error and the rendered pose | Inspect saved moves and reconciliation before changing visual smoothing |

### Trade time across a jump

[Jump between the roofs offline](../scripts/upbeat.html) or [go straight to tick 15](https://dlcksghl159.github.io/realism-lab/upbeat/#en/line/U/cubic/body/60/15/1/0/15/116). The ring clears the line. The game does not. Switch to **Pose only**. Then show the unlabelled takes and ask which gesture looks most natural. Keep the option to have no favorite.

Keep an unchanged take. For the same start, height and landing, try transferring a little time from the rise to the fall. Try the reverse too. In a [point-light jump comparison](https://github.com/dlcksghl159/realism-lab/tree/main/studies/upbeat/) a quicker rise beat its mirror on the mean, yet both trailed unchanged playback. Scrambling the dots changed the order. These were ratings of observed motion. Test control separately.

If the animation has `a` ticks up and `b` down, dividing them by playback multipliers `u` and `v` gives `r = a/u` and `s = b/v`. Rounding both phases independently can move contact. For a fixed total `T`, place the apex near `T × r / (r+s)`. Give each phase at least one tick. The actual rates will change. If the collision or main game clock already owns the apex, retime only the gestures allowed to shift.

Track a foot, the pelvis, the head and the collision body separately. A pose can tuck early while the center of mass continues to rise. Test a short release, low ceiling and moving ledge. Check the takeoff cue once, the foot on the correct support and the first accepted input after landing.

Use [the pose clock](../scripts/retime.mjs) for a clip with a known apex. A [one-second crossing](https://github.com/dlcksghl159/realism-lab/tree/main/studies/upbeat/line/) put the marker on the wrong side of a line on both legs, even with smooth timing and a perfect landing. Compare at the same instant, then sample a fraction of a tick late. Check the largest gap as well as how often the answer changes.

```js
const clock = jumpClock(60, 'U', 'cubic')
const u = tick / clock.ticks
const pose = clock.at(u) // sample the gesture here
const height = 584 * u * (1 - u) // keep the reference point on the game's arc
```

Use `N` for unchanged playback, `U` for a quicker rise and `D` for the reverse. For a reach, use `poseClock([[0,0], [0.3,0.4], [1,1]], 'rational')` with [playback, source] fractions. Inspect `minSpeed` and `maxSpeed`. The cubic keeps speed one at the marks but can reverse when the source interval is less than a third as long as its playback interval. The helper refuses a stall or reversal. A rational quadratic can keep time moving. Check the fastest part for a skipped pose.

## Camera

For near-plane casts, static coverage, recoil and recovery, use the [camera checks](camera.md).

Start from the information the player needs to act. Aiming depends on stable screen position. A traversal view needs a legible landing and the next obstacle. A close inspection needs a focus target and a limit on how near the lens can get. Preserve a sensible neutral view and a quick reset.

1. Plot the pivot, desired lens position, resolved lens position and all near-plane corners. Hold the actor fixed and turn through an inside corner. A clear center ray can miss a side wall.
2. For an unshifted perspective lens with vertical FOV `f`, near distance `n` and aspect `a`, half-height at the near plane is `n tan(f/2)`. Half-width is `a` times that. A sphere centered at the eye and covering the corners needs radius at least `sqrt(n² + halfWidth² + halfHeight²)`. This is conservative. For a shifted or asymmetric lens unproject the four corners. Compare the actual frustum sweep if a sphere pushes the camera in too far.
3. Sweep from pivot to desired eye, ignore the owner, consider the intended collision layers and resolve initial overlap. Pull in promptly. Ease back only along a verified clear segment. Check the final pose again after smoothing. Damping through the wall defeats the sweep.
4. For stationary targets use `1 − exp(−dt/τ)` as an exponential blend weight with time constant `τ`. Test a sudden reversal and a moving target separately. Reset history on a teleport. Give the user separate sensitivity, inversion, shake and reduced-motion controls where relevant.
5. Replay a narrow door, a pillar, stairs, a turn in place and a wide open space. Measure clipped corners, target visibility, screen-space error, return time and excess travel. A view can clear every wall and still hide the landing. Watch at normal speed.

## Interface

For moving markers, readable text over bright scenes and controller focus, use the [HUD checks](hud.md).

Make the most common action, its current state and the next goal visible together. Put persistent controls in a stable position. Reserve interruption for a decision that needs it.

- Capture the busiest frame, brightest sky and darkest interior, plus the actual result screen. Measure contrast on the final composite, including transparency and local effects. Check the smallest digits at normal viewing distance. Try a steady backing before a stronger glow. Use shape, text or motion as a second channel when color carries meaning.
- Test the largest text setting, a narrow aspect, ultrawide, localization expansion and safe-area insets. Keep numerals from moving the action target. A tiny icon on an oversized transparent hit area still needs a clear affordance. Test adjacent controls with a thumb.
- Run a full loop by keyboard, pointer, gamepad or touch as supported. Check focus on open, tab order, visible focus while a panel scrolls, Escape, return to the invoker, removal of hidden controls and suppression of gameplay input behind a modal. Provide an alternative to a precise drag.
- Separate an action becoming available from a button changing label under the pointer. Test a double press through retry, a held button through pause, a pointer lost outside the canvas and a prompt that appears while input is down. Announce discrete status changes without sending every frame to a screen reader.
- Respect reduced motion for nonessential camera and UI movement. Test without audio, without haptics and with one hand. Offer time or speed assists where they preserve the intended decision. A mechanical pass is only a first check.

## Feedback, sound and animation

Record a contact marker, state change, transient, sound start, animation pose, HUD change and recovery in one timeline. Confirm that an interrupted action cannot produce a phantom hit. Test silent and reduced-motion versions first. Add weight through acceleration, contact and follow-through. Only add optional shake after the hit location and direction are legible.

Use cleared effects or original synthesis. Tie a continuous motor to state and smooth changes in gain or pitch. Avoid discontinuities on pause, repeated triggers and tab changes. Keep important sounds distinguishable when several events fire. Check listener orientation, distance falloff, occlusion and a mono mix. Synchronize to the audio clock when scheduling a sequence. Leave the system volume alone.

## Other actors

Give one NPC [a perceivable cue and a decision](actors.md), [a path](path.md) and an interruptible action. Keep the source of knowledge in the trace. Test a lost target, closed door, blocked route, crowded corner and return to idle. Separate navigation reachability from local avoidance. A perfect route through a hidden threat can give an agent implausible knowledge. In a multiplayer project identify the owner of each decision before changing the local presentation.

## A first playtest

Give a new player the build and a goal without telling them how. Observe the first action, where they stop, accidental activations, failures they can explain, time to recover and what they try on a second attempt. Ask what they thought would happen before explaining the system. Do not collect identifiers, record a person or send telemetry without permission.

Compare a matched variant with the same route, input device, target timing and controls. Alternate order between participants if comparing preference. A scripted replay can establish deterministic behavior. Human comprehension, comfort and enjoyment require human evidence. Keep an accessible fallback if a winning variant costs too much.

## Sources for a deeper check

- [Forgiving controls](https://www.mattmakesgames.com/articles/celeste_and_forgiveness/index.html), [Platformer Toolkit implementation](https://gmtk.itch.io/platformer-toolkit/devlog/395523/behind-the-code), [fixed steps](https://gafferongames.com/post/fix_your_timestep/) and [DOM timestamps](https://developer.mozilla.org/en-US/docs/Web/API/Event/timeStamp).
- [Unity character controller](https://docs.unity3d.com/6000.0/Documentation/Manual/class-CharacterController.html), [Godot character movement](https://docs.godotengine.org/en/4.5/classes/class_characterbody3d.html), [Rapier ground snap](https://rapier.rs/docs/user_guides/javascript/character_controller/), [Godot spring arm](https://docs.godotengine.org/en/stable/tutorials/3d/spring_arm.html) and [Cinemachine deocclusion](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineDeoccluder.html).
- [Stride warping](https://dev.epicgames.com/documentation/unreal-engine/pose-warping-in-unreal-engine?lang=en-US), [distance matching](https://dev.epicgames.com/documentation/unreal-engine/distance-matching-in-unreal-engine?lang=en-US), [networked character movement](https://dev.epicgames.com/documentation/en-us/unreal-engine/understanding-networked-movement-in-the-character-movement-component-for-unreal-engine), [event-driven behavior](https://dev.epicgames.com/documentation/unreal-engine/behavior-tree-in-unreal-engine-overview?lang=en-US) and [Recast navigation](https://recastnav.com/group__crowd.html).
- Xbox guidelines on [contrast](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/102), [additional channels](https://learn.microsoft.com/en-in/gaming/accessibility/xbox-accessibility-guidelines/103), [input](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107) and [motion](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117). For the web see [drag alternatives](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and [visible focus](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
- [Audio context timing](https://webaudio.github.io/web-audio-api/), [web audio interaction](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices), [3D audio](https://docs.godotengine.org/en/4.4/classes/class_audiostreamplayer3d.html), [onboarding](https://celiahodent.com/gamers-brain-ux-onboarding/), [level metrics](https://book.leveldesignbook.com/process/blockout/metrics), [blockout](https://book.leveldesignbook.com/process/blockout) and [playtesting](https://book.leveldesignbook.com/process/blockout/playtesting).
