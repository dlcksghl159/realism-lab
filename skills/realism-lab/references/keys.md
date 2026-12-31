# A clean key can hide a broken joint

Scrub through a planted turn **between** animation keys. A wrist can miss the grip, a knee can separate, and a shoe can appear to slide even if every saved transform is exact. Use this check when shipping a rigid clip, changing a skeleton or reducing animation data.

When a whole turn, pause or reversal disappears, [test a three-key path](linear.md). Compare equal and unequal speeds before increasing the sample rate.

For a reach problem in the source pose, start with [hand contacts and secondary motion](animation.md).

## Separate four errors

| Check | Measure in the delivered motion | If the value changes |
| --- | --- | --- |
| Conversion | World position of pivots and off-axis markers at saved keys against the source | Check units, rest offsets, handedness, parent order, missing tracks and time scales |
| Joint | Distance from a transformed upper-link tip to the lower-link pivot | Keep the attachment as a fixed offset under its parent or solve at presentation time |
| Contact | Planted heel and toe relative to the same moving support at the same instant | Restore the constraint, add keys around the bad interval or blend an IK pass |
| Compression | Corresponding points in full and reduced clips, evaluated in the same reader | Check where a local rotation error gets amplified further down the chain |

World-space sibling tracks can keep a toe still while the independently rotating shin leaves it behind. A hierarchy preserves fixed link offsets, but the arc through the joints can move the toe. With a live solver, interpolate support-relative targets first and [solve again](stride.md) for the display pose. If physics must run ahead, measure any additional input delay.

First disable reduction and downstream resampling if the engine permits. Include the first and last frame, then test a loop seam and a transition to another clip. Inspect between physics ticks, between animation keys and around the fastest turn. Freeze an independent route before tuning. Check actual rendered contacts again after retargeting, blending, compression or a change of detail level.

## Choose which keys to keep

A quick first test is to keep a fixed budget at uniform intervals. Compare it to spending the same keys on intervals where interpolation misses a marker. For a shoulder and wrist, put the probe at the grip and another off-axis near the blade tip. For a wheel, use a point on the rim. A marker exactly on a rotation axis cannot see twist.

[The helper](../scripts/keys.mjs) uses one time grid for a line of rigid links with constant parent-relative translations and local quaternion rotations in XYZW order. Positions, offsets and tolerances must use one length unit. This example uses metres. It pins one contact at sample 2 and preserves both endpoints.

```js
import { retainKeys, rigidErrors } from './scripts/keys.mjs'

const rz = a => [0, 0, Math.sin(a / 2), Math.cos(a / 2)]
const links = [
  { offset: [0, 0, 0], points: [[0.36, 0, 0]] },
  { offset: [0.36, 0, 0], points: [[0.32, 0, 0], [0.36, 0.04, 0]] }
]
const times = [0, 0.02, 0.04, 0.06, 0.08]
const frames = [0, 0.1, 0.2, 0.205, 0.21].map(a => [rz(a), rz(-a)])
const error = rigidErrors(links, times, frames)
const required = [2]
const byAngle = retainKeys(times.length, 4, error.angle, required)
const byMarkers = retainKeys(times.length, 4, error.markers, required)
const within = retainKeys(times.length, times.length, error.markers, required, 0.0005)
console.assert(within.join(',') === '0,2,4')
```

The return value is a sorted array of **source indices**. Apply it to the time grid and every local rotation in the chain. Keep any independent root motion at full rate in this comparison. Preserve authored events and the timing of audio and gameplay separately. Use a common track time array in the file when possible. Six different grids can cost more than one shared grid even at equal key counts.

- `error.angle(i, a, b)` returns the largest local orientation difference in radians between the original at i and shortest-arc interpolation from samples a to b. `error.markers` returns the largest composed point displacement. The helper validates input quaternions and normalizes them. For intended multiple revolutions include enough intermediate keys to preserve direction.
- `retainKeys(count, budget, error, required, stopAt)` starts with endpoints and required samples. It finds the worst interior sample per interval, splits the highest-error interval and repeats. Equal costs favor the earlier index. Without a tolerance it fills the budget. With a tolerance it can stop early. If the budget binds first, test the residual error. Use a custom callback for other channel types. The method is greedy and can take quadratic time when it repeatedly splits off one sample.
- Do not apply this example unchanged to variable local translations, scaled or sheared parents, branching skeletons, skinning, cubic curves or shape keys. Evaluate the actual deformation and interpolation in your engine. For a branch, include the affected descendants in your score and keep shared tracks consistent. With separate constraint spaces, compare each against the appropriate support pose.

## Check the result

Track the full-rate clip's error **against the goal** as well as the reduced clip's error **against the original**. Reserve room for both. A 1 mm drift budget is already partly spent if the original slides 0.7 mm. Direction matters, so measure the combined result. Report absolute distance, tail and worst time, number of bad contacts, added animation bytes over identical geometry, build time and runtime cost when available. A smaller file does not establish faster playback.

The [nine exports and two reduction tests](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/keys.md) use a miniature clockwork animal. Choose tolerances for the target camera and scale. Finish with [moving mesh clearance](clearance.md) and a normal-speed gameplay capture. A stationary toe can coexist with a knee through the body.

For a moving face, glove or sleeve with weighted vertices, compare [skinned markers](skin.md) between retained poses and after import.

## Restart a rigid action in Godot

A clip can move the root or turn a hand and leave it there. A later clip may have no channel for that node. Compare the new action on a fresh instance, then after another action played halfway and again after its last frame. Inspect the first pose and the end, with no blends. Save the parent's transform separately.

For rigid articulated pieces in Godot 4.8, copy [rigid_player.gd](../scripts/rigid_player.gd) into `res://scripts/`. Capture the imported model **before playing the first clip**, under your own gameplay node. This example uses the measured rate of a trusted local asset with one imported player. Check the rate on your own source. Use the intended editor import settings for assets in a shipped project.

```gdscript
const Rigid = preload("res://scripts/rigid_player.gd")

func start_model(owner_node: Node3D, file: String, action: StringName):
    var model := Rigid.from_file(file, 120.0)
    if model == null:
        return null
    owner_node.add_child(model)
    var players := model.find_children("*", "AnimationPlayer", true, false)
    if players.size() != 1:
        model.queue_free()
        return null
    var motion := Rigid.new(model, players[0])
    if not motion.restart(action):
        model.queue_free()
        return null
    return motion
```

Keep the returned helper for later calls to `restart`. It stops the previous action, restores captured local transforms, plays with zero blend and seeks with an immediate pose update. Missing clips return false before any reset. It does not restore shape keys, material tracks, a skeleton, physics, script or event state. Recreate the helper after replacing or reparenting the rig. For blended motion use a suitable reset track or authored transitions.

Use an in-place cycle under a controller that already moves the character. When a clip carries displacement, transfer any intentional travel to the gameplay owner before a restart. Check for a visible snap and doubled movement. In the [runtime import study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/ports.md) a direct switch left the toy 48.9 mm away from a fresh copy. Reimport and test the asset through the actual engine path.

## Check a missing component

After a cut, check the pose against two copies. Open the incoming clip first on a fresh instance. Then compare **that instance with the art source**. If a boot sticks only after a run, look for an untouched node. If the chest is low in both copies, check whether a rotation channel shares a path with a missing position. Inspect the tracks after import. Try an explicit position key at the intended height.

When a set of full-body rigid actions must own **all** of their transforms, [rigid_tracks.gd](../scripts/rigid_tracks.gd) can fill silent components on private copies. Use the same script location as above. Call once on the **fresh, stationary instance**, before autoplay, a preview or any other animation. Decide which actions belong together. Confirm that the unanimated transform is the correct fallback wherever the authored track is absent.

~~~gdscript
const Whole = preload("res://scripts/rigid_tracks.gd")

func prepare(player: AnimationPlayer) -> bool:
    var names := PackedStringArray(["Rest", "Run"])
    var library := Whole.build(player, names)
    if library == null or player.has_animation_library("Complete"):
        return false
    if player.add_animation_library("Complete", library) != OK:
        return false
    player.play("Complete/Rest", 0.0)
    player.seek(0.0, true, true)
    return true
~~~

Use `Complete/Run` and `Complete/Rest` for subsequent cuts. The helper adds one key for each missing local position, rotation and scale across the animated paths. It only considers paths that occur at least once. Supply unique names from the default library, enabled uncompressed transform tracks and ordinary Node3D descendants with positive scale. Check the rig yourself for manual offsets or gameplay motion. Leave skeletons, layers, independent props, animated parents outside the model and events out of this procedure. A stopped clip can still leave the wrong pose in memory.

In [the toy study](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/transfer/) a restart restored the boots and left the chest 4 mm low. A completed library helped when built before playback. Building it after a stop made **every** idle pose repeatably wrong.

For Three.js, stop the outgoing full-body action while its mixer still owns the model. Evaluate the next clip before the first draw. If you crossfade, measure **both ends** of a joint through the blend. [A short fade](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/transfer/mixer/) reduced the largest step every time while pulling the ankle points apart.
