# When the quiet route gets you caught

At 1.75 s, a beetle crossing brass makes the west watcher turn. That looks like a mistake. At 8.10 s, on the far side of the same loop, the only beetle that gets caught is the one whose footfalls we removed.

## Who turns to listen?

Two fixed watch birds cast narrow beams across a 96 × 68 cm desk. Sight, hearing, memory, steering and use each have one job in [the game clock](../../web/moon/night.js).

1. Resolve movement, then check for a moon within reach. One press can wait up to 19 ticks. On acceptance the lights go out immediately, even if the legs need to finish a step before the wings open. The watch sleeps through winding and the first 1.3 s after it.
2. Turn toward the last delivered observation, or keep scanning. Test current angle and range, then open sight lines through the [cover footprints](../../web/moon/bench.json). Check a three-by-three grid attached to the shell. Four visible marks start to charge the meter. A full shell takes 1.35 s at 120 Hz. Complete concealment cools at half that rate. Only the centroid of the seen marks reaches steering.
3. Running can send a separate noise on a footfall. Test paths within 22 cm on the brass rounds and 10 cm elsewhere. Supply only a direct arrival or the first bend. A later report can divert attention. A tie goes to sight. Captures still require a full visual meter.
4. Keep sight information for 74 ticks and noise for 132. Turn on the next tick, with a rate cap. See [the actual measurements passed to the watcher](../../web/moon/dial.js). Feet, opening covers and whiskers do not enlarge the vulnerable area.

The two senses use different rules. A player needs to know both before spending a crossing waiting in the wrong place. The directions, footprints and meter are gameplay choices for this desk.

## Three versions of each trip

Follow a fixed list of destinations. Shift the patrol clock to 144 starting phases per route. Shut off the **reports** to a watcher to make a silent run. Turning down the volume would leave the simulation unchanged. Test the real quiet control separately because it also changes movement. The four paths were developed at another starting phase.

| Route | Run | Silent run | Creep | Run only vs creep | Creep only vs run |
| --- | ---: | ---: | ---: | ---: | ---: |
| West around the book | 46 | 55 | 0 | 46 | 0 |
| Across the middle | 83 | 57 | 0 | 83 | 0 |
| East first | 42 | 84 | 23 | 32 | 13 |
| North first | 0 | 14 | 3 | 0 | 3 |
| **Clean finishes in 576 starts** | **171** | **210** | **26** | **161** | **16** |

A clean finish means all three moons and the sky clock without a capture. A close call still counts. Ten starts finished under both real controls. In the other 389 neither worked. These paths do not wait for a gap, adapt to a warning or retry from a checkpoint. They measure outcomes of those policies, with no estimate of human difficulty.

| Hold the walk fixed and drop noise | Count | Inspect a change |
| --- | ---: | --- |
| Both finish | 136 | |
| Silence saves the run | 74 | West, phase 5. The east bird searches past north. New noise turns it back onto the crossing. At tick 2174 it catches the runner. The quieted run peaks at 4.32%. |
| Silence loses the run | 35 | West, phase 16. At tick 210 the west bird takes a report. At tick 808 it faces 333° with sound or 271° without. The second beam catches the shell at tick 972. The first misses the entire turn. |
| Both fail | 331 | |

Angles are clockwise from the back of the desk. Phase `i` starts (i + 0.5) × 2.5 seconds into the joint scan, with fresh meters. West phase 2 wins running but loses creeping. East phase 4 wins creeping with a peak of 99.18% after the fast crossing fails. Even with both walks silent, changing to the slower policy costs 198 finishes and saves 14. This includes differences in turns, winding times relative to the patrol and time in the light.

**Decision.** Label the quiet control by its effect on footsteps. Show the light and its buildup independently. Let players see a bird turn toward the sound. A route that wins on average can still lose the next crossing.

All 8,398 delivered noise reports before the runs stopped were direct. This table gives **no** evidence about hearing around a corner. The [doorway study](../echo) and [a targeted test on this map](bell.md) answer a different question. There were 24 integrated replay checks, covering every route and treatment at the first and last sampled phases. They matched position, result, tick, watcher, leg, peak level and report counts.

## Sources and reproduction

- [Measuring Risk in Stealth Games](https://www.cs.mcgill.ca/~jtremb59/Papers/fdg2014_paper_33.pdf) considers distance, orientation and near discoveries. We count an actual rule firing, with peak level available for near misses. These measures need not agree with a player's impression.
- [Mark of the Ninja design notes](https://www.gamedeveloper.com/design/-i-mark-of-the-ninja-i-s-five-stealth-design-rules) connect visible information and the ability to plan. [The Shadow Tactics team](https://www.gamedeveloper.com/design/game-design-deep-dive-dynamic-detection-in-i-shadow-tactics-i-) describes giving players time to avoid detection. Here the sight meter is a second cue alongside the beam.
- A [Japanese implementation diary](https://note.com/hamachi_software/n/n65c3ebcb7c17) illustrates distance, angle and hiding. A [Korean line trace lesson](https://startbook.kr/docs/game-development/game-math-ai/line-trace-vision) distinguishes filtering candidates from asking what blocks the ray. The game makes that distinction in two dimensions.

[Plan](patrol-plan.md) · [Path policies](crossings.mjs) · [Simulator](patrol.mjs) · [Compressed outcomes](patrol-runs.json.gz) · [Paired counts](patrol.json) · [Use this check in a game](../../skills/realism-lab/references/detection.md#test-two-ways-across-the-same-room)

Run `python -S studies/moon/patrol_score.py` for the stored observations. After `npm ci`, run `node studies/moon/patrol.mjs` on Node 22.17.0 for the simulation. Both check without replacing results. The exploration mode records whole paths. The scorer stops each observer replay at the first catch.
