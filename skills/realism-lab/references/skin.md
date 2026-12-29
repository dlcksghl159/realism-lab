# A skinned vertex drifts between keys

Trace a point a player can see or act on. Use the same world transform for every comparison.

1. **Authoring.** Record the target, solved joint poses and actual skinned points on both sides of each contact. Inspect a fast turn, a reach across the torso and the transition into rest. A discontinuity in the elbow solver cannot be repaired by compressing the animation. Track what happens when the held frame replaces the previous pose on impact.
2. **Export.** Compare against the source played at the intended speed. Sample just before and after events, during a hold and *between* retained keys. A small error at a wrist can become a large one at a blade tip. Keep the original and vary sampling, compression and import one at a time.
3. **Import.** Record units, axes, handedness, parent order, bind poses, timeline origin, interpolation, discarded weights and actual track counts. Read the engine's evaluated mesh or reconstruct it from the imported skin. Seek back across an impact and switch from a different clip. Save and reopen the converted animation. Check a second motion that did not influence parameter choices.

## Spend keys on the moving surface

[skinErrors](../scripts/keys.mjs) accepts an ordered parent list, influences for each probe, sample times and a local pose per time. Joint offsets use XYZ. Unit rotations use XYZW. For each influence transform the **same** bind vertex with that joint's inverse bind matrix to get `point`. Convert units once. Use the true mesh weights. The example marks a bending sleeve, halfway between two joints in the rest pose.

```js
import { skinErrors, retainKeys } from './scripts/keys.mjs'

const time = [0, 0.01, 0.02, 0.03, 0.04]
const sleeve = [
  { joint: 0, point: [0.1, 0, 0], weight: 0.25 },
  { joint: 1, point: [-0.1, 0, 0], weight: 0.75 },
]
const poses = [0, 0.4, 0.8, 0.4, 0].map(angle => [
  { p: [0, 0, 0], q: [0, 0, 0, 1] },
  { p: [0.2, 0, 0], q: [0, 0, Math.sin(angle/2), Math.cos(angle/2)] },
])
const skin = skinErrors([-1, 0], [sleeve], time, poses)
const limits = [0.002] // metres per probe, chosen for this example
const ratio = (i, a, b) => Math.max(...skin.errors(i, a, b).map((d,j) => d/limits[j]))
const keys = retainKeys(time.length, time.length, ratio, [], 0.6)
console.assert(ratio(2, 0, 4) > 20 && keys.join() === '0,2,4')
console.assert(skin.markers(1, 0, 2) < 1e-8)
```

Pin mandatory samples with the fourth argument to `retainKeys`. A stop ratio below one leaves margin for other errors. A strict key budget can stop the search early. Recompute the error on fresh subframes from the actual file, separately on rigid and weighted points. Refit if needed. The helper uses local translation, shortest-path spherical interpolation and linear skinning. It does not model scale, shear, dual quaternions, morphs, cubic splines, constraints or a retargeting pass. Measure those in the receiving runtime. See [rigid clips](keys.md) and [clearance](clearance.md).

## Cover the space between landmarks

A passing blade tip and glove can still leave a coat flapping several millimetres away. For a low-cost screen over a whole linear skin, give [skinBounds](../scripts/keys.mjs) every bind vertex, including accessories and low-weight influences. For each vertex pass `{ influences, tolerance }` with the influence format above. Keep markers at the important contacts for independent import checks.

```js
import { skinBounds, skinErrors } from './scripts/keys.mjs'

const rest = { p:[0,0,0], q:[0,0,0,1] }
const verts = [[-0.1,0,0.04], [0.1,0.2,-0.04], [0,0.12,0]].map(point => ({
  tolerance: 0.002, influences: [{ joint:0, point, weight:1 }]
}))
const boxes = skinBounds(verts)
const corners = boxes.flatMap(b => b.corners)
const limits = boxes.flatMap(b => b.corners.map(() => b.tolerance))
const check = skinErrors([-1], corners, [0,1,2],
  [[rest], [{ ...rest, p:[0.003,0,0] }], [rest]])
const ratio = (i,a,b) => Math.max(...check.errors(i,a,b).map((d,k) => d/limits[k]))
console.assert(corners.length === 8 && ratio(1,0,2) > 1.49)
```

A joint's box encloses every point it affects in that joint's bind space. It gets the strictest tolerance of those points. Every point inside is a weighted average of the corners. At **one time**, a difference of two affine transforms preserves that average. Its length is at most the largest corner displacement. Skin blending takes another weighted average. This bound requires identical bind points and identical, normalized, nonnegative weights. Use a safety margin for conversion and verify the final file. A thin shape or a distant low-weight influence can make a box unnecessarily expensive. A large error at an empty corner does not establish a visible error. Check the nearby vertices before spending more keys.

Re-evaluate **between** the probe times. In the [court test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/skin.md), doubling the sample grid caught an excursion hidden between adjacent samples. For large assets process windows with shared endpoints and pinned contacts. Report the remaining worst times and locations.

## Check a resampled skeleton in Godot

In the [paired exchange](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/skin.md), Godot 4.8's [runtime importer](https://docs.godotengine.org/en/stable/classes/class_gltfdocument.html) produced 200 keys on the first track at 30 Hz. The source had 646 unevenly spaced keys. Even a uniform 120 Hz import of that particular motion missed a point on the sword by 36 mm between ticks. Try the engine's normal import settings first and measure how many keys you need.

For a trusted, validated glTF with a matching skeleton, [skin_tracks.gd](../scripts/skin_tracks.gd) builds a **separate** [Animation](https://docs.godotengine.org/en/stable/classes/class_animation.html) using the existing track paths and the original key times. Copy the helper to `res://scripts/`. Use the [GLTFState](https://docs.godotengine.org/en/stable/classes/class_gltfstate.html) from the same call to `generate_scene(state, 30.0, false, true)`. Give the function the imported animation name and the corresponding zero-based glTF animation index. Keep the scene alive.

```gdscript
const SkinTracks = preload("res://scripts/skin_tracks.gd")

func with_source_keys(state: GLTFState, player: AnimationPlayer,
        clip: StringName, index: int, alias: StringName) -> Animation:
    if not player.has_animation(clip) or player.has_animation(alias):
        return null
    var library := player.get_animation_library("")
    if not library:
        return null
    var exact := SkinTracks.restore(state, player.get_animation(clip), index)
    if not exact or library.add_animation(alias, exact) != OK:
        return null
    return exact
```

Use an unscaled metre rig without retargeting. Each channel must have a matching enabled bone track, unique unchanged bone names, first time zero, tightly packed float data and `LINEAR` translations or rotations. Skip files with scale channels, sparse accessors, compressed views or other target types. The helper rejects unsupported tracks and compares the initial pose. This is not a file validator or proof of equivalent transforms. If the result is null, keep the original and inspect the mapping. Prefer a tested conversion in your asset pipeline over parsing a glTF on every scene change.

Play the alias with zero blend. Immediately seek to a known pose with `player.seek(seconds, true, true)`, then check normal playback. Validate constraints, root motion, contacts and event handling separately. A continuous clip can approach a pose where a game snaps instantly. Preserve gameplay decisions on the [simulation clock](replay.md).
