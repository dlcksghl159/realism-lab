# The hand fits the handle until the character moves

When the palm folds under a prop, put dots on the elbow, wrist, grip and tip. Scrub a reach, a retreat and the quickest change of direction. Watch from the gameplay camera first, then across the palm. Draw the forearm and the line from wrist to grip. A small gap at the grip can hide an enormous bend at the wrist.

## Choose who drives the transform

| Case | Keep fixed | Spend the error here first |
| --- | --- | --- |
| Axe on a scored arc | Contact time and shaft path | Turn the glove around a round handle, then adjust the elbow and shoulder |
| Rifle aimed down sights | Sight line, stock contact, trigger and working side of the receiver | Fit the root, clavicle and upper body first. Allow the support hand to slide only within the foregrip |
| Steering wheel | Steering angle, wheel radius and active grip | Release and acquire the other hand across a large turn. Signal which contact is active |
| Two characters lifting one crate | One shared rigid crate | Move the feet toward usable anchors. Stagger release and regrip before a reach becomes impossible |
| Hand-held lantern | Palm socket during a firm hold | Let the handle pivot and the body trail. Check the free swing against the thigh |

One transform must own each constraint. A late aim pass moving a weapon after both hands have been solved can break both contacts. A camera shake attached to the same hierarchy can change the collision path. Log the important transforms before and after each pass. Keep decorative chains out of gameplay unless they are intentional sensors.

### When an idle drifts away

[Try three takes offline](../scripts/footing.html). Choose a moving hip and two planted boots. Freezing the drawing can pass the foot check and lose the gesture. Now [run on a moving support](https://dlcksghl159.github.io/realism-lab/footing/#en/Run/C/6/picture/slide/left/reveal). At drawing 6, change from the picture camera to the body camera. The mouse shifts on screen. The sole stays 6.12 mm from its mark. At the end this error vanishes. Try the same comparison in the smallest view, then inspect between your own drawings.

Mark a point on the collision body and its counterpart on the picture. Pick a neutral point near the feet that should stay put while the chest sways. Include the intended offset, scale, tilt and parent motion. Measure the final output on the clock a player sees.

With [`mooring.mjs`](../scripts/mooring.mjs), record `anchorGap(picture, body, tilt)` for each sample. Both points use world `{x, y, z}` in one unit. This helper takes +Y up and a slope rising to +X at positive tilt in degrees. For other orientations, transform into the support frame first and use zero tilt.

Call `loopSummary(gaps, period)` with several complete loops at uniform intervals, including one final sample at the starting phase. `period` counts intervals per loop. Compare the returns and net change, the largest gap anywhere, the biggest single step and the biggest difference a period apart. Restart at another phase. Test the body against its own expected path too.

In [five idle loops](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/mooring/) resetting at each wrap hid every return error and made a jump. A shorter pulse vanished at drawing times. Try the actual interpolation and a camera that follows the mistake. For a sprite, shift the whole test slightly before rounding. Check the soles again after correcting the root.

## Aim from the final socket

Before limiting an extreme turn, hold the intended mark and sweep leg direction independently. Include a target straight below, one just behind and a crossing between keys. Keep the accepted action and hit rules fixed. Trace from the **displayed tip** along its final axis to the target surface. A ray parallel to the game’s aim can still land one shoulder width away.

Where the bearing is undefined, try easing the chest toward travel while the prop swivels from its evaluated socket. Check the angle it needs and where the tip ends up during interpolation. At the swivel limit a hit on the rim may still be allowed. Check the other side of the rear seam before keeping this approach. In [one rig](https://github.com/dlcksghl159/realism-lab/tree/main/studies/low-aim/) the spot stayed on the mark at both keys and moved 180 mm off center in between.

If the next action needs a change of side, **find the time window that connects the poses**. Draw the path through straight ahead. Repeat it at a greater range, then move the turn earlier. In a [rear crossing](https://github.com/dlcksghl159/realism-lab/tree/main/studies/behind/) a 35° swivel could light the mark at either end. The straight pose needed at least 40.23° until the mark came closer. All 88 exported keys still passed on the early take. Rotating the entire take by 15° sent an ordinary yaw blend 1.52 m off center between keys. Try a short arc, keep intentional spins and recheck the ray after all parent transforms.

## Fit a round grip

1. In a common space, solve two links toward the grip with the hand length added to the forearm. Use the previous plane or a shoulder-relative hint if the arm is straight. This gives a **guide elbow**.
2. Express the direction from grip to guide elbow in the socket frame. Project it onto the plane across the handle to find a preferred wrist direction. As the projected length vanishes, the direction becomes ambiguous. Carry the previous orientation, respect the allowed grip arc and rate, or give the pose to an artist.
3. Place the wrist one hand length from the grip using the chosen turn and pitch. Solve the two actual links toward this wrist, hinting with the guide elbow. Recheck link reach, bend and contact. Keep the fingers on the prop and blend the cuff toward a separate wrist joint.
4. If a constraint fails, adjust the nearest free variable and recheck every dependent contact. Keep an explicit fallback for an unreachable target, like releasing a hand or moving the torso. Never stretch an unseen limb indefinitely.
5. Try the same pose from **both** directions. Compare full hand orientation, elbow travel, penetration and the palm side in addition to the angle between forearm and wrist. Recheck after display interpolation and [export](keys.md).

A rectangular grip may allow only a few degrees. A specialist pose can be cheaper and more convincing than giving every actor the same flexible wrist. Measure the permitted range on the actual costume.

## Pass a handle between two characters

Put a stripe on the handle. Ask what the receiving hand must do next. A carry may leave the entire middle clear. A switch may reserve a short region for the thumb. Include the solo approach and departure in each hand’s hold time.

1. At each pose mark every handle position where the palm center can sit, respecting arm reach, joint limits, palm width and the switch. Work in prop space. For a grip that must stay fixed, intersect those sets over the hand’s entire hold. Keep disconnected intervals separate.
2. While both hands are on the prop, allow at least the two half widths plus the intended gap between centers. For a giver on the left, try the leftmost remaining giver position and rightmost receiver position first. If even those are too close, adjust a shoulder path, change the hold window or animate a deliberate slide.
3. On a cutout sprite, test positions on the actual socket grid **before** choosing the nearest. Rounding can take a legal center past a reach limit. In 3D, turn the handle into depth. A front view can hide the extra reach.
4. Import and sample between keys. Track both the stripe under each palm and the gap between glove edges. Repeat with the thickest equipment. Use the [surface check](clearance.md#check-the-actual-movement) when hand shape or other props matter.

In a [signal lamp handoff](https://github.com/dlcksghl159/realism-lab/tree/main/studies/retarget/), 769 poses each admitted two hands. The intervals for fixed grips left them 14.044 mm too close. The reserve, timesteps and glove shapes belong to that fixture. Use your own measurements.

## Anticipate a turn

[twist.mjs](../scripts/twist.mjs) plans **one** extra spin around socket-local +Z. It has no skeleton, future player inputs or anatomy model. Feed it this sample and a short look ahead in the current clip. It prefers the closest feasible roll to the current goal. It relaxes the turn limit if needed to fit all intervals. Apply only the first result and replan on the next step.

```js
import { closestRoll, planRoll } from './scripts/twist.mjs'

// Radians. The previous hand is aligned with the first socket.
// The second key is locked. Start turning before reaching it.
const carry = closestRoll([0, 0, 0, 1])
const pick = planRoll([
  { angle: 0, half: 1, carry },
  { angle: 2, half: 0, carry: 0 },
], 1)
console.assert(Math.abs(pick.angle - 1) < 1e-6)
console.assert(pick.limit === 1)
```

- `angle` is the preferred local spin, `half` the allowed deviation in either direction, from 0 to π. Limit this interval using the artist's grip and a trial bend. A cone around the guide arm is only an estimate. Recheck the actual arm after planning.
- Use unit quaternions in xyzw order. For the first `carry` pass `inverse(currentSocket) * previousHand` to `closestRoll`. For later samples use `inverse(nextSocket) * currentSocket` with unmodified sockets. Include the previous roll exactly once. Compare orientations in one frame of reference. Rebase the hand after a teleport.
- For an exact flip of the shaft the closest spin is ambiguous. The second argument to `closestRoll` supplies a fallback angle. Test sign changes of the quaternion and wrapping near ±π.
- `twist` is the added turn from the carried orientation, `angle` the local result. Set the per-step limit from the intended rate and simulation interval. The moving shaft can turn the whole hand faster. Record when the returned `limit` increases and inspect the offending transition. A symmetric interval cannot describe two separate comfortable holds. Split those into separate poses.

### The actor arrives before the pose

Request the same turn on the spot, on an accepted teleport and on a refused one. At the first draw between updates and again a few frames later, separate the actor heading, root offset, evaluated chest axis, displayed chest axis and the last writer of the aim target. A correct first frame can hide an old command that steers the next turn.

On an accepted jump, settle the desired aim, place the actor, evaluate the landing pose, then reseed interpolation for the moved hierarchy. Keep unrelated animation state. Retest the remaining turn and the refused jump. In [one Godot 4.8 rig](https://github.com/dlcksghl159/realism-lab/tree/main/studies/landfall/), resetting the parent **before** evaluating the child left the interpolated chest at +72° one quarter of a tick later. Both current transforms read +60°. Evaluating first kept that sample at +60°. Check the order in your engine with [a delayed turn](https://dlcksghl159.github.io/realism-lab/landfall/#source) as a separate control.

## When the elbow flips

Line up the shoulder, wrist and elbow guide in a debug view. A conventional solve projects the guide into a plane perpendicular to the shoulder–wrist direction. As the guide approaches that line, its projection can change sides in a tiny interval. The wrist can still look correct.

Give the animator an angle around the arm. Choose a rest direction in torso space that the reach **rarely points away from**. Here the arm usually hangs down. Rotate a perpendicular rest pole around that axis by the authored angle. Then take the shortest rotation from rest to reach, carrying the pole with it.

```js
import { bendGuide } from './scripts/twist.mjs'

const down = [0, -1, 0]
const behind = [0, 0, -1]
const wristFromShoulder = [0.29, -0.21, 0.11]
const pole = bendGuide(down, behind, wristFromShoulder, Math.PI / 6)
console.assert(pole && Math.abs(pole.reduce((d, x, i) => d + x*wristFromShoulder[i], 0)) < 1e-8)
```

Use directions in one right-handed frame. Supply the returned **direction** to the two-link solver. For a pole target, rotate the direction to the rig's space, multiply by a positive length, then add the shoulder point. Unwrap the angle before interpolating. For a left-handed editor, convert into one consistent basis and check the direction of positive spin on a known pose.

- Inspect the distance to the shoulder and both reach limits first. The elbow loses leverage at full extension. A collapsed target or nearly collinear rest guide returns `null`.
- The shortest rotation is ambiguous on the opposite side of the reference. The helper returns `null` when `1 + dot(rest, reach)` for normalized directions is at or below the margin (default 0.05). Check actual angles between samples. If an overhead reach fails, reauthor the path or transition through an overlapping reference with a matched bend. A stateless fallback to a different axis can create a new flip.
- Stress interruptions as well as clean clips. Compare the visible palm, the clearance of the elbow from the torso and how far the plate turns in a frame. Recheck scoring shapes parented to that plate. Keep the same input sweep and include the outcomes that stayed the same. See [the shoulder test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/elbow.md).

## A painted mark through a smile

Draw the spot on several key poses and hold some drawings back. Track a small triangle of stable skin points around it. Use barycentric weights for a first estimate in drawing space. Check a separate point on the patch and the mark itself. Watch the distance to the original address **and** the extra movement over one frame. Repeat after the final pixel rounding.

A local crease can change the surface between every chosen point. In [A Fleck of Gold](https://dlcksghl159.github.io/realism-lab/portraits/) choose Smile and three pins, then add the dimple. The checked point stays put while the gold moves. Try closer landmarks. If the local deformation is invisible to all of them, track the patch directly or author the exception. In a mesh use an address on the deforming surface and check how projection changes it.

Match the eye corners, then compare the upper and lower lid curves over the visible iris. Keep gaze, catchlight and expression separately switchable. Equal width can hide different openings. [Measured area](https://github.com/dlcksghl159/realism-lab/tree/main/studies/portraits/) can reveal the difference. Ask observers where the character is looking before attributing a perceived change in gaze to one curve.

## Finish the silhouette

Freeze the scoring body. Hide the gauntlet, show the sleeve and add the plates back one by one. Compare intersections by region and by pixels visible outside the armour. An internal seam can intersect every frame. An exposed hole for one frame can matter more. Check both sides, a low camera, self-shadow and reflections.

Give straps, hair and tassels an anchor that follows the final pose. Run secondary motion on a stable time step. On hitstop choose which parts coast, settle or freeze. Rebase stored positions on a cut, teleport, reparent or resume. Reconstruct or restore their state during [review](replay.md). Turn the secondary pass off and confirm the warning and contact still read. See [contact](contact.md) for moving supports and [impact](impact.md) for the path used to score a swing.

## Pin a strand to a moving hand

For a loose strap, use [strand.mjs](../scripts/strand.mjs) to separate the effect of small time steps from repeated solves at a single time. Match the pin to the final pose in one coordinate system. The free points take one positive mass each. Positions are in metres. Acceleration below uses Y up.

```js
const cord = strand([[0, 0], [0, -0.12], [0, -0.24]], [0.02, 0.02], 0.0001)
cord.step(1 / 60, f => [0.025 * f, 0], [0, -9.81],
          { substeps: 3, passes: 2, drag: 1 })
const tip = cord.pos.at(-1).slice()
```

Here `f` goes from zero to one within **this** interval. On the next tick start at the previous end. Supply the actual pin path if it turns within the frame. For a teleport translate the stored pose with `relocate`. Test time, worst link extension, tip phase and clipping through the body separately. The solver handles distance constraints, leaving bending, collision and twist to the caller. [Compare equal solve counts and measured CPU time](https://github.com/dlcksghl159/realism-lab/tree/main/studies/strand/).

## Give the pin its own clock

When a scarf twitches as the camera slows down, log **where the socket was sampled** for each simulated step. An anchor that holds for several steps and jumps on the last can whip a strand even if its two rendered endpoints are correct.

1. Hold the same parent path, wind and solver settings. Change only the camera sample rate. Compare the tip at shared times, the seam after a loop and the nearest edge of the actual mesh to the frame.
2. Evaluate the parent at the attachment times if its path is known. Otherwise compare a buffered interpolation with holding the last pose. Charge the buffer delay. Handle cuts, teleports and parent changes explicitly.
3. Revisit the same shot after editing a setting that should now be inactive. Compare world positions **and** the projected image. Try a narrow layout with the controls visible.

In [Wake](../scripts/wake.html), set cloth to 90 Hz, switch to camera at 12 Hz and return via cloth at 15 Hz. Both trips should now give the same shot. [The first repair](https://github.com/dlcksghl159/realism-lab/blob/main/studies/wake/history.md) fixed the crop while a camera setting could still move the tip by 139 mm. When judging a cloth solver itself, repeat with a [second reference](https://github.com/dlcksghl159/realism-lab/tree/main/studies/wake/limit/). Two references can favor the same solver and disagree on whether it meets the art budget.

## What did the character decide?

Stage a small mistake and a recovery. Keep the outcome, contact and timing. Change what the actor attends to afterward. An apprentice might test the repaired stitch or glance at a doorway and cover the work. Include a version where the task continues without pause. Ask what happened and what comes next before suggesting any emotion. A glance might promise an arrival the game never delivers.

Try the gesture at sprite size with another viewer who has not seen the close shot. If two versions have identical silhouettes, look for the cue inside them. If all the words you hear are about waiting, check input separately. [How we picked that comparison](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/critique/).

**Pair the strongest greeting with a quiet wait.** Try both from the front and at 45° with the real background, costume and interface visible. Give fresh viewers one angle first. Ask what the character feels and what might happen before you ask how strong it looks. If a gesture is supposed to stay ambiguous, write down the readings that would be welcome. If a quiet wait now looks like a call for help, inspect where the hands separate from the torso during the approach. [The strongest view cost neutral readings](https://github.com/dlcksghl159/realism-lab/tree/main/studies/view-choice/) in one archive of moving dots. The best rule from that archive lost to a different fixed view for each of two performers in a second archive. Recheck on the character the player will meet.

**Split the gesture before asking for a bigger one.** Make a square of four takes. Keep or turn the head. Tap or cover the work. Keep the repair and its timing. Try one angle at the bench and one from above. In [a felt tailor’s workroom](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/seam/), the version with *both* hands covering the seam still showed more thread from above. The nod in the other take hid it. Changing just the hands never reversed the count. Ask which surface is in the way before asking for a different performance.

[Watch a single take](https://dlcksghl159.github.io/realism-lab/quiet/) before comparing gestures. Switch to the small view, then hold the [same drawing in all five performances](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/quiet/). Give a fresh viewer the small version first. A close-up might already have taught you which hand to watch.

If your video test spots a change after two performances meet again, compare the pose, source frame and **decoded** picture separately. In [this cut](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/quiet/delivery.md) the encoder produced more changed pixels between two identical inputs than between two different hand poses. A shared cut at the moment the head returns keeps the comparison clean.

## Time the hand and draw the stroke

A pen can touch the right spot on a flat board and arrive early as soon as the camera turns. Decide which clock owns the contact. A finger touching a rune needs a shared time in object space. A flat progress scan can instead require constant screen speed.

For a regular planar path `p(q)`, one timing experiment uses travel speed proportional to `|curvature|^(−1/3)`. Accumulate `|det(p′,p″)|^(1/3) dq`, normalize the cumulative time, then invert to find the parameter for a playback time. This amounts to stepping an ellipse uniformly in angle. For constant travel use accumulated distance. For nearly straight spans, stops and corners specify the time or impose speed limits. Compare the result in motion. The exponent is a candidate for a gesture, with no guarantee about how a viewer will rate it.

- Lock the cue to the animation clock. Compare the hand and mark in the panel’s coordinates before and after projection. [Two identical ovals](https://dlcksghl159.github.io/realism-lab/pen/) put the projected pen **60.52 ms early** when the timing is recomputed after a 60° turn in perspective. Turning the board the other way makes it late.
- Draw extra vertices **between** known pen positions where the curve cuts a corner. Check the screen-space gap including a dropped update. Keep the original clock for gameplay and sound. [Open the offline replay](../scripts/pen.html) and select **See the ink** to inspect one missing sample.
- Shift the sample phase and inspect an extra point before fitting a motion law. [Four equal-time keys](https://github.com/dlcksghl159/realism-lab/tree/main/studies/pen-turns/) gave a perfect one-third fit to constant travel around the oval. Sixty samples exposed the mistake.
