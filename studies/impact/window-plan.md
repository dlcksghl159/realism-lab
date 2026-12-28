# When a hit becomes a game event

Plan written after the [arc](arc.md) and [moving target](space.md) results, before computing this panel.

## What can fail

The first time a blade touches a shape, the first frame a damage command is legal, and the order of the ensuing effects can differ. The [Spike development diary](https://spikelog.blogspot.com/2020/05/entry-1-hitboxes.html) describes overlapping regions of one hit. [Sobaka Studio](https://www.unrealengine.com/tech-blog/9-monkeys-of-shaolin-developer-sobaka-studio-shares-how-to-create-a-satisfying-combat-system) describes hit volumes, directed hits, combo gates and cancel notifications as separate tools. [Crowsnest Studio](https://blog.crowsneststudio.org/posts/hitboxes/) connects recovery length and exposed space to a missed attack. These are different designs. Here we specify one rule, then try to break its implementation.

The event log depends on **which clock** delivers the notice. Unity's [trigger callbacks](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Collider.OnTriggerEnter.html) run in the simulation, normally after the FixedUpdate methods. The [Godot overlap list](https://docs.godotengine.org/en/stable/classes/class_area3d.html) changes during the physics step. [Unreal montage notifies](https://dev.epicgames.com/documentation/unreal-engine/animation-notifies-in-unreal-engine?application_version=5.9) let the author choose the cost and ordering of queued events or branching points. These references motivate tests. The study itself runs on recorded intervals and JavaScript geometry.

## Contract

One activation on a local simulation clock. It has one half-open active span. Each candidate has its own half-open span of eligibility. A cancellation immediately ends eligibility, including the instant of cancellation. At opening, an existing overlap counts. Use the earliest overlap that is legal, even if it is a second crossing or the start of a new vulnerable window.

Order by time. Only for identical timestamps, prefer wall, then parry, then body. Within one class use ascending integer actor and part IDs. A wall or a successful parry ends this activation. Damage from earlier contacts stays. Each target can respond only once to this activation, even if several parts overlap. A spent target cannot parry it later. Resolve each separately authored beat with a fresh ledger. Simultaneous trades between different attacks and network prediction are outside this rule.

If a query reports a **range for first entry**, that range is uncertainty, not the duration of contact. A query with an unknown result, a bracket crossing an exclusive end, or an ambiguous order between two relevant brackets must expose the uncertainty. Return a stable prefix if one exists. No guessed damage after an undecided outcome.

## Panel A · Rules in isolation

Generate 6,144 fixtures from Python `random.Random(315021)`. Within each group of eight use one unconstrained fixture and one fixture for each of the following stresses.

- Opening inside an overlap.
- Contact at cancellation or closing.
- Two parts of one target.
- Body then a later parry by someone else.
- Parry and body at the same instant.
- Wall and parry at the same instant.
- An early overlap followed by another when the actor is vulnerable.

Use half-open intervals on a 1,200 Hz integer clock over 256 units per fixture. Include random bystanders or blockers. The independent Python oracle enumerates every tick. At a given tick it checks all eligible shapes still overlapping, applying the contract directly. Preserve full event sequences including actor, part and time.

Feed a second implementation only clipped first-contact queries, segmented at simulation boundaries. Use (period, first offset) in clock units of **(256, 0), (50, 0), (50, 13), (20, 7), (10, 0), (10, 5), (8, 2), (5, 3)**. A zero offset places the first interior boundary at one period. Repeat with the candidate array reversed. This makes 49,152 pairs of schedules and order reversals.

Compare five versions. Unless a treatment says otherwise, use the same geometry, clipping, damage ledger and time order.

1. Deliver in callback order inside one slice.
2. Prefer walls and parries for a whole slice, then time.
3. Listen only to entries, losing an overlap already underway at first eligibility.
4. Suppress repeat hits per body part, keeping a separate parry identity.
5. Resolve as written, with clipping and time before priority.

Record per version the number of action traces different from the oracle, changed damage counts by actor, changed terminal result (kind and ID), changes after reversing the list and changes between schedules. Count a schedule once in the first three if the forward result is wrong. Count order changes over both orders and schedule changes once per fixture in the forward order. Check the intended resolver against every event in both orders. The bar is zero disagreements. No timing benchmark or claim about player preference.

## Panel B · Contact at a defence boundary

Use **all** analytic hits in the earlier arc panel with first entry at least 1 ms from both ends. Include a body query and a parry by that actor that is active from a boundary to the end. Set the boundary at entry minus 0.1 ms, entry plus 0.1 ms and exactly at entry. Split queries there. Use the analytic hit time to assign parry, body and parry respectively. Compare a frame-only body and guard at 24, 60 and 144 Hz, the continuous query and a refined pass for unresolved decisions. Keep exact equality separate. Record wrong and undecided responses, including wrong clear results. No claim of exact floating-point order at equality.

Adopt the geometric integration for separated boundaries if the refined pass has no wrong responses there. Flag exact ties for an explicit game policy. A confirmed wrong response to a separated case or an unresolved ambiguity silently promoted to damage blocks the recommendation.

Publish the fixtures and scores, with scripts to regenerate them from this directory. The applications use synthetic distributions and constructed ties. Counts describe these panels only.
