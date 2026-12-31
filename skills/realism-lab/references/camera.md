# Make a third-person camera fit

Start with a doorway, a low overhang and a manual turn next to a wall. Carry the largest item, change aspect ratio, zoom while backing up, then repeat at a different frame rate. Save the target, desired and actual camera transforms, near distance, field of view, obstruction ID and recovery state. Check manual aim separately from automatic steering.

## Diagnose a bad view

| Symptom | Isolate it |
| --- | --- |
| A corner of the screen cuts inside the wall | Draw the eye, the four near corners and the path they sweep. Test near-plane coverage at the final pose. |
| The math says clear but a light fitting fills the view | Trace the actual rendered solids. Check for missing proxies, child transforms, a moving door, cutouts, camera layers or an unaccounted shoulder offset. |
| The camera jumps inward or pumps | Graph radius separately from yaw and target position. Mark contact changes and one-frame clearances. Compare peak inward speed, acceleration, time near the player and recovery time. |
| The player is clear but the goal is hidden | Sample visibility to the head, hips, carried item, reticle and next interaction separately. Try a shoulder change, composition shift or an optional [guide](hud.md). Preserve aim. |
| A fast turn still cuts through the corner | Check intermediate orientations. More fixed-orientation casts help only at the sampled poses. Consider a continuous engine sweep over a conservative envelope. |

## Fit the projection

First use the active engine's camera rig. Verify layers, exclusion of the player, near plane and update order. In [Godot](https://docs.godotengine.org/en/stable/tutorials/3d/spring_arm.html) the direct camera child and shape settings affect what the arm casts. Check [Cinemachine Third Person Follow](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineThirdPersonFollow.html) for radius and damping, and [Deoccluder](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineDeoccluder.html) for line of sight. In [Unreal Spring Arm](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/GameFramework/USpringArmComponent?application_version=5.5) inspect probe channel, size, lag and offsets. Verify the project's installed versions.

For a centered perspective camera the near half-height is `near × tan(verticalFov / 2)`. Multiply by viewport aspect for half-width. Use the actual projection for lens shift, asymmetric stereo, oblique clipping or an orthographic camera. A point cast can miss a surface beside the optical axis. A sphere that encloses the corners may force a narrow camera in too soon.

```js
import { castBoom, followBoom, gate } from './scripts/boom.mjs'
const spec = { anchor:[0,0,0], back:[0,0,1], vFov:Math.PI/2, aspect:1, near:0.2, length:4 }
const post = { min:[0.15,-1,2], max:[0.2,1,2.25] }
const cast = castBoom(spec, [post], {skin:0.03})
console.assert(!cast.blocked && Math.abs(cast.distance-2.12) < 1e-8)
const spring = followBoom({distance:4, velocity:0}, cast, 1/60)
const eye = spec.anchor.map((x,i) => x + spring.distance * gate(spec).back[i])
console.assert(eye[2] === cast.distance)
```

The module holds orientation fixed. It translates the pyramid between the eye and the near rectangle against static, world-axis-aligned boxes. `back` points from anchor to eye. Pass radians and consistent world units. For the example the center ray misses the post. The moving pyramid first touches at 2.15 units and the skin retracts it by 0.03. See [separating axes for moving convex shapes](https://www.geometrictools.com/Documentation/MethodOfSeparatingAxes.pdf).

When `blocked` is true, even the shortest pose failed. Choose another anchor and recast. If the depth budget permits, `resolveBoom(spec, boxes, minimumNear, options)` can try a shorter near plane. Use its returned near value in the renderer that same frame. Set a precision floor, check for depth fighting and handle another failure. A previously valid pose can be inside a moving obstacle now. Supply an explicit close or alternate view when no candidate works.

## Change the view while inspecting a detail

Hold the cursor off center on the head of a screw. Move to the other shoulder, change the lens and turn the part. Keep the part's identity, the point in its local coordinates and the desired viewport position. Read the nearest hit separately. Require fresh visibility and reach for actions through the cursor. Release the selection if the feature disappears.

Record the miss in pixels, which surface won each hit and the duration of any blocked interval. In [the dial test](https://github.com/dlcksghl159/realism-lab/tree/main/studies/view-swap/) a perfect projection still lost sight of the stud for 228 ms. Using hover for the next aim left the cursor on the bar, 47 px off. Narrow the cover and shift the sample phase. Just five of twelve schedules saw a 7 ms crossing. Remove the cover and offset the query by half a pixel to catch feedback drift.

## When a centered subject is hidden

A mark can pass the crop rule behind a canopy. Replay the same pose, lens and exposure with and without the obstruction. Keep the mark fixed, even if the game would choose a different subject on a second attempt.

1. Test the projected anchor. Cast from the actual eye to the anchor against the intended layers. Record the first surface. Check the rendered mesh too when collisions omit cloth, leaves, grates or thin rails.
2. Render the subject alone in the current frame. Draw the other actors, then add the scenery. Compare the sample counts owned by the subject after each step. Match skinning, cutouts, depth rules and the displayed frame. State how you treat partial transparency. An opaque mask can misrepresent a veil.
3. If a wing or hand was already cut off, extend the frame at the same pixel pitch. Keep the original rectangle marked. Report coverage of the **in-frame part** and of the **whole silhouette**. An empty crop has no in-frame fraction. Check a critical feature such as a face separately.
4. Compare the chosen subject with each companion, then with the group as a whole. Keep a nearby shot that already works. If moving one post fixes both camera edits, check that option with the level designer before retuning assistance.

Try [Kites at Dusk](../scripts/sky.html) offline. In the first flight switch from **Share focus** to **Lock on**. The marked center enters the box, but all three companions leave the frame on 10 of 22 steps. Then choose **What does the roof hide?** Shorten the roof without changing focus. The flower reappears at the same coordinates. Try manual aim by dragging or tapping the arrow keys while the picture has focus. Save photo exports the exposure without guides. The simplified view reports cover without drawing the town.

In the [tram example](https://github.com/dlcksghl159/realism-lab/tree/main/studies/awning/), the group loss measure barely helps. It stayed fixed while the station hid eight centered marks. [Check a sign through layers](layers.md) or [record the target surface](markers.md).

## Travel feels too long or too short

Keep the actual world displacement, lens, collision and acceleration fixed. Record movement when the player asks to stop and at rest. Constant speed `v` over a delay `t` adds `v × t`. With changing speed integrate the actual trajectory. A late press, a long coast and a wrong forward projection need different experiments.

Try three spacings for a repeated edge such as a road post at both walk and dash speed. Vary the arrival phase. In 2D test one layer of the scrolling view and keep a landmark in another layer. In 3D compare near edges and distant scale cues. Check what survives on a small screen. Extra contrast and the number of repetitions can change together.

- Ask someone to stop at a remembered mark. In a separate trip move them a fixed distance and ask them to place a marker afterward. Keep each response method. When one task uses braking and the other uses a cursor, check both controls on a visible target first.
- If the route has equal costs for reciprocal mistakes, compare `abs(ln(perceived / actual))` for positive distances. Check the signed value too. If the job is landing safely, count overshoots, undershoots and clearance in game units. Keep missing responses and zero travel separate.
- In [one headset dataset](https://github.com/dlcksghl159/realism-lab/tree/main/studies/veil/stars/) the middle density beat the sparse one on mean stopping error at the slowest speed and lost at the fastest. The endpoints alone missed that reversal. The files and plot labels have [limitations](https://github.com/dlcksghl159/realism-lab/tree/main/studies/veil/stars/method.md). Use this to choose tests. Derive actual spacing from your scene.

Try a short trip, a long one and a middle distance you hold back. Record the time an event was stamped, receipt, the last drawn position then and the final scored position. Use a common clock and keep the sign of each error. A wait that grows with distance can look exactly like a change in perceived scale. In [960 scripted stops](https://github.com/dlcksghl159/realism-lab/tree/main/studies/veil/lag/) the middle trip caught a hitch. It could never distinguish a proportional wait from a late command with the same arrival time. Adding the age of the command separated all our matched cases. Display timing needs its own evidence.

## Which layer carries the speed?

[Open Tideway offline](../scripts/veil.html) or [ride to the first pair of red posts](https://dlcksghl159.github.io/realism-lab/veil/#en/ride/front/depth/2500/4/01/20). Compare A and B. With near detail off, the deck repeats after 6 m. Hide the posts too and the images match. Then put the foreground back. In [the closer view](https://github.com/dlcksghl159/realism-lab/tree/main/studies/veil/trip/), changing to depth fog made the posts alter RGB more but luminance less. Measure the cue against what it covers before crediting it with a change in the whole frame.

To test pace, show two short rides in both orders. Ask which looks faster. Include an easy difference in actual speed. To test reading, ask which post carries a signal. To test stopping, record where the view was at activation and at rest. Even a good stop can come from counting seconds or posts. The offline practice ride scores the last position drawn when Stop activates. Its timing panel measures gaps between callbacks.

Record a slow pass, a normal one and a sharp acceleration. Keep pose times fixed. Try clear air, uniform haze and depth fog. Let players stop at a familiar distance and identify the next turn separately. Keep camera motion optional. Compare the cue at the expected stopping point with and without the foreground.

For a side view with a fixed camera orientation, a plane at axial depth `z` moves `f × distance / z` pixels opposite the camera, with focal length `f` in pixels. A stripe that travels exactly its own repeat between samples can stand still. Log projected spacing and inspect adjacent frames around a hitch. In [this test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/veil/bands.md), two variants agreed pixel for pixel every tenth frame. Two thirds of the frame differed halfway between.

Switch from equal spacing on the screen to equal spacing in world units. Even the ordering of changes in brightness can reverse. For a forward view, track the projection of fixed points as their depths change. Use direct player judgments for apparent speed, turning comfort and the distance at which a marker can be read.

## Read the sign before the turn

Set the last useful **start** of an action, then change the rule to require its **finish**. Mark the interval when a cue fits, clears blockers and still conveys its meaning. An earlier view can buy useful time even if the camera loses the sign by the deadline. Test someone arriving mid-sequence.

1. Mirror the shoulder and the sign's position. Keep the artwork facing the same way. Isolate the part that distinguishes alternatives, such as the tip of a bent arrow. Compare the panel, all strokes and that feature against a matching unobstructed view. Keep an empty reference separate.
2. Hold the camera still and move just the near plane. If the order appears, check whether the wall got clipped. Repeat at fixed vertical field of view and a narrower aspect, then at the lowest resolution.
3. Try a centered copy on the same path. Ask for the intended action before the input and record uncertainty. A surviving feature is a reason to try the shot with people. It cannot establish recognition.

Switch **Sightline** between its two frames in [Glasshouse](../scripts/glass.html). [Paired masks](https://github.com/dlcksghl159/realism-lab/tree/main/studies/threshold/ink/) show how a more exposed stroke can lose every pixel of the tip.

## Recover without crossing the limit

1. Update the target after movement. Build the desired view including look input, offsets and shake. Remove player collisions and use the current transforms of moving blockers.
2. Resolve the current clearance. When the radius must shrink, enforce the new limit immediately. For extension, pass the last spring state to `followBoom` with elapsed seconds. Its half-time describes a step from rest. Build the eye from the returned distance. Reset on cuts and respawns.
3. If inward steps are large, test `anticipate(spec, boxes, cast, previousSpec, previousDistance, dt, options)` from [lead.mjs](../scripts/lead.mjs) before the spring. It extrapolates recent Y-up anchor and angular motion. Pass the whole forecast corridor to the broad phase. Revalidate the actual pose even when the prediction looks safe. Measure the extra time spent close, especially around a reversal. A speed limit on prediction cannot override a real obstruction.
4. For shoulder swaps, shake or positional smoothing applied later, validate the final lens volume and target sight again. Play the result without debug overlays at normal speed. Check discomfort, orientation and aim with people.

**Reverse under the obstruction.** If the rig can shorten the near plane, cast twice at the same pose. Log the arm each plane allows, the active choice and the actual inward step. The usual lens may fit only when the eye is almost on the actor. Try restoring it when it preserves current reach. Stop twice at one mark, going in and coming out. Check near props, player visibility, time spent with the shorter near plane and depth precision. On the [low roof replay](https://github.com/dlcksghl159/realism-lab/tree/main/studies/retreat/) two collision-free rules gave jumps of 3.80 m and 0.03 m. A smoothed return must still respect current clearance.

## Cover missing fixtures

Compare the collision layer with the decoded, transformed mesh. For a static scene the optional supplement below subdivides uncovered triangle bounds into grid cells and merges compatible runs. Exclude triggers and transparent cards deliberately. Evaluate animated solids separately at runtime.

```js
import { coverBounds, staticQuery } from './scripts/cover.mjs'
const authored = [{min:[-2,0,-3],max:[-1,1,2]}]
const geometry = [{min:[0.16,1.7,1.4],max:[0.23,1.9,1.6]}]
const extra = coverBounds(geometry, authored, {cell:0.16})
const query = staticQuery([...authored,...extra.boxes])
const found = query({min:[0,0,0],max:[1,2,2]})
console.assert(extra.missing === 1 && found.length > 0)
```

Provide a finite bound per triangle and conservative query extents around all eye, near-plane and fallback positions. Leave the static boxes immutable. `maxCells` and `maxVisits` bound work. Split long diagonal triangles before forming bounds or use the native physics mesh. Small grid cells cannot recover detail lost in a large bounding box. Check coverage, false contacts, memory and query cost on a second route. [See an actual failure](https://dlcksghl159.github.io/realism-lab/dispatch.html?pan=78#camera).

## Top-down and touch

A centered player can be fully visible while the next decision is off-screen. Put a world-space marker one reaction distance along each clear exit. Choose that distance from the intended action, for example travel speed times the time to notice a turn plus braking distance. A projectile, dash or vehicle may need a different preview than walking. Check when the threat becomes recognizable, including when standing still.

1. Reserve the actual occupied rectangles for the HUD, captions, touch zones and device insets. Include the player's fingers and enlarged text. Try both landscape directions. Check partially covered objectives separately from the actor.
2. Project the moving **extent**, including carried items, ability windups and the reach of the next attack. Record the smallest useful size or silhouette. Measure the preview marker separately. A marker in the field of view can still be covered by a thumb, wall or effect.
3. If only portrait fails, choose a minimum visible width in world units at the focus plane. For a perspective camera with vertical field of view `v`, set the distance to `max(verticalSpan, minimumWidth / aspect) / (2 tan(v/2))`. Recheck the smaller subject. In orthographic mode adjust the visible span directly.
4. At every promising zoom and tilt, cast to one central and several outer markers on the actor. Report which ones disappear, and for how long. Retest during movement and behind tall cover. Try a higher inclination before hiding a useful foreground obstacle. Avoid automatic steering that changes movement axes without warning.

This example uses the optional `scripts/framing.mjs` with world Y up, north along negative Z, and an untilted screen horizon. Supply positions relative to the same camera target. For a rotated board, first express offsets in its yaw frame. For off-axis or asymmetric projection, use the engine’s own viewport mapping.

```js
import { framing, projectedBounds } from './scripts/framing.mjs'

const view = framing({
  width: 390, height: 844, fov: 37, tilt: 62, vertical: 27, minimumWidth: 24
})
const aim = [0, 0.75, 0]
const eye = [0, aim[1] + view.rise, view.back]
const next = view.project(8.4, -aim[1], 0)
const cornersRelativeToAim = []
for (const x of [-0.7, 0.7]) for (const y of [-0.75, 0.5])
  for (const z of [-1, 1]) cornersRelativeToAim.push([x, y, z])
const body = projectedBounds(view, cornersRelativeToAim)
console.assert(eye[1] > aim[1] && Math.abs(view.across - 24) < 1e-6)
console.assert(body.x0 > 0 && body.x1 < next[0] && next[0] < 1)
```

The first two projection outputs are fractions of the viewport from the upper left. The third is positive eye depth. Check depth against near and far clip planes. A null result means at least one supplied point is at or behind the eye. Check homogeneous clipping for partial visibility.

Use the [bench captures](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/framing.md) to see how the first two checks can disagree. Re-evaluate on the actual UI after screen rotation and safe-area changes. Offer a steady camera if lookahead, shake or close inspection can obscure the action.
### Is the higher tile still higher?

On a rotating map, capture the approach, one turn in each direction and a half-turn. Try the same views after a cut and during the turn. Compare world lighting with a fixed screen direction for the **map**. Keep the main view consistent with actual light sources. [Check the bevel and its material](surface.md#a-bevel-reads-as-a-pit) with and without a second cue. A new shadow could reveal the drop and hide the surface that tells the player to avoid it.

## Frame two or more actors

Try this when a co-op partner, ball, boss or off-hand tool leaves the picture. Start with a pair of recorded moves, including one that shifts toward the lens. Mark three things separately.

- **Must fit.** Heads, supporting feet, the active hand or the next landing. Use spheres for regions and points for markers. Reserve the actual HUD space. A rectangle is conservative around a short button, so test overlap with the real layout too.
- **Would like to fit.** A reaching weapon, a forwarded pass, a jump arc or an effect. Estimate upcoming points from already known animation or level geometry. Do not let the camera reveal an unseen enemy or future choice. A long, moving tip can make a strict fit snap back and forth.
- **Must be visible.** Trace the player's view to the actual interaction. Check important edges, occlusion duration, apparent size and separation of projected motion. A perfect projection can still put two hands over one another.

Use [Cinemachine Target Group](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineTargetGroup.html) and [Group Framing](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineGroupFraming.html) in compatible Unity projects. Check damping, framing size, center offset and the limits for dolly and zoom. If implementing, hold the field of view, yaw, tilt and roll fixed during one solve. This small helper in `scripts/framing.mjs` fits a symmetric perspective lens. Express each point relative to a shared origin by dotting the offset with camera right, up and **back** unit vectors. The eye looks along minus Z.

```js
import { fitGroup } from './scripts/framing.mjs'

const lens = { fov:42, aspect:16/9, near:0.08, far:50,
  margins:[0.04,0.12,0.04,0.14] } // left, top, right, bottom
const actors = [[-1,0,0,0.8], [1,0,0.75,0.8]]
const required = fitGroup({ ...lens, subjects:actors })
if (!required) throw Error('Check far clip, orientation or split the view')
const preview = fitGroup({ ...lens, subjects:[...actors,[1.6,1.5,1,0.12]] })
const desired = (preview ?? required).place([0,0,4])
const last = [0,0,4]
const mix = 1 - Math.exp(-8/60)
const eye = required.place(last.map((x,i) => x + mix*(desired[i]-x)))
console.assert(eye[2] >= required.nearest)
```

Each subject holds X, Y, Z and an optional radius. FOV is vertical in degrees. The solver intersects the constraints from the six clipping planes. `nearest` and `farthest` are feasible eye Z coordinates. `place` clamps Z first, then X and Y at that depth. Convert the result back with `origin + right*x + up*y + back*z`. Keep the rotation fixed. A second look-at changes the projection. Reject infeasible views and check [physical clearance](#fit-the-projection) separately.

For a moving group, let the optional points influence a smoothed target. Limit the added distance and return slowly. Constrain the final eye to keep critical points in view. If the orbit already lags behind turning actors, smooth the lateral offset in the camera basis. Reprojecting the previous world eye into the new axes can create another sideways lag. Compare the closest and farthest subjects, the largest single camera move, and how long the actionable part of each animation actually stays visible. Check the same move with the opposite shoulder. [Duel measurements and limits](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/framing.md).

## Leave different space for different parts

A dialogue panel can cover a sleeve while the actor's face must stay above it. In a duel, keep both bodies clear of the controls. The tips may reach closer to the sides. In a platform game, the landing zone may need most of the space ahead of the player.

Use `fitZones` for one fixed lens with different rectangles per group. It expects the same coordinates as `fitGroup`. Fit each group to a rectangular part of the final viewport. Measure actual prompts after localization, rebinding and text scaling. Show the longest likely cue at the same time as a caption. Some layouts need a different interface arrangement.

```js
import { fitZones } from './scripts/framing.mjs'

// Dialogue. Pair the speaker on the left with a listener on the right.
// At a great distance both faces would slide into the middle.
const shots = fitZones({
  fov:90, aspect:1, near:0.25,
  groups:[
    { subjects:[[-1,0,0]], margins:[0,0,0.7,0] },
    { subjects:[[ 1,0,0]], margins:[0.7,0,0,0] },
  ],
})
console.assert(Math.abs(shots.nearest-1) < 1e-8)
console.assert(Math.abs(shots.place([0,0,8])[2]-2.5) < 1e-8)
```

A shared lens can have both a near and a far limit even with infinite far clip. When two rectangles no longer share the middle, pulling back too far can put both speakers in the gap. A null result means the proposed view cannot meet those constraints. Reverse the shot, reposition the actors, relax a lower priority constraint or cut to a wider composition.

For fast action, solve once with the body alone and again with the tips. As a starting point, limit the length of the second solution's displacement from the previous eye in camera coordinates. Scale the budget by depth and elapsed time. Then clamp against the body fit. Report three costs separately.

- Count important markers clipped by the viewport or hidden by a [HUD element](hud.md). Include the duration of the longest failure while a player can still respond.
- Track projected character height at each display size. Keeping everything in shot can leave too few pixels to read a gesture.
- Measure actual camera motion after the final clamp. A pivot change, orbit or emergency correction can exceed the preferred limit. Review at full playback speed, including a surprise interruption.

A useful test for a dash or lunge is to compare three passes. Hold the pivot still for an animation forecast, include the already committed root displacement, then add a little extra room at rest. Compare at a low rate, a high rate and an uneven rate. The difference can change sign when a sample crosses the end of the move. Keep the projected destination optional near a wall. Avoid reading future player input from a recorded run.

Use a few groups. The script checks pairs of group constraints. A solution covers the supplied points or spheres at one instant. It cannot guarantee visibility through a wall, avoid self-occlusion, or measure comfort.

## The wall shakes while the body rests

Follow a mark on a flat wall while pressing into it. Compare attempted position, solver result, each camera write and the pose actually drawn. Sample twice in a simulation step and vary display phase. In [one 60 Hz replay](https://github.com/dlcksghl159/realism-lab/tree/main/studies/wall-cue/), a 60 Hz view looked steady while a 120 Hz view saw four pixels of motion each way. Following the settled pose kept the mark still. Check retreat immediately too.

Keep any useful contact cue. A keyboard step can fail before a move reaches the solver. Pair the refusal with the attempted movement. [Test a second knock](feedback.md#two-pushes-one-wall).

## Follow a target between samples

If a stationary step matches at two frame rates but a running actor does not, inspect which point the filter chased for the whole interval. In a fixed basis, follow the segment joining two **resolved** poses `a` and `b`. For each axis subtract any constant framing offset first. For a positive half-life `H` and duration `dt` in seconds, the first-order filter `c′ = ln(2) (target − c) / H` gives

```js
function follow(c, a, b, dt, H) {
  if (dt === 0) return c
  const z = Math.LN2 * dt / H
  return b - Math.exp(-z) * (a - c) + Math.expm1(-z) / z * (b - a)
}
```

Use `followLine` in [follow.mjs](../scripts/follow.mjs) for the update above. With known constant acceleration use `followArc({x, v, c}, acceleration, dt, H)`. Here `x` is the actor position, `v` its velocity and `c` the camera position. `steer(states, goalSpeeds, limit, dt, H)` accepts an array of those axis states and spends a shared acceleration budget before coasting.

Feed each segment in order. A straight connection across a wall slide or turnaround cuts the corner. Reseed both samples on a cut. For a long constant run at speed `v`, expect a steady gap `v H / ln(2)` before limits. Log the actor and camera at the **same display time**. Disable lead and pixel rounding first. [Compare two rates, a hill and a reversal](https://github.com/dlcksghl159/realism-lab/tree/main/studies/tracking/).

Choose the measure before picking a follow method. At 2 s and 24 Hz in [Wake](../scripts/wake.html), following the segment reproduces the authored delay more closely. The endpoint method puts the buoy nearer the horizontal middle in the side view. Switch to the perspective view and [the framing choice reverses](https://github.com/dlcksghl159/realism-lab/tree/main/studies/wake/follow/). Keep three readings separate. Record the error against the desired camera path, the subject-to-camera distance and the projected margins for the subject and next hazard. Check a turn within one update as well as an uninterrupted straight run.

## Check an anchor outside the rig

An aiming ring can sit perfectly on a tracked pen while the pen misses the desk. If the eye and tip share a bad transform, their relative projection can cancel the mistake.

1. **Move the origin while holding the objects still.** Use a turn and an offset together. Starting at identity can conceal a reversed transform. Compare a point on the tip, a fixed mark reached through a separate transform, and the projected ring in each view. In 2D use the corresponding canvas, camera and board transforms.
2. **Record identity before smoothing.** Keep the target time, space and revision of the pose, view, anchor and tracking status together. Replay a delayed correction and a newer arrival for an older target. Order by the record the draw requires. Handle the first frame on a new origin using the actual mapping in the correct direction.
3. **Split recovery by what is known.** Position and orientation may be available separately. A valid estimate may already be predicted. When a relationship to the room is missing, retain only supported local output. Rebuild the world relationship before drawing the room mark. Blend visual offsets in one shared frame. Keep the authoritative contact independent.
4. **Count stale labels, missing marks and invented marks separately.** A blank image can have no positional error. Check a wrong revision with identical coordinates too.

In a [constructed three-camera replay](https://github.com/dlcksghl159/realism-lab/tree/main/studies/reacquire/), moving the shared origin left the pen's ring unchanged with a 250 mm room error. [Work through the basis change](https://github.com/dlcksghl159/realism-lab/tree/main/studies/reacquire/basis.md) and the [record selection cases](https://github.com/dlcksghl159/realism-lab/tree/main/studies/reacquire/signals.md) before tuning a return. Test real tracking, prediction and comfort on the device.

## A bump in the seat

Hold the cab and road fixed. Turn the head a quarter turn, then add a roll. With a fixed 80 mm seat lift the displacement should still point up **in seat coordinates**. Composing the lift after the head rotation can preserve its full magnitude and send 40 mm sideways at 30° roll. A yaw alone may conceal the error.

Toggle travel while keeping the look input and seat mount. Track an off-axis bolt against an independent projection. Step through the crest and try another vehicle whose slot numbers differ. Keep authored seat travel, camera effects and tracked head motion separately controllable. This probe cannot decide comfort or establish actual tracker behavior. [Inspect the cab](https://dlcksghl159.github.io/realism-lab/pivots/#cab) · [Check the transforms](https://github.com/dlcksghl159/realism-lab/blob/main/studies/pivots/seat.md).

## When two views meet

First decide which marks belong to each player. Two independent views may both need a marker. A temporary single picture during a split may need it exactly once. A tiled render of one shared camera has a simpler test. Reassemble its tiles and compare with the uncropped reference.

For one continuous picture, freeze both uncropped projections, the split and the final display at the same time. Carry a marker across the join on a near, middle and far layer. In 2D change the scroll factor. In 3D move the point off the plane where the cameras agree. Count lost centers, repeated centers, missing pixels and HUD placement errors separately.

- **Inspect the backward map.** For symmetric layer shifts, let `d` be half the difference of the two projections along the split normal. Let `h` be the half-width of the join. If display position `x` reads map position `q = x + d S(x/h)`, the slope is `1 + d S′(x/h)/h`. A positive lower bound prevents folding. Check the largest slope change. A cubic smoothstep with range −1 to 1 over −1 to 1 has a peak derivative of 1.5, versus 1 for linear.
- **Place a pin on the displayed feature.** For a monotone map, solve for `x` at the desired `q`, for example by bisection. A single blend using the original position can move the pin away from the mark. For real cameras, verify the symmetry and constant-shift assumption on several points first.
- **Check sampling independently.** Move a thin stripe a fraction of a pixel. Compare coverage at several phases and extend the scan beyond both sides of the join. A missing center and a missed sample need different remedies.

In our [matched 2D and 3D example](https://github.com/dlcksghl159/realism-lab/tree/main/studies/shared-view/), a hard cut lost 48 of 161 near centers and repeated 48 far centers. A wider continuous camera avoided the gaps and still missed some thin stripes. See [a fixed-width solution and its limit](https://github.com/dlcksghl159/realism-lab/tree/main/studies/shared-view/edges.md) before increasing the blend width.

## Which way should the arrow point?

Ask what the next input will turn. An arrow at the left edge can be correct for the camera and wrong for the wheel. Save the **two pivots**, their headings and target position at the time the command takes effect. A signed perspective division can put a point behind the eye on the wrong side. Clamping that pixel to an edge will keep the error.

1. Hold the vessel still. Turn the camera 90°. Express the displacement in the active control’s axes. Check the first command, a target just behind the player and a target directly aft.
2. Reset the heading and slide only the camera to the right. Place a near light along a left-facing camera ray. Now move it farther away on the very same ray. At some distances the wheel should turn right. Transforming a direction without its origin loses this distinction.
3. In a flat map, move the avatar away from the center before clamping a marker. Distinguish the bearing from the avatar, the nearest point of the map border and the actual world location. Repeat at a corner with two markers, checking the entire icons and hit order after scaling.

```js
import { firstTurn, turnRange } from './scripts/bearing.mjs'

const target = [1.8, 1.6] // horizontal world [right, forward]
const eye = [3, 0], mast = [0, 0]
firstTurn({ pivot: eye, target }).command  // 'L'
firstTurn({ pivot: mast, target }).command // 'R'
const span = turnRange({ eye, pivot: mast, ray: [-3, 4], distances: [2, 8] })
// Replay span.examples using their world targets. The choices include straight ahead.
```

Use consistent units and headings in radians, positive toward the right. Set `radius` for the distance considered coincident and `align` for angular alignment. Directly aft gives `either`. At the pivot look for `here`. For a stationary observer with a target moving at constant velocity, pass `velocity` and a delay `after` in matching units to `firstTurn`. Free spherical turns, obstructions, acceleration and a moving vehicle need their own control model.

**Try it in [Twin Lights](../scripts/twins.html).** Leave the boat selected. Try a right turn at 2 m, no turn at 5 m and a left turn at 8 m. The water, horizon and off-screen arrow stay the same. At 5 m let the buoy move sideways. Change just the direction of travel. Move the camera to the mast and repeat. Check the same frame in the game before treating a marker as a steering instruction.

[Copy the helper](../scripts/bearing.mjs) · [See the pairs and a tolerance failure](https://github.com/dlcksghl159/realism-lab/tree/main/studies/bearings/). The range probe checks boundaries and interior samples in floating point. Test the supplied targets in the engine. If the estimated outcomes disagree, request better evidence or keep the marker explicit about its frame of reference.

## One camera, two commands

A player holds right as the shared view turns. Their partner presses right after the turn. Draw both expected paths before changing the controls. A trail may ask the first player to keep the old direction. A cursor may need to keep crossing the screen to the right. These give different targets.

1. Record the input owner, command start, current stick, camera basis and resolved direction for each person. On a rotating map use the map axes. On a floor project the chosen basis onto the surface. Handle a nearly vertical view explicitly.
2. With both starts marked, try each player alone. Then replay both, swap who starts and repeat without a camera turn. Measure arrivals per player and per pair. Project the actual steps through the final lens too. Perspective can reverse a small horizontal motion near an edge.
3. For a held trail command, try keeping a basis per player until release. Define what counts as a new command after stick drift, a cut or a large deliberate turn. For screen-relative motion, test live updates instead. Offer a controllable alternative when automatic turns interfere.

In a [two-courier model](https://github.com/dlcksghl159/realism-lab/tree/main/studies/player-questions/), averaging two directions improved joint arrivals from 8 to 24 of 112 while losing 72 individual arrivals. Retaining each starting direction worked for both trail gates every time and only eight times for the new screen directions. Verify the intended reading with both players.
