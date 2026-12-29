# The coupling you never heard

The locomotive reaches the wagon and stops for 140 ms. At quick speed the stop lasts about 45 ms of display time. A frame can show the approach and the next frame can show the pull. Listening for whichever phase happens to be visible loses the coupling.

[Portable guide](../../skills/realism-lab/references/markers.md) · [Clip traversal](../../skills/realism-lab/scripts/playhead.mjs) · [Transfer player](../../web/line/dispatch.mjs) · [Repeat the test](events.mjs)

## Replay all 61 transfers

Read the phase after each update. Independently collect the authored points between the old position and the new one. For the three mechanical events per transfer, compare both answers against the authored sequence. The clock steps below drive the software directly. They are not measurements of a speaker or a display.

| Speed | Update interval | Couple, switch, release missed by pose | All crossings delivered | Latest crossing delivery |
| --- | --- | ---: | ---: | ---: |
| Normal | 16.67 ms | 0, 0, 0 | 183 | 16.27 ms |
| Normal | 100 ms | 0, 0, 0 | 183 | 99.61 ms |
| Quick | 16.67 ms | 0, 0, 0 | 183 | 16.04 ms |
| Quick | 33.33 ms | 0, 0, 0 | 183 | 26.81 ms |
| Quick | 50 ms | 7, 0, 7 | 183 | 49.37 ms |
| Quick | 66.67 ms | 13, 0, 25 | 183 | 60.09 ms |
| Quick | 100 ms | 18, 10, 35 | 183 | 92.30 ms |
| Quick | Uneven | 13, 5, 20 | 183 | 99.22 ms |

Quick advances by 3.1 seconds of clip time per second of displayed movement. The uneven sequence repeats 16, 21, 15, 100, 18, 31, 100 and 18 ms across transfers. In the browser the active display update is capped at 100 ms. Longer stalls can add real waiting time absent from this simulation. Each final step stops at the end of a move. The next move begins from zero.

## Make a decision

The game now issues the three mechanical sounds from a list of passed markers. The receiving sound layer can be muted or unavailable. Frequent rolling noise stays rate limited. Undo, job change, instant mode and explicit skip do not play a backlog. The committed order does not depend on a callback from an effect. The [same distinction holds for saves](../../skills/realism-lab/references/history.md).

A schedule that observes a marker at the end of a long display update can still be late by almost a full update interval. The table shows the delay to the software listener before any synthesis, driver, wireless or speaker delay. For predictable effects that need closer timing, queue a short horizon on the output clock and cancel it on interruption.

```sh
node tests/playhead.mjs
node tests/yard.mjs
node studies/line/events.mjs
```

The first compares 29,282 intervals with an expanded list of occurrences and checks 87,846 subdivisions. It covers ties, negative laps, reverse playback, a turn at an exact key and repeated crossings. The second replays the moves, checks pause, undo, cancellation and restore, and verifies the camera pairs and the repeatability of steam samples.
