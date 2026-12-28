# How much can a guard see?

Pick the signal that matters to the design. The fraction of a silhouette exposed, a recognizable face, a glowing clue, light reaching a sensor and a legal line of fire can be five different tests. Write which one should trigger suspicion and which can end an attempt.

## Put a picture next to a decision

Start with three views. Expose just the head above low cover, a thin slice of the torso beside a doorway and several strips through a grate. Include a fully hidden and a fully clear frame. Repeat at the closest and farthest playable distances.

1. Draw the guard eye, field angle and occluder query. Check layer masks, origins inside colliders, one-sided surfaces, trigger volumes, skinning time and the actor's own equipment. Test in the physics pose used by the decision.
2. For an area rule, render the target alone and with the scene depth-tested from the **same eye**. Count unique visible target pixels divided by target-alone pixels. Keep the projection, near plane, cutouts, pose, viewport and sample convention fixed. Decide whether a field-of-view cut belongs in the denominator. A fully clipped or zero-pixel target needs an explicit outcome. Check a second resolution and grazing edges. Avoid synchronous GPU readback in the game loop.
3. Overlay each sampled point and the first obstruction. Count unblocked samples and display the fraction beside the area measurement. A box grid can put probes in empty space. Several points aligned in one row can all disappear behind the same bar.
4. Repeat on another angle, stance, cover spacing and target shape. Compare absolute error, bias, full misses, false alerts and flicker. Measure query count and CPU time separately. A perfect static average can hide a one-frame jump at a view switch.

### Choose surface points offline

For a rigid prop, capture its unobstructed silhouette in a fixed pose. Store a boolean or 0/1 array `mask` of shape H × W and the first hit's **target-local** coordinates in a floating array `local` of shape H × W × 3. Do not include the cover. An object ID pass and an unprojected depth buffer can supply these arrays. Use the same row convention in both.

```sh
python scripts/sight.py front.npz --side 3
```

Save the two arrays under those names with NumPy. The tool divides the target pixels into equal populations along rows and then columns. It returns one actual surface point near each group's mean and the source pixel in column, row order. Transform each point into world space and query from the eye to that point, testing only relevant blockers. Repeat at a few different view directions if the front transfers poorly. Storing target-local points is suitable for a rigid pose. A moving character needs skinning, bone-relative samples or representative animated poses.

Watch for a jump when changing stored views. Compare staggered positions within the silhouette and a blend of **two visibility estimates** at the cost of two sets of queries. Check the final alert again under motion. Interpolating the actual point locations can invent a position between the arms or inside a gap.

## Make the last tick count

Choose a full-exposure time, a cooling rule and what the player can still do. Give advance warning through posture and a second channel such as a distinct icon, caption or sound. Log the values that fill the meter and the tick of the irreversible action. A warning can reflect suspicion after losing sight. A penalty that requires direct sight needs fresh evidence.

[Exposure](../scripts/exposure.mjs) is one example. It advances on a fixed clock. Each call to the supplied function tests one of nine current sight points. Half visibility raises suspicion slowly, a third holds it and less cools it. The first detection latches until reset. Use `detected` for a one-shot transition, `alert` for the latch and `level` for the current charge.

```js
import { Exposure } from './scripts/exposure.mjs'
const watch = new Exposure({ fullTicks: 36, period: 12, phase: 2, confirm: true })
let first = null
for (let t = 0; t < 144; t++) {
  const doorMoved = t === 37 || t === 72
  const result = watch.step(t, () => t >= 37 && t < 72, doorMoved)
  if (result.detected) first = t
}
console.assert(first === null)
```

At 120 Hz this example sees a full target for 35 ticks, one short of the requirement. Change both occurrences of 72 to 73. The first alert should then occur at tick 72. In a game, replace the constant response with the current obstruction test for index `i`. Reset the meter on a new encounter with `watch.reset(firstTick)`. Keep simulation time paused while the game is paused.

- **Scheduled.** `period` is the number of ticks for a full refresh. `phase` selects the offset. `stagger: true` splits checks into three groups and needs a multiple of three or a period of one. It combines points of different ages. Try it while turning quickly.
- **Confirm.** Before a first detection, refresh any stale points on the proposed tick and recompute that tick once. It can prevent a late alert behind cover. It cannot repair evidence missed earlier. Budget for up to nine calls on the same step. `queries` counts actual calls and `extra` counts calls above the regular schedule.
- **World event.** Pass `true` as the third argument on an allowed change such as a shutter opening. This only asks for a new observation. Never use the hidden target's true visibility as the notification. A refresh can improve timing while increasing false alerts through partial cover. Test a delayed notification and many observers reacting together.

Keep the render overlay, input, world update, sensor, meter, [memory](actors.md), transition and UI on a common tick. Shift an identical peek by every phase of the sensing period. Count first detections after complete concealment separately from extra alerts on attempts the rule would never detect. Measure missed alerts and timing on shared detections. Run a full sprint through cover, a slow lean, two peeks separated by a pause, a door opening off-camera and a reset just before detection.

## Test two ways across the same room

Suppose creeping reduces noise but a player keeps getting caught. Start by defining a clean finish. It could be reaching a door, bringing a companion through it and escaping without an alarm. Keep the route policy explicit. Waiting for a gap and walking straight to the door are different policies.

1. Pick two or more routes and record the full approach. Cover an easy route and a shortcut. Log movement, world changes, sound events, observer state, peak evidence and first terminal tick. If the observer can physically stop the player, distinguish a fixed recording from a live replay.
2. **Run** at the normal speed. **Silence** only the guard reports for the same run. Keep foot placement, opening times and the patrol's starting state fixed. Muting the speakers will usually have no effect. Recompute the guard's decisions after the intervention.
3. **Creep** with the real control. Compare with Silence. The slower policy can put a turn, footstep or action on another side of a patrol pass. Compare by route leg and outcome. A difference in elapsed ticks alone does not show why.
4. Repeat from several phases of the same patrol, resetting memory. Move all guards by the same elapsed time to preserve their coordination. If the game actually starts partway through a chase, capture a matched history instead of emptying it. For a random search, hold independent seeds per observer and record divergent decisions.
5. Count both-pass, only-A, only-B and both-fail for each pair. Inspect a change in **each** direction. Find the first differing observation, the first change of heading and the next opportunity to see. Check that the routes actually exercise the advertised mechanic. Thousands of sound arrivals might all be direct.

In the [desk test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/hunt.md), deleting reports saved 74 trips but lost 35 others. One early noise moved a beam off a later crossing. Describe a quiet control by what it changes. Give the player a readable warning and a way to observe the response. Scripted outcomes cannot measure perceived risk or tell you whether people understood the cue.

## Related reading

See [identification certainty](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter04_Vision_Zones_and_Object_Identification_Certainty.pdf), [multiple visibility checks](https://gamedev.stackexchange.com/questions/179532/how-to-make-ai-detect-a-target-behind-a-wall-who-is-only-partially-exposed), [projected coverage](https://sergeigrigorev.com/pages/visibility-system.html), [Unreal sight callbacks](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/AIModule/IAISightTargetInterface/CanBeSeenFrom?lang=en-US), [Three.js sidedness](https://threejs.org/docs/pages/Raycaster) and [a Japanese development note on stealth](https://note.com/hamachi_software/n/n65c3ebcb7c17).
