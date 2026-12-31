# A frame skipped a sound

For a footfall, puff, spark or haptic tap, first find the decision that event can change. A cosmetic puff may be coalesced. A guard transition needs an authoritative point in the simulation. A locomotion blend can have two contributing feet and only one audible contact.

## Find the earliest loss

On a failing replay record the clip or action instance, the previous and current **unwrapped** positions, playback direction, active owner, authored marker, actual delivery, request for a voice and observed result. Name the unit at each boundary. Check four counts separately.

1. The action or clip crosses a marker.
2. The animation system or game delivers it.
3. The effect is admitted by ownership, voice and cooldown rules.
4. A visible, audible or physical response occurs.

Test playback at normal and high speed and with one deliberately long update. Keep a no-stall control. If the two endpoints of the interval show different actions, identify the actual transition before trying to reconstruct what passed. A later pose alone cannot tell you whether the player crossed, reversed, teleported, scrubbed or restarted.

## Traverse an interval

Use [playhead.mjs](../scripts/playhead.mjs) for a reference in JavaScript. An engine event track may already provide what you need. Inspect its blending, seeking, substeps and loop rules first. Use one path to issue the effect in the game.

```js
import { markerTrack } from './scripts/playhead.mjs'

const feet = markerTrack(
  [{ id: 'heel-L', at: 2 }, { id: 'heel-R', at: 8 }],
  { period: 12 }
)
// From tick 7 to tick 15. Cross tick 8 on lap 0 and tick 14 on lap 1.
const startSeconds = 1, endSeconds = 1.125
const queue = []
for (const e of feet.between(7, 15)) {
  const when = startSeconds + (endSeconds - startSeconds) * e.fraction
  queue.push({ id: e.id, lap: e.lap, direction: e.direction, when })
}
console.assert(queue.length === 2)
console.assert(queue[0].id === 'heel-R' && queue[0].lap === 0 && queue[0].when === 1.015625)
console.assert(queue[1].id === 'heel-L' && queue[1].lap === 1 && queue[1].when === 1.109375)
```

- Give each marker a unique ID. For a non-looping track omit `period`. In a loop, author the seam once at zero. Use whole ticks where available. Negative laps are allowed.
- The old position is excluded, the new one included, in either direction. Ties retain author order. A stop returns nothing. A reversal exactly on a key does not fire that same key twice. Recrossing it later is a new event. Give repeated crossings their own sequence if downstream listeners deduplicate notifications.
- Use a monotone interval. Split at reversals, retiming keys and jumps in rate. The returned fraction assumes position changes linearly within each interval. For an accelerating crank, solve for the crossing on the original time curve or bracket it over small substeps and report the timing tolerance.
- Keep all laps. A wrapped value of 0.1 after 0.9 has no unique history. Split a seek, clip replacement or rejoin explicitly. Rebuild persistent states such as a lit torch from the new pose. Replaying all the intervening one-shots on load can produce a burst.
- The tool refuses nonfinite input, ambiguous precision and oversized bursts. It defaults to 4,096 events per interval. Use a smaller limit where an animation has few keys. Rebase a long-running loop to a nearby whole lap, retaining its integer offset. On an unexpected discontinuity pause and inspect its origin.

A contact window is an interval, not a collection of point events. Test a long tick spanning both ends, an interrupt while active, reversed playback and an owner that vanishes. Use [continuous contact](impact.md) and [combat rules](strike.md) for the gameplay decision. For shared UI, sound and VFX, publish the committed outcome through [one event owner](feedback.md#one-event-several-clocks).

## Decide what a late response should do

Compare a timestamp on the simulation clock to a timestamp on the output clock only after mapping them. Retain an estimate of mapping uncertainty. A correctly delivered marker can still be too late for the intended response.

| Situation | Useful first policy | Counterexample to test |
| --- | --- | --- |
| Direct response to a press | Start immediately when accepted. Prepare the source ahead of use. | The first use is slow because the clip or graph is cold. |
| Predictable mechanical cycle | Schedule a short horizon ahead against the audio clock. Tag voices with the cycle owner. | Braking cancels the future motion while a queued sound keeps playing. |
| Dense spray of cosmetic events | Preserve the actual event log. Admit a bounded subset by distance, speed and audibility. | The only audible turn indicator disappears with the decorative layer. |
| Pause, undo, skip or death | Retire pending future voices, vibration and effects. Rebuild sustained state on resume. | An old cancellation mutes the same action on a new attempt. |
| Replay scrub | Restore the pose and sustained state. Preview isolated sounds only on request. | Scrubbing past a bell backwards and forwards reissues an objective. |

Use the [hearing guide](hearing.md) for direction, occlusion and a second way of conveying a critical cue. Let players reduce vibration, disable loud repetitions and keep an alternative for important information.

## Two places share one voice

Send the same effect from each side separately, then both together. Swap their order across the repeat limit. Record accepted events, voice ownership, left and right output and what remains of the background. Global duplicate suppression can silence one side. A shared gain envelope can still move twice. Keep the gain driver running in an effect-muted control. See [the four sound controls](feedback.md#a-hit-that-nobody-played).

Ask which side changed and what happened on each. Keep both answers on one row per attempt. The same success rate on the left and right could mean “both or neither” or “only one each time.” Check on a mono route as well.

## Separate a late effect from a late input

Play one scheduled sound at a visible mark. Trigger the same effect with a tap. Keep contact, light and sound on a common recording. Log receipt and the shared cue in game time. A lead that fixes playback can leave the tap late. In [these constructed timelines](https://github.com/dlcksghl159/realism-lab/tree/main/studies/clock-routes/), adding 8 ms to sound looks identical on the recording to adding 8 ms before receipt while advancing the picture by 8 ms.

Switch routes, then return to the reference. Interpolate between reference events using actual timestamps. Check clock alignment with an independent signal near each event. Keep uncertainty bounds. A brief clock change can imitate several late stages. Repeat without switching and reverse the order before attributing a difference to the route.

## Bind to the engine

- **Unreal.** Verify the [notify](https://dev.epicgames.com/documentation/unreal-engine/animation-notifies-in-unreal-engine) type, weight, follower settings, active slot and sync leader at the transition. Confirm a queued effect and a gameplay branch separately. [Quartz](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-quartz-in-unreal-engine) can schedule future sound events. Observe the sound and the callback independently.
- **Unity.** Keep the loop count in [normalized time](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AnimatorStateInfo-normalizedTime.html). Check the originating layer and clip through a crossfade. In Timeline check [late-start and repeat settings](https://docs.unity3d.com/Packages/com.unity.timeline@1.8/api/UnityEngine.Timeline.SignalEmitter.html) separately. For [scheduled sources](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/AudioSource.PlayScheduled.html), allow for preparation and buffering.
- **Godot.** Try [advance and seek](https://docs.godotengine.org/en/stable/classes/class_animationplayer.html) on a clip with a method and sound at the same time. If the [animation tree](https://docs.godotengine.org/en/stable/classes/class_animationtree.html) owns transitions, send playback changes there. Check [audio mix and output delay](https://docs.godotengine.org/en/stable/tutorials/audio/sync_with_audio.html) on the target device.
- **Spine.** Check the outgoing track's [event threshold](https://esotericsoftware.com/spine-unity-events) during a mix. Wire up the [runtime sound response](https://esotericsoftware.com/spine-events) and test a new animation started by a listener.
- **Browser.** [Audio time](https://web.dev/articles/audio-scheduling) and the display loop can drift apart. Keep a short schedule that overlaps the expected display jitter. When available, [getOutputTimestamp](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/getOutputTimestamp) estimates the correspondence of two clocks. [Base latency](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/baseLatency) covers only part of the path. Verify end-to-end delay with a capture of the actual response.

In [the railway test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/events.md), observing the phase at the end of a 100 ms update missed 63 of 183 short cues at high speed. Tracking crossings delivered all of them. The latest still arrived 92.30 ms after its intended time in that run. No microphone, speaker or controller measurements are implied.

## Match a replay to a new camera edit

A speed ramp changes the relationship between source and output time. At one-quarter speed, an 11 ms disagreement between a visual marker and an audio marker becomes 44 ms. Find the physical event first. For water, solve for a crossing of a signed distance to the surface. For a step, check the foot relative to its support. For a flap, project tip velocity onto the downstroke axis **after** removing body motion. Record the intended artistic offset separately from the measured time.

A replay can keep its visuals at 30 or 60 fps and still schedule point events at audio resolution. For each uninterrupted interval of the edit, define `source(outputSeconds)` from the actual retiming curve. Invert it for each source cue. Don't stretch the entire audio mix with a changing clock unless that effect is intentional. Wind and room tone can run in output time. Impacts can start on the retimed contact and decay over a separately chosen duration.

```js
import { conform } from './scripts/conform.mjs'

const drops = [{ id: 'splash', at: 3.25 }]
const edit = [
  { start: 0, end: 2, source: t => 3 + (t / 2) ** 2 },
  { start: 2, end: 3, source: t => 6 - t },
]
const sounds = conform(drops, edit, 48000)
console.assert(sounds[0].time === 1 && sounds[0].sample === 48000)
console.assert(sounds[1].direction === -1 && sounds[1].sample === 132000)
```

- Supply nonoverlapping output intervals and **continuous, strictly monotone** source time within each one. Split at reversals and cuts. Leave gaps for holds. The helper checks a few probes. A narrow reversal can evade them. Check extrema analytically on a cubic or inspect the source time curve independently. Unwrap a looping source clock before solving.
- An edit includes its start and excludes its end, so the first sound of a shot belongs to the arriving clip. This differs from traversing an already active playhead. Test both sides of the cut and each reappearance of a repeated section. Decide which reverse or repeated cues to admit. For a continuous camera move, keep a continuous interval across changes of lens or tracking logic.
- Use `sample` as a zero-based index. Near an edit boundary, `limited` flags a sample kept inside the shot instead of rounded past the cut. Accumulate before limiting. Check clustered events, voice counts, peaks and stereo balance. Decode the actual deliverable and check before and after the edit. A precise index in a buffer establishes neither loudspeaker latency nor synchronization on a particular display.

Reedlight's [timing experiment](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/film/sound.md) compares presentation timestamps to audio samples and shows which cosmetic events can share one accent in the game.
