# A test of object identity during narration

Design written before running the fixture. This is a software test. It has no participants, recordings or measured device latencies. The observations that motivated it are [outside accounts and research](signals.md). The [comparison with the collection](overlap.md) explains the choice.

A thermal display has columns B and D and rows 4 and 7. Each gauge is cold or warm. The editor wants the player to inspect any gauge in a grid or a cutaway of the machine. Keep both the world and the visible label stable for the duration of a visit. Inspect the same set of eight possible labels in both parts of the experiment.

## Two different obligations

1. **Origin.** Does output for this visit come from the right request? A packet can arrive twice. A user can also request the identical words twice.
2. **Meaning.** Once the right packet plays, does its completed prefix distinguish the current object and value from every alternative?

Vary one obligation at a time. The first test uses perfectly distinct words. The second assumes correct delivery. Both measure completed symbolic units. A unit is an arbitrary part of a schedule. There is no mapping to seconds, syllables or a person's reading speed.

## Compare five callback rules

An earlier request for one gauge is outstanding. The player goes elsewhere and inspects a gauge at time 0. All prior playback stops at 0. Only a late **reply** can bring the old visit back. Use a single output channel. An accepted callback immediately replaces playback. Rejected callbacks have no effect. A response can finish exactly at a boundary. At equal timestamps process callbacks in request order, so the newer one gets the last word.

| Request | Visit | Callback |
| --- | --- | --- |
| 1, former selection | Earlier | Absent or once at any integer from 0 through 16 |
| 2, current selection | Current | At 0, 2 or 4. Receive no duplicate, a duplicate 3 units later or a duplicate at 22. |
| 3, deliberate replay | Current | At 20, immediately upon request. The words are identical to request 2. |

Cross every previous label with every current label. The same object can return with its previous value or a changed value. Run all five rules on every schedule.

| Rule | Accept a callback when… |
| --- | --- |
| Arrival | It arrives. |
| Object | Its address matches the current gauge. |
| Visit | It belongs to the current visit. |
| Same words | It belongs to this visit and differs from the last accepted text during this visit. |
| Request | It belongs to the most recent request issued in this visit and has not yet been accepted. |

Use the order column, row, value, role. Durations are 1, 1, 2 and 3 units respectively. Thus all of the first three tokens have finished at offset 4. They suffice to name both the gauge and its value. The full label takes 7 units.

- For each integer probe from 1 through 16, score whether request 2 has delivered all three tokens together at least once. Count it even if displaced afterward. Keep obsolete output as an independent measure.
- Before replay, count schedules in which an old reply completes all three tokens with a different address or value. Also count the subset with the **same address and different value**. A repeated delivery of identical data can waste time without triggering this error.
- At 32 check if the deliberate replay completed all four tokens. Compare with a weaker test that credits the same full text from any delivery beginning at or after 20. Move a duplicate through every integer from 1 through 32 in a separate control with no old reply and an immediate current reply.
- Keep the individual counts. Probe times within one schedule are related. Equal weighting defines a stress test, with no estimate of real event frequencies.

A useful guard should reject a reply from a former visit, avoid restarting on a duplicate and preserve the deliberate replay. If a simple object comparison does all three, there is no case here for extra state. If a guard only works by silencing all repeats, it fails.

## Compare the words that get through

Keep the three current response times and the sixteen probes. With the request guard, every former label, delayed callback and duplicate choice gives the same current prefix for a given current label and timing. Check that reduction in the delivery test.

Compare two orders after the address, role then value and value then role. Compare a short letter of duration 1 against an optional spoken word of duration 3, Birch for B and Drift for D. Hold all other durations constant. Sweep the word duration from 1 through 5 as a sensitivity check.

1. At each probe keep only tokens completed since the current response. No partial word, external landmark, prior knowledge or inferred intent is available to this observer.
2. Group candidate labels by the resulting tuple of words. Count a uniquely identified object if the group contains one distinct object. Count a uniquely identified pair if one object with one value remains.
3. Compare the intact transcript with an artificial loss that maps the short letters B and D to the same symbol. As a negative control, merge the row numbers instead. The word alias changes only the column.
4. Challenge the order by adding a second object at each address, a valve. A gauge and a valve can both be warm. Repeat the intact comparison with all sixteen labels. The role now identifies part of the object.

A label that makes the first distinguishing token arrive earlier might delay a different identifying field. Test both kinds of identification. The imposed collisions are exact transformations of text. They say nothing about how often a particular reader, voice or listener would confuse the words.
