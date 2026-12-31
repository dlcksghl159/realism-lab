# Did we lose a turn?

Use this for a moving platform, animation path, or scripted target that takes a shortcut, skips a stop or never returns. Keep the original clip and import settings for comparison.

## Start with three keys

Set positions at 0, 0.5 and 1 second. Give the first two positions (0, 0) and (1, 0). Change just the last one.

| End | What should happen | What to check at 0.5 s |
| --- | --- | --- |
| (2, 0) | Keep going straight | The middle position can be reconstructed from the endpoints |
| (1, 1) | Turn a corner | A shortcut reaches (0.5, 0.5) and misses the corner |
| (0, 0) | Go back | Joining the ends deletes the entire excursion |
| (1, 1.125) | Leave faster | Does a change in speed unexpectedly rescue a turn? |

Make a second test with a pause. A point can remain on the right line while arriving early. Log the position at the time the player is meant to land, fire or interact. Check the path after export, engine import and playback. A trigger crossing or occlusion can change even when the measured position error is small.

## Compare two paths in the same space

The [JavaScript helper](../scripts/linear.mjs) expects straight segments, strictly increasing times and equally sized position vectors. Use one unit. It checks both sets of key times, even if an importer adds new ones. Between those times the difference moves along a straight segment. Its length cannot exceed the larger of the two endpoint lengths. This gives the peak for those two mathematical paths up to numerical precision.

```js
import { linearPeak, thinLinear } from './scripts/linear.mjs'

const step = { times: [0, .25, .5, 1], values: [[0,0], [.5,0], [1,0], [1,1]] }
const cut = { times: [0, 1], values: [[0,0], [1,1]] }
const gap = linearPeak(step, cut)
console.assert(gap.time === .5 && gap.error > .70)
const safe = thinLinear(step, .01)
console.assert(safe.keep.join() === '0,2,3')
console.assert(linearPeak(step, safe).error === 0)
// Keep the landing key even when its position would be reproducible.
console.assert(thinLinear(step, .01, [1]).keep.length === 4)
```

`thinLinear` finds a smallest subset of the supplied keys for the chosen position tolerance. It tests possible shortcuts and follows a shortest path through valid ones. Both endpoints and optional pinned keys are required. Matching a callback time is a separate requirement. Run the search offline on short clips. Its worst case is cubic in the key count. Reserve some tolerance for numeric storage and measure the final blend in the target engine.

## In Godot

Compare the original import with a copy using the authored sample rate and the AnimationPlayer optimizer disabled. Inspect the actual key counts and pose. If the problem is in the source curve, increasing the import rate cannot recover the missing motion. On the test versions of Godot, even a tight optimizer setting could lose an equal-speed reversal. [Repeat the three-key case](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/transfer/corner.gd).

When the track count looks right, compare the keys and their effects. In [one 4.8 editor import](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/transfer/#the-editor-can-change-the-answer-again), two clips kept 25 tracks each at four settings. Only one setting preserved all the checked poses. Importing at 59 Hz lost more poses than 30 Hz in the separate runtime test while reducing the largest error. Keep both measures.

Copy [linear_track.gd](../scripts/linear_track.gd) into `res://scripts/`. Try a duplicate of a single, uncompressed position track spanning the entire clip. The helper rejects loops, easing, missing endpoints and non-linear interpolation. It returns a separate animation or `null`. Review the duplicate before using it.

```gdscript
extends RefCounted
const Linear = preload("res://scripts/linear_track.gd")

static func check_corner() -> void:
    var clip := Animation.new()
    var t := clip.add_track(Animation.TYPE_POSITION_3D)
    clip.track_set_path(t, NodePath("Platform"))
    clip.position_track_insert_key(t, 0.0, Vector3.ZERO)
    clip.position_track_insert_key(t, 0.5, Vector3.RIGHT)
    clip.position_track_insert_key(t, 1.0, Vector3.ZERO)
    var trial := Linear.reduced_copy(clip, t, 0.01)
    assert(trial != null and trial != clip)
    assert(trial.position_track_interpolate(t, 0.5) == Vector3.RIGHT)
    assert(clip.track_get_key_count(t) == 3)
```

## A rotating part needs another check

Do not apply the linear result to quaternions, eased segments, blends, compressed interpolation or a moving parent. A wheel centre stays put while its crank pin moves. Put a marker on that pin and another on its mate in the rod. Compare their projected centres on the plane of motion. Measure the entire surface separately, including the remote end of the connecting rod. Test [between keys](keys.md), [event timing](markers.md), [seams](temporal.md#close-a-loop) and [the space swept during motion](clearance.md).

In a test with an imported lift, two seven-key clips came from the same 61-key source. One missed the intended corner by 3.214 mm. The other kept the two turns at ticks 10 and 40 and missed by less than 0.000005 mm in our sweep. Check the time of each kept key. If a trigger needs its own key, pin that time explicitly. Use the [marker comparison](transfer.md) for the final playback.

[Reproduce the miniature engine and path studies](https://github.com/dlcksghl159/realism-lab/tree/main/studies/line/transfer)

## Check the nose halfway through a turn

Place a visible arrow on the child. Start the parent and child at 0°. Turn each 170° in its own plane. The final heading is 340°, equivalent to −20°. At half time the parent and child add to **170°**. A short turn between the same world endpoints puts the nose at **−10°**. Both endpoint tests pass. The arrow faces the opposite way.

Choose the intended path first. For the short world turn keep the mount and key the child to −95° halfway. For a winding motion protect the extra revolution with intermediate poses. In 3D use `inverse(parent) × desiredWorld` at each added key, with your engine’s conventions. Check both a nose and an up marker after interpolation and import. Include the first rendered frame after a sprite or clip change. Two endpoint orientations cannot encode a chosen spin on their own.

A [release-note search](https://github.com/dlcksghl159/realism-lab/blob/main/studies/forecast/joint.md) missed an orientation problem. Its follow-up tests this different mechanism on sprites and banked rigs.
