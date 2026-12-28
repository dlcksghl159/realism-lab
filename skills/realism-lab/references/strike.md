# The right target takes damage twice

Trace **one activation**. Give it a fresh identity on each intentional beat of a multi-hit move. Save its opening and cancellation, actors and parts, shape entries and exits, guard changes, committed events and recovery. Keep the same target ID for the hand, helmet and torso. A reused pooled enemy needs a new lifetime ID.

First inspect which clock owns the decision. A physics overlap, an animation notification and the time a hit effect appears can be three different observations. Record the simulation tick and substep before dispatch. Resolve first, apply consequences once, and derive the hit flash, sound and camera reaction from the same event ID. If the contact changes a later path in the slice, simulate to the event and recompute the affected motion.

## Pick a rule

This example allows a cleaving attack. It clips the move and each target's vulnerability to `[start, end)`. A cancellation excludes that instant. A target already overlapping at opening can be hit then. Damage happens once per actor. A hit actor cannot later parry the same move. A wall or parry stops the strike. Previous damage stands.

Order by time. On exact ties, wall wins, then parry, then body, then the lowest actor and part IDs. Change these rules to suit the design. For a projectile that stops on the first enemy, stop when consuming the first actor. For a team game with simultaneous trades, batch separate attacks against a shared snapshot and test both processing orders.

## When you can query the motion

[JavaScript](../scripts/strike.mjs) accepts a first-contact query for each candidate. The query receives the already clipped interval and must include any overlap at its start. Use the same time units for the query and the activation. The [rotating capsule](impact.md#trace-the-active-span) uses phase from 0 to 1. The example translates the attacker one metre and opens damage after it has already touched the target.

```js
import { swing } from './scripts/swing.mjs'
import { strike } from './scripts/strike.mjs'

const a = [0, 0, 0], b = [1, 0, 0]
const motion = swing({
  blade: { a, b: a, radius: 0.1 },
  target: { a: b, b, radius: 0.1 },
  hub: a, axis: [0,1,0], move: b, turn: 0
})
const candidates = [1,0].map(part => ({
  kind: 'body', actor: 7, part, trace: motion.trace
}))
const first = strike({start: 0.85, end: 0.9, candidates})
console.assert(first.state === 'through' && first.events.length === 1)
console.assert(first.events[0].at === 0.85 && first.events[0].part === 0)
const next = strike({start: 0.9, end: 1, candidates, spent: first.spent})
console.assert(next.events.length === 0)
```

Use `kind` of `wall`, `parry` or `body`. Optional `start` and `end` on a candidate restrict eligibility. Optional `cancel` on the strike shortens the slice. Queries must be free of side effects. Return ${state:'clear'}`, or `hit` or `uncertain` with a two-element `window` containing the earliest possible contact. A hit has an actual overlap at the high time. Use `precise:false` to require refinement.

- `through` permits the next slice. Carry `spent` into it, preserving IDs. `stopped` ends this attack.
- `uncertain` exposes an unresolved bracket, unconfirmed overlap, ambiguous order or contact straddling an exclusive end. The returned events are a safe prefix under the supplied motion. Refine from the **original** input and ledger before committing effects. Avoid dispatching the prefix twice.
- A hit's `at` is the confirmed time. Its `window` measures timing uncertainty. The target may have left almost immediately afterward. Never feed that window to a reader that expects occupied spans.

## When guard changes only the response

If the same shape remains vulnerable until a guard opens and that guard persists, query the full contact once. Compare the bracket to the guard opening. If the shield physically moves or its reach changes, split the motion and use distinct shapes.

```js
import { guard } from './scripts/strike.mjs'

// Milliseconds. The body and guard share the very same shape.
const contact = {state: 'hit', window: [92.9170, 92.9172]}
console.assert(guard(contact, 110).state === 'body')
console.assert(guard(contact, 90).state === 'parry')
console.assert(guard(contact, 92.9171).state === 'uncertain')
const narrow = guard(contact, 92.9171, 0.001)
console.assert(narrow.state === 'parry' && narrow.tie)
```

The last argument explicitly grants the defender a tie on a confirmed bracket no wider than that limit. It defaults to zero. A wide bracket first needs a smaller step or a tighter trace. A tie grant can favor a slightly late guard. Log that separately from a deliberate input grace period. If a local game resolves only in whole ticks, define simultaneous events at that clock and avoid claiming finer precision.

## When you already know the occupied ticks

Use the integer readers below for a fixed-tick game or an authoritative recording. Each span supplies **kind, actor, part, enter, leave, eligible from, eligible until**. It is safe to provide one span per crossing. Clip the step to the activation and any cancellation. All values are nonnegative integers through 2,147,483,647. Process chronological slices, including any needed gaps. Preserve the ledger until the move stops or ends. Check the boolean result before using the output. Rejected calls keep the previous output intact.

In these examples two parts touch at tick 12. Vulnerability starts at 14. The ledger emits one body hit at 14 on part 0. The second step contains the same occupied parts and deals no damage.

### Godot

Copy [strike_ledger.gd](../scripts/strike_ledger.gd) into `res://scripts/`. `Vector4i` represents tick, kind, actor and part. Tie this call to simulation ticks. An overlap list read between physics steps may still describe the last step.

```gdscript
extends RefCounted
const Book = preload("res://scripts/strike_ledger.gd")

func two_parts() -> bool:
    var ledger = Book.new()
    var spans = [
        Book.Span.new(Book.Kind.BODY, 7, 1, 12, 20, 14, 21),
        Book.Span.new(Book.Kind.BODY, 7, 0, 12, 20, 14, 21)
    ]
    var events: Array[Vector4i] = []
    if not ledger.step(10, 16, spans, events):
        return false
    if events != [Vector4i(14, Book.Kind.BODY, 7, 0)]:
        return false
    return ledger.step(16, 22, spans, events) and events.is_empty()
```

### C#

Compile this example beside [StrikeLedger.cs](../scripts/StrikeLedger.cs). For Unity, use a component as the caller. Collect contacts from one simulation step before resolving them. Keep the ledger and event list outside the callback.

```csharp
using System.Collections.Generic;
using L = RealismLab.StrikeLedger;

public static class TwoParts
{
    public static int Main()
    {
        var ledger = new L();
        var spans = new List<L.Span> {
            new L.Span(L.Kind.Body, 7, 1, 12, 20, 14, 21),
            new L.Span(L.Kind.Body, 7, 0, 12, 20, 14, 21)
        };
        var events = new List<L.Event>();
        if (!ledger.Step(10, 16, spans, events) || events.Count != 1) return 1;
        if (events[0].At != 14 || events[0].Part != 0) return 2;
        return ledger.Step(16, 22, spans, events) && events.Count == 0 ? 0 : 3;
    }
}
```

### C++17

Use [strike_ledger.hpp](../scripts/strike_ledger.hpp) with the skill folder on the include path. In an Unreal integration, map your animation and physics timestamps to a common clock and assign stable integer IDs before entering this code.

```cpp
#include "scripts/strike_ledger.hpp"
using L = realism_lab::StrikeLedger;

int main() {
    L ledger;
    std::vector<L::Span> spans{
        {L::Kind::body, 7, 1, 12, 20, 14, 21},
        {L::Kind::body, 7, 0, 12, 20, 14, 21}
    };
    std::vector<L::Event> events;
    if (!ledger.step(10, 16, spans, events) || events.size() != 1) return 1;
    if (events[0].at != 14 || events[0].part != 0) return 2;
    return ledger.step(16, 22, spans, events) && events.empty() ? 0 : 3;
}
```

## Check the result

Reverse candidate order and advance with a different step length. Try a target already inside the move when it becomes eligible, an exact cancellation, a later wall, a second actor who parries, a repeated part, a pooled replacement and a new intentional beat. Compare event IDs and time, health, stagger, [input recovery](controls.md) and the [displayed outcome](play.md#feedback-sound-and-animation). Check allocations under the expected crowd. The readers describe local decisions. Prediction, rollback and shared authority require additional integration tests.
