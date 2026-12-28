# A swing passes through the target

Keep a replay of the earliest disagreement. On one time axis, mark the command, windup, active interval, contact, outcome, visual reaction, audible onset and next legal move. If the hit already happens on time, investigate [feedback](play.md#feedback-sound-and-animation) before changing collision.

## Decide what can hit

- Name the damaging region. A hammer head, staff, sword edge and energy trail need different shapes. Draw the shape over the actual animation. Exclude the handle if it should be safe. Make the [warning](detection.md#draw-the-warning) match the dangerous part of the motion.
- Give each attack an identity that survives animation changes. Choose whether it can hit one target, one time per target, or repeatedly with an authored interval. Key repeat suppression by target entity and attack identity. Multiple colliders may belong to one actor.
- Clip each simulation step to the live part of the move **before** sampling poses. If an attack starts and ends between two renders, process its active interval anyway. Split at hitbox changes, speed changes, turns, parry boundaries and cancellations. Separate the actual poses before and after a teleport.
- Test the starting shape for overlap. Some engine casts omit pre-existing contacts. A linear cast along the tip misses the interior of the blade. Sweeping several spaced points still leaves gaps. Enlarging all the points can make a safe dodge register as a hit.
- Resolve time before priority. Compare contact intervals for the guard, body and wall in a common clock. A body hit before a block should stay a body hit under that rule. Overlapping intervals need more precision or an explicit tie policy. Decide how exact opening and closing times behave. Never use broad-phase iteration order to decide a winner.

See [resolve one attack](strike.md) for clipped queries, repeat suppression and a defence boundary. It includes JavaScript, Godot, C# and C++ examples.

## Trace the active span

Use [swing.mjs](../scripts/swing.mjs) for a capsule turning about a fixed axis at constant angular speed. The pivot and target translate linearly. The target capsule keeps its orientation unless you supply a second rotation in JavaScript. These are narrow-phase queries for a single pair of shapes. Animation data rarely obeys this model for an entire attack. Refit shorter intervals from actual joint poses. Check points between keys and bound the error, including root motion. For curved joint paths or deforming geometry, use an appropriate continuous query or document approximation and remaining uncertainty.

```js
import { swing } from './scripts/swing.mjs'

// Metres, right-handed radians. A positive Y rotation takes +X toward -Z.
const attack = swing({
  hub: [0,1,0], axis: [0,1,0], turn: Math.PI,
  blade: { a: [0.2,0,0], b: [1.1,0,0], radius: 0.03 },
  target: { a: [0,0.5,-0.8], b: [0,1.5,-0.8], radius: 0.1 }
})
console.assert(attack.at(0).gap > 0 && attack.at(1).gap > 0)
const hit = attack.trace()
console.assert(hit.state === 'hit' && hit.precise)
console.assert(hit.contact.phase < 0.5 && hit.contact.gap <= 0)
```

`blade.a` and `blade.b` are offsets from the pivot in the initial world orientation. Target endpoints are world positions. `move` on the attack and `move` on the target are total displacement vectors, defaulting to zero. Supply a finite nonzero axis. Limit each span to one revolution. Keep positions local to the scene.

The query uses normalized phase. `trace({ start: 0.2, end: 0.6 })` includes both endpoints. Convert the returned interval to seconds using the **full** span's start and duration. For a half-open gameplay window, handle an exact end contact once, according to the owning interval. Use the body and blade points for effects only when a normal is available. If both centre lines meet, the contact normal can be undefined. Resolve the reaction from relative motion or an authored direction.

| Result | Next action |
| --- | --- |
| `clear` | No contact in the tested model. Recheck the motion fit if the render disagrees. |
| `hit` | A pose overlaps. `window` brackets possible first entry. Its upper endpoint is a measured witness. `precise` states whether the window is within the requested tolerance. |
| `uncertain` | A time span survived exclusion without a confirmed overlap. Inspect `limit`, increase the budget or refine that span. Keep this distinct from a confirmed hit. |

The default tolerance is 0.00001 of the supplied motion and the default budget is 96 sampled poses per query. `at(phase)` returns a signed gap between the capsule surfaces along with the closest pair information. A near-zero gap deserves a scale and precision check. Conservative exclusion in real arithmetic does not guarantee exact floating-point results.

## When both shapes turn

The JavaScript reader accepts `target.spin`. The **blade** endpoints are offsets from the first hub. The **target** endpoints are world positions at the start. `target.move` translates its pivot, and `target.spin.turn` rotates the endpoints about that pivot over the whole interval.

```js
import { swing } from './scripts/swing.mjs'
const rotation = Math.PI / 2
const pair = swing({
  hub: [0, 0, 0], axis: [0, 1, 0], turn: rotation,
  blade: { a: [0.4, 0, 0], b: [1, 0, 0], radius: 0.01 },
  target: {
    a: [0, 0, -0.4], b: [0, 0, -1], radius: 0.01,
    spin: { hub: [0, 0, 0], axis: [0, 1, 0], turn: -rotation }
  }
})
const hit = pair.trace()
console.assert(hit.state === 'hit' && hit.contact.phase > 0.48 && hit.contact.phase < 0.5)
```

Replay with the roles swapped. At the same time the contact points should trade places. Test a shared hub against relative angular speed. Split the path at the midpoint and compare the first interval. Keep a nearly tangent and a stationary example in the set. A resource limit can leave a possible contact unresolved.

Use the same root paths, hand rotations and grip offsets for art and collision. If you infer the shortest turn from adjacent quaternion samples, check for more than half a revolution between them. The Godot example below assumes the target only translates.

## Filter candidates in Godot

Use [swing.gd](../scripts/swing.gd) on a short list. Its setup takes the same fields, with `Vector3` or arrays. It converts its inputs to 64-bit scalars internally. Quantization that already occurred in a mesh, animation or physics transform remains. [swing_gate.gd](../scripts/swing_gate.gd) uses native `Vector3` fields to reject targets before the precise query.

```gdscript
var spec := {
    "hub": Vector3(0,1,0), "axis": Vector3.UP, "turn": PI,
    "blade": {"a": Vector3(0.2,0,0), "b": Vector3(1.1,0,0), "radius": 0.03}
}
var target := {"a": Vector3(0,0.5,-0.8), "b": Vector3(0,1.5,-0.8), "radius": 0.1}
var gate = preload("res://scripts/swing_gate.gd").new()
var query = preload("res://scripts/swing.gd").new()
var prepared: bool = gate.setup(spec, 4)
if not prepared or gate.candidate(target):
    spec.target = target
    if query.setup(spec):
        var result: Dictionary = query.trace()
        assert(result.state == "hit" and result.precise)
    else:
        push_error("Invalid attack data")
```

Run this block inside a function such as `_ready()`. Keep the scripts under `res://scripts/` or update the paths. For a crowd, prepare the gate once per attack interval. Loop over victims from the physics broad phase. Query the same span for movement of **both** sides. A target that starts outside reach may enter later. The optional second argument to `gate.setup` is zero for a reach box or 1–16 for matching time slices. A candidate still needs exact testing. Profile with expected densities. In a local test with one guaranteed target, the extra setup cost more than a direct query. Four slices helped with 32 and 128 targets.

## Prove the change

Replay a slow and a fast move at low and high frame rates. Shift the sampling clock by a quarter frame and half a frame. Include a clear endpoint pair with contact between, a miss just outside reach, an interior hit, a moving opponent, vertical separation and a guard raised mid-swing. Record false hits, misses, first contact time and any unresolved decisions. Time the whole attack including setup. Repeat with a different weapon length. Ask a player where they thought the safe edge was before showing the collision overlay.
