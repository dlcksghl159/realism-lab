# A noise with a direction

Start with a player decision. Turn to a threat, locate a machine, investigate a missing patrol or tell which station needs help. Write down what the player, guard and debug view may each learn. Use a shared observation clock. Keep direction, audibility, point of investigation and mix level separate.

## Check that the level allows the effect

On a small map, sample valid **source centres** after accounting for the actor radius, walls and areas the player can reach. Check the actual noise action on the surface under each centre. Split results into outside straight-line range, close enough in a straight line but too far by the path, direct arrivals and turns. Retain one example near each boundary. Run the most informative pairs in play, including cooldown and sleeping guards. On a large map, use navigation samples and add points beside corners and material boundaries. Distinguish clear placement from reachability.

In the [watchmaker's game](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/bell.md) the player could stand behind a book, but the loud floor ended before the first useful bend. A grid of 79,972 clear centres produced no bent footstep reports. The same grid and listener pair produced 20,602 bent arrivals for a longer-range bell. Look at the available sources before changing the distance model or mixer.

## Pick the route

| Situation | Try | Check |
| --- | --- | --- |
| One room, clear path | Distance, facing and a surface cue | A short clear sound on either side of a range boundary |
| Footstep behind a partition | A range budget along open paths, with a cue at the listener's first visible turn | Two hidden positions that lead to the same turn |
| Thin wall, glass or a floor above | An authored transmission rule or measured acoustic settings | Does a sound get through even when a body cannot? |
| Machinery heard through two doors | Stable opening IDs, a switching margin and immediate revocation on closure | Slow crossing, jitter at the tie, sudden seal and reopening |
| Large changing level | Authored room connections, a validated cache or the engine's spatial audio system | Door version, listener floor, work at a crowd peak and fallback for a missing link |

For an event, take the position when it happens. Give an investigating agent a copy of the measured point, timestamp and encounter. Avoid handing that agent a live emitter reference. Save a different record for the audio renderer if it needs energy, path length or a reflection. A point on a solid corner needs a reachable **stand-off** position before it becomes a movement goal. Test the full body path and sight from the arrival pose. A path that sound can take may have no navigable width.

## Try a small floor

[hearing.mjs](../scripts/hearing.mjs) uses only JavaScript. Use one horizontal XZ plane. Each box is `[minX, minZ, maxX, maxZ]`. Use integer coordinates in the same unit within ±10 million. Separate solid rectangles by positive space. Solids can meet the outer boundary. Keep endpoints strictly inside the floor and off solids. A ray may graze an edge.

```js
import { hearingFloor, direction } from './scripts/hearing.mjs'
import { Track } from './scripts/track.mjs'

const observer = [20, 50]
const ear = hearingFloor([0, 0, 100, 100], [[40, 0, 60, 65]]).listen(observer)
const point = [80, 50]
console.assert(ear.hear(point, 69) === null)
const sound = ear.hear(point, 70)
console.assert(!sound.direct && sound.point.join() === '40,65')
const cue = { kind: 'noise', id: 1, round: 0, at: 5, point: sound.point }
const memory = new Track({ sight: 60, noise: 20 })
const action = memory.step(5, 0, [cue])
const hint = direction(observer, [1, 0], action.goal)
console.assert(action.mode === 'investigate' && hint.sector === 'ahead-right')
console.assert(Math.abs(hint.pan - 0.6) < 0.00001)
```

The direct distance is 60. The path costs 25 + 20 + 25. Only `hear` gives a game-facing report. `path` returns the entire polyline for debugging, including the secret. Make a new listener tree on movement and a new floor and tree on geometry changes. The floor checks all corner pairs against the solids. A listener tree uses a dense shortest-path scan. Keep this reference small. Measure construction, movement and event costs separately before putting it on every actor. It models no delay, diffraction loss, reverb or transmission.

## Keep a loop stable

Use a current candidate per distinct arrival, for example from a room graph or independently solved corridors. Remove closed, inaudible and wrong-scene options **before** choosing. Keep one key per receiver and continuous emitter. Track the latest direction along that path even when the key stays the same. Reset on silence, replacement or restart.

```js
import { chooseArrival } from './scripts/hearing.mjs'
const routes = [{key: 'north', length: 6130}, {key: 'south', length: 6100}]
const active = chooseArrival(routes, 'north', 50)
console.assert(active === 'north')
console.assert(chooseArrival([routes[1]], active, 50) === 'south')
console.assert(chooseArrival([], 'south', 50) === null)
```

An excessive margin can keep a door forever. Sweep past the tie in both directions and measure switches, wrong directions and time to settle. A caption can stay on a valid opening while audio crossfades. A continuously rotated arrow can point into the wall between the openings. Check the ray from the actual camera. A one-shot event needs no previous opening.

## Check a moving source

For a lure, thrown object or player-made noise, [separate placement time and position](actors.md#does-a-distraction-help). Test a preview at the range limit, then inspect the point actually sampled after movement. Use a distance budget to describe reach. Show delivery separately after any state or priority gate.

## Advance twice into silence

Use a line with a bell, a line with two footsteps and a line with **no new effect**. Keep the room tone running. Tap twice before the second foot lands. Listen to [The night bell](https://dlcksghl159.github.io/realism-lab/line-audio/) with sound enabled or inspect the silent timeline. Replacing the previous effect on play cannot clean up a line that advances to silence.

Give each visit its own identity. End its ownership on every accepted advance. Cancel playing and scheduled sources, reject delayed loads for a departed visit and check the individual playback before delayed cleanup touches a reused slot. Return to the same line while the old load is outstanding. The script line number can match twice. Keep rain and room tails under their own intended owner.

If a soft cut is needed, ramp only the outgoing signal. Place a fresh sharp cue next to it and compare its onset and peak with an isolated render. One fade on a shared bus can change both. Test at the actual mix rate. Our [offline renders and interrupted runs](https://github.com/dlcksghl159/realism-lab/tree/main/studies/line-audio/) can locate leaked samples. They cannot establish what a listener detects on a particular speaker.

## Hear the other destination

A route cue guides the player to boarding. They still need to know which side chute accepts mail before turning into a one-way lane. Test this optional trip even if the route to boarding and every individual sound work.

1. At the decision point put a public service sign straight ahead and closer than either exit. Keep that sign and the boarding guide fixed. Place the mail sign left, right and nowhere. Can the player request enough information to distinguish all three? Keep the information the game intends to conceal out of every result.
2. Count safe steps to either side **and back** before the choice becomes irreversible. Repeat with no room to explore. Walk down the wrong side, turn around, and verify that a cue already heard once still works on the return. A missed return can coexist with a correct final choice.
3. Add a second floor. Put the lower sign 5 units across, the upper one 3 across and 4 up. Both are 5 units away. Step toward them once. The distances are now 4 and about 4.47. Try speaking both as 4. Check what happens if the sorter rounds them before ordering the list. Keep a way to inspect another result and include the level on each one where it matters.
4. Replay the same inputs with speech, a visual list and the intended local signals separately. Check for interruptions and overlapping cues with players. Count commands and unresolved cases before asking about the burden of listening. A complete inventory may reveal a secret or bury the useful reply.

In [the ferry depot](https://github.com/dlcksghl159/realism-lab/tree/main/studies/sound-path/) a full list retained a clue in its exact order. Rounding early lost that clue. A search for just the nearest mail sign omitted the comparison altogether. Even a correct floor label on that single result left some layouts indistinguishable. These are command traces, with no human results.

## Render and caption

- For the guard, project from the agent's ear and facing. For a player-facing cue, choose the character or camera listener deliberately. `direction(listener, forwardXZ, measuredPoint)` assumes +Y up, so facing +X puts +Z to the right. A camera facing −Z has +X on the right. Convert units, axes and handedness at the boundary. Handle a vertical camera by choosing a stable horizontal heading.
- Keep content and direction together, for example “Knock · ahead right”. Localize the tokens. Show essential sounds through a visible action, text, shape or haptic cue. Let the user change size, contrast and prompt duration. Decide how much location precision is intended. For a hidden actor, use the agreed apparent direction. Check two simultaneous cues, interruptions, a rapidly turning camera and a full run with audio off.
- [pan.mjs](../scripts/pan.mjs) routes one mono buffer through a Web Audio stereo panner. Call `playMono(ctx, monoBuffer, {pan: hint.pan, gain: 0.2, centered: false})` from an unlocked context. Connect to an effects bus if present. Zero gain returns null. Keep captions and AI independent of device availability, user volume and voice stealing. Bound polyphony and check combined peaks. End or detach queued sounds on restart.
- Equal-power stereo panning alone gives the same gains for matching lateral offsets in front and behind. Check the label and both output channels. If front and back matter, test spatial rendering and a visible cue from the actual play seat. Include speaker, headphone, mono and muted checks with people. Offline sample agreement cannot establish comprehension.

[See the door, movement and output tests](https://github.com/dlcksghl159/realism-lab/tree/main/studies/echo) · [Fork two hidden routes](actors.md#fork-a-recording) · [Handle a late navigation reply](path.md)
