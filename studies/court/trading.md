# The earliest visible reply

The first browser rehearsal failed as soon as the player did what the screen said. The input driver pressed Cut after seeing the parry. The game logged the parry on tick 183 and the key on 184. The actors stayed still for six more ticks after contact. The earliest legal counter was on tick 199. Fifteen ticks of waiting exceeded our real-age ceiling of fourteen. The press vanished.

**Fix.** Let the counter start after nine action ticks of recovery. Keep the old closing tick, hold, animation and queue limits. A press immediately after contact now waits fourteen ticks. One on the same tick as contact still expires. This particular fight consumes input *before* resolving a contact on that tick. Other games may let the player read an event earlier or later.

## Trace it through damage

Run `node studies/court/trading.mjs`. The 336 exchanges include the game’s motion, two moving swords, body test, animation clocks, command slot and damage rules. Start from the same parry. Insert one Cut press at every offset from −6 to +35, one run per integer tick. Reconstruct deadlines independently, verify which command the hero performs and count the resulting hits. Here are the two recoveries, with all other rules held fixed. Each cell shows the first and last offsets that produce a special counter, inclusive. The discard rule leaves a hole.

| Queue | Ten ticks | Nine ticks | Longest wait with nine |
| --- | --- | --- | ---: |
| Wall age | 6 to 27 | 5 to 27 | 10 |
| Action age | 0 to 27 | −1 to 27 | 16 |
| Discard during the remaining hold | 0 and 6 to 27 | −1 to 0 and 6 to 27 | 16 |
| Bounded action age | 2 to 27 | 1 to 27 | 14 |

Every accepted special counter scored in this starting position. All eight later presses (+28 to +35) initiated a regular attack. A queued press can survive a discard rule if it arrived before the hold. A press on offset +6 sees zero remaining hold after advancing the game clock, though that tick still has no change in action age.

The test also plays a complete win, a passive loss, five interruptions and conflicting presses. It checks the count of damaging hits and that input after the result cannot modify it. A win in a script says little about comfort. A single extra action tick changes this case by 8⅓ ms at full speed, more when playing slowly. A different range, attack, presentation or counter animation can change the outcome.

See [the wider clock experiment](tempo.md) and [the portable guide](../../skills/realism-lab/references/feedback.md).
