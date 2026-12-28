# How far can one tick move a bell?

Try [Moonwinder](https://dlcksghl159.github.io/realism-lab/moon/) → **Watch a run**. Follow the same beetle past the same two owls. Drop the bell at the start and the east owl catches it on the way to the full moon. Wait three quarters of a second and it gets home. Leave the bell alone and it also gets home.

That last run matters. Neither of the first two tells us whether using the item helped.

## Where the first ring goes

At 120 ticks per second an immediate drop first rings on tick 180. A placement on tick 90 rings on tick 270. It also starts about 8.9 cm farther along the route. Cross those two variables on the default west run.

| Source position | First ring on tick 180 | First ring on tick 270 |
| --- | --- | --- |
| Where the beetle was on tick 0 | East catches it after 2,103 ticks | East after 2,107 |
| Where it was on tick 90 | West after 973 | Home after 3,290 |

Both off-diagonal cells are diagnostic replays. Only the diagonal cells use drops available to the player. Moving the sound without waiting swaps which owl catches the beetle. Waiting without moving the sound still gets it caught.

Test every placement before the first dial locks. On this particular run the last loss is tick **83**. The next placement is about **0.92 mm** away after rounding to the hearing grid. The path to the east owl grows from 35.9825 to 36.0308 cm, crossing its 36 cm limit. West still hears the first two rings. On the third the beetle is winding, so neither owl receives the sound. With much later placements it can finish without either owl hearing any ring. Winning alone does not show that the distraction worked.

The paused [desk map](../../web/moon/map.js) now shows bell range. It calls the same path and budget checks as the guards. Before a drop, the origin is the current position. The next movement tick can change it. While rings remain, the origin is the placed bell. Actual hearing still depends on whether the owls are awake. The [caption](../../web/moon/hud.js) reports delivery.

## Would it help on another route?

The demonstration was chosen with its result known. We [specified](timing-plan.md) a separate paired panel using the same four fast routes as the [patrol study](hunt.md). For each, shift both watchers along their own sweep in 144 steps of 2.5°, starting at 1.25°. Keep the default starts separate. Test all five conditions at each of 576 route and phase pairs.

| Change | New wins | Wins lost | Both win | Both caught |
| --- | ---: | ---: | ---: | ---: |
| No bell → immediate drop | 22 | 88 | 83 | 383 |
| No bell → drop after 0.75 s | 32 | 61 | 110 | 373 |
| Immediate → 0.75 s | 37 | 0 | 105 | 434 |
| Change only the time at the early point | 10 | 0 | 105 | 461 |
| Change only the time at the later point | 12 | 1 | 130 | 433 |
| Move only the source at the early time | 26 | 0 | 105 | 445 |
| Move only the source at the later time | 27 | 0 | 115 | 434 |

Of the 37 additional finishes in the third row, 27 were on west and 10 on north. Neither actual drop finished the east route at any of these offsets. The middle route finished 105 times with either. The paired time effect differed by source on three west starts. At offset index 75 a later first ring at the second point lost a win.

At 57 starts the game ended before the later first ring. Keep those losses in the outcome table and exclude the missing deliveries from any count of listeners. The data has separate codes for silence at a scheduled ring and the absence of a ring. A warning count can also be misleading when a loss ends the run early.

These are fixed movement policies. A person might wait in cover, take a different turn or learn to place a second bell. The four routes and neighboring phases share much of their trajectory. Counts do not estimate player odds or establish fairness. A useful human test is to pause just before the ring, ask which owl will turn, then give the player another try.

## Where the question came from

- [Borodovski and Verbrugge](https://cdn.aaai.org/ojs/12872/12872-52-16389-1-2-20201228.pdf) study search when player actions can change a guard's path. Here the player path stays fixed while the guards' attention evolves.
- [Hamachi Software Labo](https://note.com/hamachi_software/n/n71133b409717) shows a sound behind a guard causing a turn that can lead to visual detection. We retained that separation and [measured paths around cover](bell.md).
- [Zhang and Verbrugge](https://cdn.aaai.org/ojs/13035/13035-52-16552-1-2-20201228.pdf) model possible expectations from partial observation. Our replays have no model of what the player knows. Test prediction separately.

## Reproduce

```sh
python -S studies/moon/timing_score.py
node studies/moon/timing.mjs
```

Run from the repository root. The [Python scorer](timing_score.py) checks coverage, emission times, listener masks, source reuse and agreement with every no-bell outcome in the earlier archive. It rebuilds [the tables](timing.json) from [the run log](timing-runs.json.gz). Each ring stores its zero-based tick and a bit mask with West worth 1 and East worth 2. End times count completed ticks.

The [replay](timing.mjs) uses locked movement and the shipped guard logic, plus a full game check for all 353 default west placements and 36 route, phase and real-action combinations. Those checks share perception code and include overlapping drops. They verify replay fidelity. They are not independent observations. [Apply the test to a different game](../../skills/realism-lab/references/actors.md#does-a-distraction-help).
