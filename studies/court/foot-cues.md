# When the ground reacts before the boot lands

A moving sword can make first contact partway through a simulation tick. We show that fractional pose and briefly stop the actors. A different part of the game already knows the boot will reach its target at the **end** of the same tick. Sending a sound or moving debris immediately can leave the boot hanging over its own footprint.

**Decision for this rig** · Keep the sword contact time. If a landing is interrupted, wait until the first advancing action tick. Show the landing on that tick even if the leg solver has already started the next step. Leave the solver, hit result and root motion alone. Give sound, debris and messages separate readers of the committed event log.

## A failure a normal win did not expose

We ran the same decisions under four presentation rules. The first four routes cover winning, losing, circling and reversing. Other routes use a seeded controller that chooses actions and directions without reading the enemy. The [plan and amendments](foot-cues-plan.md) record when we saw each split.

| Route set | Scheduled landings | Failing at scheduled tick | After waiting | Waiting plus one landing pose | Poses changed by the last step |
| --- | ---: | ---: | ---: | ---: | ---: |
| Four authored | 316 | 1 | 0 | 0 | 0 |
| 48 development | 5,346 | 13 | 4 | 0 | 4 |
| First 64 new | 7,075 | 16 | 5 | 0 | 6 |
| Next 96 | 10,877 | 24 | 5 | 0 | 5 |
| Final 128 | 14,594 | 21 | 3 | 0 | 3 |

Each failure in the table is one first sample. The first 64 new routes had 94 failing samples at the old times if we include the repeated hold poses. The final 128 had 108. Counting the same boot on every frozen tick makes the problem sound much more frequent. Of 38,208 scheduled landings, 38,207 reached release in these tapes. One ended mid-hold on route 24019. The [boundary test](../../tests/signals.mjs) extends that route and sees the remaining event exactly once. It also forces both feet to finish on a losing hit.

- **Wait alone** deferred 166 events by up to eight fixed ticks. On 17 releases, a leg had already lifted again. In the final 128 routes, 56 were delayed and three such lifts failed.
- **Bring the foot forward** to the frozen pose instead. In the first 64 new routes, this removed the remaining gaps without exceeding our joint limits. The next 96 exposed five flagged samples on two routes. One knee shifted 33.097 mm. We dropped this option before running the final 128.
- **Wait and show the landing** only substitutes the old endpoint on release when the solver is already moving that foot. Relative to waiting, the largest knee change was 12.446 mm and the largest ankle change was 13.312 mm. The largest increase in an adjacent jump was 13.051 mm, below the 20 mm limit in our plan. The biggest jump near any changed leg was 42.917 mm. Review this tradeoff at normal speed. For the final 128 alone the largest increase was 11.18 mm.

We transform a heel and forefoot point through the solved boot, then into the world. The floor is flat. A first sample fails when the nearer point is more than 3 mm off the plane or a marker 36 mm along the boot misses the intended horizontal location by over 20 mm. We compare the previous and next knee and ankle too. The plans use scale-specific engineering limits. Imported skeletons, moving platforms, blended render frames and actual audio latency need their own checks. A good trace cannot tell us what players notice.

## From landing to leaves

The [grass](meadow.py) roots on upward-facing intersections from an offline ray query against the actual boulders. A second set follows the straight joints of the parapet. The [loose leaves](../../web/court/fall.js) react in the game. The wind shares a phase with the canopy. A drifting leaf flutters with a changing projected area. A nearby landing can lift or slide a loose leaf. The response uses estimated travel speed, lift and distance from the boot. The leaves settle on the arena plane and never push an actor.

A [falling strip experiment](https://carretero.sdsu.edu/teaching/M-638/lectures/falling_paper1.pdf) motivated coupling tilt and descent. The coefficients here are artistic. We do not solve fluid forces or collisions against the full scene. The [wind presentation overview](https://www.gdcvault.com/play/1027124/) and a [developer interview](https://www.gamedeveloper.com/design/using-vorticles-to-simulate-wind-in-i-ghost-of-tsushima-i-) suggest a useful production question. Do nearby materials appear to share a gust while retaining their own response?

The demo route records 32 foot events by tick 900. Its 61 leaf impulses can include a second push on the same leaf. Replaying in 11 different batch sizes produced identical final leaf positions, velocities and angles. We separately tested 7,680 combinations of log capacity, age limit and read schedule, plus 22,984 result marker windows. Read the [portable recipe](../../skills/realism-lab/references/feedback.md#one-event-several-clocks) to reuse the event reader for audio, transactions or status displays.

## Reproduce

Run `npm ci` and `npm run test:signals` at the repository root. The tests use the rig description and local code. They check input and pose equality for the two timing policies. The two target variants check roots, upper body, actions, weapon transforms and event order against the corresponding timing policy. Values are in metres internally and millimetres in the tables.

| Comparison | Code | Per-route data |
| --- | --- | --- |
| Scheduled versus waiting | [Clock and solved boot](foot-cues.mjs) | [116 routes](foot-cues.csv) |
| Complete the leg during the hold | [Joint checks](foot-anchor.mjs) | [212 routes](foot-anchor.csv) |
| Complete the leg upon release | [Same checks with `--resume`](foot-anchor.mjs) | [340 routes](foot-resume.csv) |

In the last table `transfer` counts failures on the scheduled event tick and `raw` includes the frozen repeats. `before` and `after` compare waiting alone to waiting with the landing pose. These are overlapping route sets.
