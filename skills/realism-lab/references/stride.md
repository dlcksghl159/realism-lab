# A walk that survives a turn

Use this when the character pivots cleanly at rest but the outside leg skates at speed, a knee pops at reversal, or a tight corner eats the next command. Start with two captures of the **same input**. Keep the controller visible in one and the solved skeleton in the other.

| First failure | Inspect first | Small change to try |
| --- | --- | --- |
| The root stops in an open direction | Contact normals, remaining displacement and next tick's velocity | [Project against active planes](#when-two-walls-disagree) |
| A knee snaps during a reversal | Swing destination per tick and knee plane in the body frame | Shorten the horizon or fit motion over a fixed time |
| The ankle slides with a locked target | Lengths, root height and clamped reach after IK | Move the neutral foot inward or step earlier |
| The sole moves on a lift | World and support-local markers at the same time | Rebuild in [support coordinates](platforms.md) |
| A toe pierces cover while the body clears it | Draw the shoe through its full arc | Check both the destination and the path |
| The numbers look clean but the character feels heavy | First tick moving back, distance after release and final frame | Tune release separately from reversing direction |

## Inspect the first drawing

A character can turn a tick late and still face the right way in 552 of 576 drawings. In [one run](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/bearing/), it missed the first **every** time. Try the change at each starting phase. Test an intentional backpedal and a platform overtaking a moving camera.

1. At the instant of reversal, keep the root fixed. Name the intended facing independently of travel. Check the body's forward axis in support space. For a sprite, multiply the desired sign by the sheet's baked sign to get the reflection. Mirror the view last.
2. Project arrows for both the intended direction and what the drawing shows. `screenFacing(project, wanted, shown, minWidth)` expects pairs of points and a projection returning `[u,v]` or `null`. Keep clipped and too-narrow cases separate. A nose seen through the back of a head can pass this signed test. Check first surfaces and actual size.
3. Follow the center, toe and heel in the same support coordinates across the turn **and** through the next step. Log which foot was planted and any contact discarded. `footChange` also measures how close the two ends are if allowed to swap. An outline can match after a toe becomes a heel.

For a centered linear stance from tick 0 to 8, equal steps and a 24-tick stride, reflect the phase *before* advancing. In this particular sprite the foot center on the stance line changes sign. Horizontal reflection then restores its position.

```js
import { turnPhase, runSupport, footChange } from './scripts/bootstep.mjs'
const cut = turnPhase(3, 8, 24)
console.assert(cut === 5 && runSupport(cut).foot === 'near')
const next = (cut + 1) % 24
const sole = { center: [0, 0], toe: [1, 0], heel: [-1, 0] }
const change = footChange(sole, { ...sole, heel: sole.toe, toe: sole.heel })
console.assert(change.center === 0 && change.toe === 2 && change.unordered === 0)
```

`runSupport` is specific to the sample. Derive stance from your own markers and timing. A 3D half-turn swaps side lanes. If the same foot must stay put, compare turning during flight with a separate planted pivot. If the response needs to be immediate, compare a different stride or a lifted heel, and keep testing the command on the first frame.

## Plan in the support frame

Keep one owner for gameplay movement. Resolve the requested displacement and then hand the actual root to the animation. A rejected move into a wall should not wind up the stride predictor. For one rigid moving floor, remove its full transform from the pose and the collision proxies first. Reset prediction on support changes or a teleport. If feet use different supports, store an attachment per foot and solve the pelvis separately.

The example uses [stride.mjs](../scripts/stride.mjs), a level XZ plane, right-handed Y up, forward −Z and yaw in radians. Points are XYZ. Use one scale throughout. Here a pair of mechanical legs alternate at 120 ticks per second. Use any number of legs in either of the two banks.

```js
import { StepBanks } from './scripts/stride.mjs'
const root = { x: 0, z: 0, yaw: 0 }
const legs = [-1, 1].map((side, phase) => ({
  hip: [0.14 * side, 0.69, 0],
  foot: [0.23 * side, 0.045, 0.025],
  lengths: [0.37, 0.4],
  phase
}))
const gait = new StepBanks(legs, root, {
  swingTicks: 24, historyTicks: 4, lift: 0.08
})
root.z -= 1.2 / 120
const solved = gait.step(root)
// Place each link between hip, knee and foot. Keep the authored bind axes.
console.assert(!solved[0].planted && solved[1].planted)
```

- Call `step` **once per physics tick**. Choose whole durations at that rate. Scale durations when the tick frequency changes. Render a separate interpolated pose if needed. Check the sole again between ticks.
- `goal` stays fixed during stance. `foot` is the closest solved point, `error` the length of the miss. `limited` flags a reach clamp. `yaw` belongs to the shoe, relative to its authored orientation. Copy positions for traces because foot records update in place.
- `gait.landed` is the bank that touched down on this tick, otherwise −1. Gate impact effects on motion and material. The solver finishes its pending steps after a stop. Use `reset(pose)` for a discontinuity. `continuous: true` keeps marching in place for testing. `rise` offsets all hips vertically. Put any idle root jitter in a separate visual layer.
- Optional `landing(point, index)` adjusts the forecast. `path(point, index)` adjusts the interpolated point before solving. Both run during swing, including touchdown. Return XYZ in the same frame, preserve clearance and handle failed corrections. They cannot change the body path. Test the **solved** pad against edges, corners and a path between two otherwise valid ends.

### Why predict past touchdown?

If a moving character lands directly under the hip, the whole next stance uses up rear reach. Try placing the foot where its neutral marker would sit halfway through that stance. Keep that anchor fixed once it lands. Compare the extra forward reach at touchdown with the reduced rear reach at liftoff.

`projectStep(previous, now, localMarker, horizon)` extends a constant turn and body-space velocity from the observed poses. The horizon is a multiple of the time **between those poses**. For equal swing and stance duration S, elapsed swing time e and observed window W, try `(1.5 * S - e) / W`. Keep the turn below half a revolution per window. On an abrupt command change a one-tick forecast can jump farther as the tick rate rises. Compare a fixed duration, then measure what it costs at contact. This is an extrapolation. It has no access to the future route.

### Transfer to a skeleton

Use `twoLink(hip, goal, [upper, lower], pole)` for one chain. The pole is a direction in the same coordinate space. Point it toward the desired knee bend. StepBanks uses +Y for mechanical legs. Use an authored hint for a human knee. Clamp the hip-to-ankle distance between the difference and sum of the lengths. A singular or parallel pole gets a deterministic perpendicular. For continuity near a singularity, keep the last valid bend in a stable frame and blend back toward the hint. Test the exact straight, fully folded and reversed poses.

Retain the bind offset between each mesh and its bone axis. Form a frame from the solved segment and bend plane. Apply the current frame times the inverse bind frame to each rigid piece around its own pivot. Convert back to parent-local transforms before writing hierarchical bones. Verify the rest pose reproduces the imported mesh. Keep sole pitch and twist explicit. For a biped with authored motion, retain clip timing and blend an IK weight across each contact interval. Measure moving surfaces even if target errors are zero. Repeat once with each shoe retracted or extended for reach. Inspect a front knee through a yaw reversal, adjacent feet near a wall and any action that needs a clear pose at rest. This solver alone supplies no balance model, pelvis compensation, joint limits or stair detection.

## When two walls disagree

At a narrowing gap a second slide can push a disk back into the first wall. More iterations may leave less motion but the same failure. At each impact collect nearby planes. In two dimensions the closest vector satisfying `n · v ≥ 0` for all outward normals is either the original request, a projection onto one boundary that fits all the others, or zero. [planes.mjs](../scripts/planes.mjs) implements that test in `clipPlanes(x, z, normals)`. It uses a local tangent approximation for curved edges.

```js
import { slideContacts, velocityAfterSlide } from './scripts/planes.mjs'
const walls = [{ min: [1, 0, -1], max: [2, 2, 1] }]
const vx = 3, vz = 1, dt = 1 / 120
const step = slideContacts(0.74, 0, vx * dt, vz * dt, 0.25, walls)
if (step.blocked || step.exhausted) throw Error('Recover from the last valid pose')
const v = velocityAfterSlide(vx, vz, step)
console.assert(step.x <= 0.75 && Math.abs(v.x) < 1e-9 && v.z === 1)
```

`slideContacts` accepts the same arguments as [slideDisk](controls.md#stop-at-the-surface). Use displacement for the sweep and velocity for the next command. Commit the returned x and z. Read `hits` in time order to discard inward velocity at impacts, including impacts already left behind. Then project that result against `contacts` still active at the end. A single rounded corner exposes the need for the first operation. A blocked wedge followed by a reversal exposes the second. Treat a failed recovery or exhausted sweep explicitly. Check both box orders and start with a skin far smaller than a normal gameplay step.

The helper is for a disk and static axis-aligned obstacles with a shared height interval on a level XZ floor. Keep [motor.mjs](../scripts/motor.mjs) beside it. On other terrain use your engine's collision queries and adapt the tests. A tangent projection in 3D also needs to consider pairs of active planes.

Before you ship, [sample between animation keys](keys.md). A fixed stance in the source may slide when the animation is replayed.

## End the test on the next input

Replay a pivot, outside turn, immediate stop, reversal, oblique wall hit and an escape. Shift the input phase and switch the leading foot. Log the first faulty tick, speed in the body frame, [slip and gap](evidence.md#planted-markers), time and travel after release, and whether a new command still works. Include at least one route outside tuning. Look at the result through the gameplay camera. Smaller marker errors cannot establish player preference.

See the [walk](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/gait.md) and [collision](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/slide.md) experiments for measured tradeoffs.
## Redirect a foot in the air

Test a sidestep that reverses halfway through a transfer. Draw the current boot, the intended landing and the hip at landing time. Test an interruption one update before planting and during a pause at impact. Separate the foot's physical reach from the input owner's authority over movement.

1. **Predict in the correct frame.** A known dodge or knockback has a remaining displacement curve. Integrate that curve once. Add the residual movement from a moving platform or collision only if it is absent from the prediction. For free motion, use recent resolved displacement over a short horizon. Shorten prediction when intent is unreliable.
2. **Start with the right foot.** Check which leg will run out of reach first. Check both ankles against the projected hips. In a fast lateral shuffle keep some front-to-back stagger so the boots can pass. Compare with a simple alternating gait.
3. **Steer the transfer.** Land in finite time with a velocity appropriate to the floor. In a rigid support frame that can be zero. Preserve position and velocity when the target changes. Freeze the target late unless a wall, reversal or missing support invalidates it. Limit how fast it can move. Reserve time to brake.
4. **Keep the character supported.** Set a maximum unsupported interval per move. Two independent early releases can make a walker float. A deliberate jump needs its own takeoff, root path, landing and interruption rules. Stop the motion clock and the step together if using [hitstop](feedback.md).
5. **Inspect solved joints.** Record heel and ball, both knees, hip height, bend plane, shoe separation and hand reach. If an obstacle pushes a foot aside, update the remaining path and remove inward velocity. Otherwise it can snap back to the old destination on the last tick.

This example retargets one horizontal coordinate. Repeat for the other direction. Keep a separate lift profile and control toe rotation. Use distance per fixed tick for velocity. At a new tick rate convert both duration and velocity.

```js
import { landingStep } from './scripts/stride.mjs'

let x = 0, v = 0
for (let left = 18; left > 0; left--) {
  const goal = left > 10 ? 0.58 : 0.31
  ;[x,v] = landingStep(x,goal,v,left)
}
console.assert(x === 0.31 && v === 0)
```

A cubic that inherits velocity can overshoot. Check the intermediate path, speed, acceleration and the separation from the other shoe. If the input or target can teleport, add an explicit reset. When turning between two locked frames, interpolate the contact in the support frame, then invert the interpolated body transform. Blending two points measured in different body orientations can create a small arc.

In [the duel test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/planted.md), fewer slides came with more time in the air. Check the trade on the next playable input. A locked visual target can be unreachable. Releasing every lock can also produce a misleadingly clean drift score.

## Stop inside the tick

For current velocity `v`, requested vector `u`, positive acceleration limit `A` and elapsed seconds `h`, spend a **single** vector budget. Take `r = length(u − v) / A` and `t = min(r, h)`. If `r` is zero, move by `u h`. Otherwise finish with `w = v + (u − v) t / r` and use free displacement `(v + w) t / 2 + u (h − t)`. Split again at each input change and collision. Recompute from the resolved state.

At 6 m/s, braking at 40 m/s² over 0.2 s travels 0.45 m. An instantaneous stop and a full-tick average both miss that distance. Reverse all the way for 0.3 s and the net displacement can be zero while the character crosses a post. Test the outbound motion and curved sweep before accepting the move. [Replay the path](https://github.com/dlcksghl159/realism-lab/tree/main/studies/tracking/#stop-at-the-right-position).
