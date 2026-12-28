# Did the button tell the truth?

At the edge of the court a retreat can end exactly where it started. In a first attempt at coaching, **17 of 25** bad step prompts came from this one situation on the same route. A rule based on the direction of the stick missed the edge of the floor.

The fix was to run just the movement part of the game a few ticks ahead. This caught an important problem. It also removed some useful hints.

## Tap the button on every tick

Start the game in a known state. Let the opponent attack. On each relevant boundary, try a single down edge on the next update and follow it to a parry, an evasion or a point. Include whatever direction the player already held. For the overhead, also try simply continuing that movement with no button press.

A tick scores only if a **new** command fires and we get its intended outcome. A previous guard that works anyway can make repeated “Parry” instructions misleading. A second step can be mechanically valid and entirely unnecessary.

We used [92 keyboard paths](advice-keys.csv.gz) and two groups of 144 analog paths to devise and revise the rules. The [plan](prompts-plan.md) records the failures, including a change to the opening approach before the first analog comparison. We then tried the chosen settings on [384 more paths](advice-transfer.csv.gz). The results below are for those 384.

| Prompt | Rehearsal, worked / shown | Movement check, worked / shown | Previously successful prompts kept | Routes with a working prompt, before → after |
| --- | ---: | ---: | ---: | ---: |
| Parry | 3,516 / 7,696 | 4,370 / 4,373 | 84.8% | 148 → 154 of 192 |
| Step | 5,561 / 10,040 | 5,582 / 5,582 | **62.5%** | 165 → 174 of 192 |
| Cut | 6,230 / 10,241 | 5,424 / 5,424 | 87.1% | 110 → 101 of 127 |

These are 35,660 simulated opportunities, many consecutive ticks of the same encounter. The table pools ticks. The route column gives each route one vote. Only 127 routes reached a cut opportunity. Rehearsal used only the opponent's state. The new version stops offering commands during most of the player's own actions and checks time and distance. Only the step uses projected movement.

**Three bad parry prompts remained.** On route 20702, attempts at ages 75–77 fired but the blades missed. **Nine fewer routes had a working cut prompt.** Waiting for enough time and a comfortable range suppressed some successful edge cases. The longest uninterrupted successful run on each qualifying cut route had a lower median of 49 ticks before and 46 after. We split at changes in movement and intervening commands, even when the visible text might continue.

## The step missed a target

We aimed to keep two thirds of the old successful invitations for each action. The step kept only 3,478 of 5,561. Of the 2,083 removed, 1,768 would have avoided a hit simply by continuing the current movement. **315 lost invitations really could have helped.** The new advice also reached previously hidden opportunities.

| Rule | New step and miss | No new command | New command but hit | Escaped an otherwise incoming hit | Worse than waiting |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rehearsal | 5,561 | 3,432 | 1,047 | 2,196 | 140 |
| Shorter window | 4,081 | 0 | 30 | 2,403 | 4 |
| Directional windows | 4,640 | 0 | 33 | 2,641 | 1 |
| Project both actors | 5,582 | 0 | 0 | 2,893 | 0 |

The last two columns overlap the others. On 3,319 boundaries, a new step would prevent a hit. The movement check covered **87.2%**, above our secondary target of 80%. We kept it because it reached more useful opportunities and stopped suggesting steps that would turn a miss into a hit on these routes. It still suggested 2,689 steps on which continuing the same movement would have been enough. A truthfully labelled action may still be annoying. Test guidance on request and a version with just the attack names.

## What if the player is late?

At 120 simulation ticks per second, six extra updates are 50 ms at full speed. Shift the branch by six along the same uninterrupted recording. Keep the original label. If the tape ends, the axis changes or a different planned press intervenes, the answer is unknown.

| Movement check | Worked | Failed | Unknown |
| --- | ---: | ---: | ---: |
| Parry | 3,185 | 195 | 993 |
| Step | 4,266 | 92 | 1,224 |
| Cut | 4,836 | 192 | 396 |

An immediate success rate gives no guarantee of enough time to react. Keep the early movement and warning separate from the shorter button invitation. A slower practice speed or a stop at the decision can let players learn the choice. Check the [actual pictures and handling path](../impact/cues.md) too. Nothing here measures recognition, enjoyment or human reaction time.

## Implementation and cost

For an idle player facing an overhead at age 56–115, copy the two actors and issue the proposed step on the copies. Advance the same turns, impulses, movement limits and separation as the game. The opponent tracks up to its lock tick. At ages 123–129, transform the relative position into the opponent's coordinates. Look for clearance to either side of the blade or beyond its reach. Require the margin throughout the sampled interval. The [plan](prompts-plan.md) contains the fit and the rejected margins.

The [root preview](../../web/court/bout.js) skips rigging, footsteps, collisions with steel, action queues and rendering. The [trial](advice.mjs) uses the complete simulation to judge that estimate. We also repeat 922 of the 35,660 tap branches from the initial state to check copying. The forks share immutable records and clone the gait state. Revisit those assumptions if an effect starts writing to poses or the opponent becomes nondeterministic.

On one Ryzen 5 7500F, Node 22.17, Windows x64, the projection cost **15.09 µs per call**. The directional rule took 0.045 µs. These are medians of 12 batch means over 2,400 decision states each after five warm-up rounds, with alternating order. The local run overlapped another CPU test. This excludes reading input, constructing the state, updating the HUD and drawing a frame. Measure on the target hardware.

### Reproduce

- `npm ci` then `npm run test:prompts` rebuilds and checks the four tables and their summaries. `node studies/court/advice-cost.mjs` times a local sample.
- `python -S studies/court/advice_score.py` checks the saved data offline. The action rows give shown, worked, no new command, failed, overlap with the old successes, helped, helped but hidden, worse, routes with success, routes sampled and lower median run. The shift rows give worked, failed and unknown.
- [First analog set](advice-analog.csv.gz) · [Second analog set](advice-fresh.csv.gz) · [Prompt rules](../../web/court/coach.js) · [Scoring script](advice_score.py)
- [Run the portable probe in another game](../../skills/realism-lab/references/playtest.md#should-this-prompt-still-be-on-screen) · [Plan a lesson and a retry](../../skills/realism-lab/references/teaching.md)
