# Can this button still help?

The first rehearsal used the opponent's move alone for the large on-screen instruction. The geometry change in [the contact study](armour.md) changed actual response times. We already know the standing parry works at ages 37 to 80 and a neutral step works against the opening overhead at 65 to 108. Test the advice when moving or committed.


## Comparison

- The original rehearsal maps `crossNow` to parry, `highNow` to step and `opening` to cut.
- Compare a shorter window that accounts for the player's action, existing input, time to connect and how close the opponent is. Tune it only on the first set of routes.
- Test receipt on the very next simulation update. Branch from the same state, tap once with the current stick direction, preserve that direction and let the action play. Count the required new command **and** a parry, a missed overhead or a point in the current exchange. A block, a prior swing's point and a step with no new command do not qualify. Avoiding damage on an overhead may have worked without stepping. Count the cases where waiting would have taken a hit separately.
- Report the fraction of prompts that fail, coverage of successful taps and how long the useful continuous runs last. Hiding every button is a failure. Report the no-movement path alone as well. Shorten or withhold advice when the game cannot justify it. Keep the underlying threat cue independent.
- For delay, shift the read point along a continuous run of probes. A different planned input, movement change, end of the threat or end of the recording needs explicit treatment. Distinguish a missing probe from a failed probe. This is a model of delay. It cannot establish when a person notices a cue.


## Data split

First use keyboard directions, starts, stops and both attack types. Include successful and unsuccessful rehearsed defences. Record one row per simulation boundary during the later part of the attack and the full opening. Test branch fidelity against fresh replays. Freeze choices and then use **144 new routes**, seeds 14001 to 14144, with analog directions and changes of direction, different approach times and prior commands. Avoid presenting boundaries on a single route as independent players.

If the new rule removes more than half the failed fraction and preserves at least two thirds of the successful taps formerly prompted in each action on the new routes, start with it. If it fails, record which part broke and check any revision on another input set. A target for this comparison is not a standard for acceptable prompts.

## First rule frozen after keyboard routes

The first 92 routes gave 13,942 probes. Keep `preview` in [coach.js](../../web/court/coach.js) intact for the analog comparison. Require an empty slot. Advise a parry at 39–77 within 2.4 m and a step at 66–107 within 3 m, with a facing and stick direction limit. Require idle for both defences. For a cut allow the parry recovery too. Leave 33 ticks and stay within 2.57 m, or 2.1 m during a possible thrust.

The keyboard step cases already show trouble with the planned coverage criterion. A second step in a row can lead to a miss when standing still would also have worked. Keep that comparison. Separately count successful steps on boundaries where waiting with the stick held would take a hit. Use 80% coverage of these **across all recorded step probes** as a secondary target. Check new failures individually before selecting the shipping rule.

## Revision after the first analog set

The first analog run found a route with **no attack by tick 650**. We had allowed continued movement before the opponent started. Cap that part of the tape at 240 ticks, stand still until the opponent acts, then restore the scheduled stick. Keep every seed. Seventeen of 144 attacks began at or after 240. The keyboard set reproduced exactly. This setup tests a known attack. It cannot measure whether a player can circle indefinitely.

The first revision failed to keep two thirds of the successful step probes previously prompted. It also found only 875 of 1,184 cases where tapping avoided an otherwise incoming hit. Directions just over the forward threshold accounted for many of the missed cases. The sole bad step on screen was a late forward diagonal. The sole bad cut fell short at almost 2.57 metres.

Freeze `directed` before 144 more routes at seeds 17001–17144. Keep the parry rule, trim the maximum cut gap to 2.53 m, allow a slightly earlier retreat and give the forward diagonal a shorter window. Preserve the original coverage test and the separate 80% step check. Neither measures whether a person can use the time.

## Room to move

On seeds 17001–17144 the new directional rule covered **1,074 of 1,343** useful steps, one short of 80%. It gave 25 unsuccessful invitations to step, 17 on a single route with a back against the edge. Its overlap with formerly prompted successful steps still fell below two thirds. We need a check on intended movement.

For an idle actor and an immediate step, project both roots using the actual movement and separation code. Leave animation and detailed contact out. During attack ages 123–129, take the smallest of the distances outside a forward strip. We use the larger of the absolute lateral offset with a 4 cm blade allowance and the forward distance beyond 1.67 m. The strip approximates a dangerous area. This is not Euclidean distance to the blade.

Across the first three sets we tried 0.41, 0.43, 0.45, 0.47, 0.49, 0.51, 0.54, 0.56, 0.59 and 0.62 m for the margin. The smallest with no bad prompts on all three was 0.51 m. Freeze it with a timing guard of 56–115. Keep other actions unchanged from `directed`. Test **384 new routes at seeds 20701–21084**. Keep both step targets and disclose any loss of coverage. A successful second step may be redundant.

Record timing sensitivity at 0, 3, 6, 12 and 24 extra ticks. Split at a different action, intervening press, stick change or gap in probes. Count unknown tails separately. A prompt on one tick may never reach a displayed frame. We will not infer a reaction time from a simulation.
