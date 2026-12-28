# What the actor knows

Choose a moment the player can predict. A sentry loses sight, walks to the last doorway, checks two recesses and goes back to work. A companion follows around a pillar, waits for a lift and rejoins on the next floor. The same questions apply to a rival choosing an overtake behind a blind bend.

## Choose the rule

Separate facts shared by the cast, reports received by this agent, guesses and hidden simulation state. An omniscient race director and a fallible guard can share a world. Give each a separate contract.

| Symptom | First check |
| --- | --- |
| A guard looks straight at me behind a wall | Fork a saved run at loss of sight. Compare aim, goals and animation while observations still match. |
| I hear “all clear” while the enemy is coming for me | Trace observation, belief, action, movement, bark and subtitle on one clock. Interrupt queued presentation with the action. |
| An old distraction wins after retry | Attach encounter, source identity, observation time and delivery time to messages and delayed work. |
| A companion walks back to its old position | Draw the route origin and the agent when the reply arrives. [Check the join](path.md#receive-from-here). |
| It stands still while I move, then catches me when I stop | [Count cancellations](path.md). Keep a target moving for longer than the path delay. |

## Perception to reaction

1. **Sense.** Start at the actual eye after pose update. Use world-space points in the physics frame. Test eye inside cover, self collision, a grate, a moving door, waist-high cover, two stances and both corners. Overlay query endpoints and first hit on the recorded frame. Decide what glass, vegetation, one-way surfaces and other actors block.
2. **Identify.** Decide whether any sighting counts or recognition takes exposure. For [a meter](detection.md), log raw evidence, elapsed simulation time integrated, gain, loss and both entry and exit thresholds. Shift a brief peek across every sensor phase. Test two short glimpses separated by a gap. Report misses, false alerts and recovery time together.
3. **Remember.** Copy the measured point, sense, uncertainty, observation tick, report ID and encounter into agent-owned memory. Estimate direction from past observations. Stop a guess at an unseen choice of exits or retain several possibilities. Keep the last measured point distinguishable from the guess.
4. **Act.** Orient to the evidence, investigate its region, check likely exits and return to a task. Give the search a time or distance budget. Reconsider a cleared location once the player could be back. Relay a timestamped description to allies at the agreed delay. Check for a live transform in a shared blackboard.
5. **Communicate.** Match posture, gaze or light shape to the decision. Pair with distinct text or sound. Make sure a search marker respects the design's information limits. Test silent play, reduced motion, interruptions and what a player expects after stepping away.

A [sound heard through a doorway](hearing.md) might identify only that doorway. Give the agent the reported region or portal. A listener's volume slider need not determine AI hearing. Decide what a muted player can learn visually. See [feedback](play.md#feedback-sound-and-animation).

## Fork a recording

Fix the build, physics rate, random streams, map, clock, other actors, scripted doors and starting history. Replay without a change first. Resolve ordinary replay drift. Then change only the hidden path. Turn left behind a screen in one run and right in the other. Record decisions **after** receiving that tick's cues.

- **Isolation.** Compare route requests, aim, UI and body movement until the first different permitted observation. Exclude that tick. Keep comparing if the hidden paths rejoin. Once the evidence differs, matching cues later cannot restore the shared past.
- **Response.** Check the intended reaction time after a footstep or fresh sighting. Check expiry, loss and reset. A frozen actor can pass isolation. A matched pair may still pursue an old route after reset.

Use `python scripts/witness.py left.jsonl right.jsonl` from the installed skill folder. Supply two local UTF-8 files. The first line identifies shared controls with an inclusive tick interval. Use integer ticks without gaps, stable top-level truth and output fields, nulls for absent values and exact recorded coordinates. Choose precision before running. This example is the entire left file.

```jsonl
{"first":0,"last":2,"hz":60,"seed":42,"setup":{"build":"demo","scene":"gate","start":"A"}}
{"tick":0,"truth":{"x":0},"cues":{"seen":0},"out":{"goal":0,"mode":"track"}}
{"tick":1,"truth":{"x":-1},"cues":{},"out":{"goal":0,"mode":"search"}}
{"tick":2,"truth":{"x":-2},"cues":{"heard":-2},"out":{"goal":-2,"mode":"investigate"}}
```

For the right file flip negative numbers to positive. Tick 1 is the only hidden comparison. Tick 2 permits a change. Now change the right goal at tick 1 to 1. The report should name that field and tick. Exit status 0 means matched outputs in the tested prefix, 1 means a difference, 2 means an invalid comparison.

The checker trusts your cue producer. Verify it independently with query geometry or an authored schedule. Unsensed coordinates belong only in `truth`. Derived gaze or HUD arrows belong in `out`. Including them in `cues` can hide the divergence under test.

## One example of finite memory

Each instance follows one suspected target. Advance integer ticks and increase the round on reset. Deliver reports on the current step, stamped with observation time `at`. Accept the most recent valid report, breaking ties by sight then largest ID. Repeated IDs must identify identical observations. Clear the location at the lifetime boundary. Remember precedence so a long-lived old report cannot restore a discarded point. Use a different policy for evidence fusion or uncertain regions.

```js
import { Track } from './scripts/track.mjs'
const guard = new Track({ sight: 60, noise: 36 })
const seen = { kind: 'sight', id: 1, at: 0, round: 0, point: [1, 6] }
guard.step(0, 0, [seen])
seen.point[0] = 9
const lost = guard.step(1, 0)
console.assert(lost.mode === 'search' && lost.goal[0] === 1)
const heard = { kind: 'noise', id: 2, at: 4, round: 0, point: [-2, 3] }
console.assert(guard.step(5, 0, [heard]).mode === 'investigate')
console.assert(guard.step(40, 0).mode === 'idle')
console.assert(guard.step(41, 1, [seen]).goal === null)
```

| Local implementation | Call |
| --- | --- |
| [JavaScript](../scripts/track.mjs) | As above. Use finite XZ numbers. |
| [Godot 4.8](../scripts/track_xz.gd) | Preload the script, call `.new(60, 36)`, then `step(tick, round_id, reports)`. Supply `Vector2i(x, z)` in mm. An empty dictionary signals invalid input. |
| [C#](../scripts/TrackXZ.cs) | Instantiate `new RealismLab.TrackXZ(60, 36)`, call `Step` and read the nullable `Source`. Use fixed point X and Z. |
| [C++17](../scripts/track_xz.hpp) | Construct `realism_lab::TrackXZ(60, 36)`. Check the boolean returned by `step`. Read the output source only outside idle. |

Convert an XY floor to the chosen pair of axes at the boundary. C# and C++ are language samples. Adapt them to the project's authority, physics and lifecycle. Validate messages before using them.

## Does a distraction help?

When an ability is supposed to draw attention away, save one ordinary approach. Replay without it, once early and once late. Hold movement input, guard seed, starting pose and other tools fixed. Count a listener only after a report arrives. Log the point, first turn, next sight contact, decisions available to the player and the final outcome. Stop at termination. A capture before a bell rings is a loss without a delivered ring.

A later drop on a moving character changes the place too. Run two diagnostic replays using the early position with late delivery and the late position with early delivery. Label these as interventions. In the ordinary runs compare wins gained and wins lost against doing nothing, by route and patrol phase. Test a neighboring tick, both sides of a doorway and a simultaneous higher-priority event. A guard turning toward a lure can sweep another path on the way back.

Preview reach only if the game should disclose it. Use the actual propagation query and the position where the action will resolve. Distinguish **can hear** from **heard**, especially through invulnerability or interrupt windows. If exact ranges would spoil a hidden enemy, offer an approximate radius, a learnable response or a practice mode. Before tuning difficulty, ask people to predict the response and try a different route after a failure. [A crossed comparison and a 0.9 mm boundary](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/timing.md) · [Sound paths](hearing.md)

## Further reading

[Search after loss](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter27_Looking_for_Trouble_Making_NPCs_Search_Realistically.pdf), [visual certainty](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter04_Vision_Zones_and_Object_Identification_Certainty.pdf), [player-facing awareness](https://www.gameaipro.com/GameAIPro2/GameAIPro2_Chapter28_Modeling_Perception_and_Awareness_in_Tom_Clancy%27s_Splinter_Cell_Blacklist.pdf) and [additional channels](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103).
