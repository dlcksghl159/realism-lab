# A frozen pose can cost a second move

A parry stops both fighters for six extra ticks. You press on tick two. The reply opens on tick sixteen. The move is ten ticks old as far as either actor is concerned. You have been waiting fourteen.

This is a reproducible clock experiment for an action game. We measured what makes it to a scheduled picture and which presses reach a simulated reply. There are no player ratings. [Protocol](tempo-plan.md) · [Portable implementation](../../skills/realism-lab/scripts/hitstop.mjs) · [How to try it in another game](../../skills/realism-lab/references/feedback.md)

## Do we get a picture of the parry?

At 120 simulation ticks per second, six extra ticks add 50 ms. With the event tick included, contact occupies 58⅓ ms. On a 60 Hz display with three missing pictures from onset, **64 of 128 offsets** show contact and 64 see none. At 24 Hz with the same count removed, no offset sees contact. Even twelve extra ticks cannot guarantee a picture.

Consider 24 Hz at phase zero. After removing the first three frames, the first picture lands at 125 ms. A ten-tick recovery after a six-tick hold opens at 133⅓ ms. The next picture is at 166⅔ ms. Forcing the old contact pose onto the first picture would cover the first four ticks of the reply window. Drawing a result marker over the current pose preserves the new position. Neither option gives back the missing time.

| Extra hold ticks | No picture | One picture | Forced pose overlaps reply | Replies with marker | Gained | Lost |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 1,356 | 896 | 256 | 21,955 | 0 | 0 |
| 2 | 857 | 551 | 256 | 22,468 | 1,563 | 1,050 |
| 4 | 416 | 544 | 256 | 24,357 | 4,011 | 1,609 |
| 6 | 320 | 280 | 255 | 24,415 | 5,462 | 3,002 |
| 9 | 256 | 0 | 159 | 23,422 | 6,740 | 5,273 |
| 12 | 224 | 32 | 76 | 22,662 | 8,876 | 8,169 |

Read the two halves separately. Each hold uses 2,304 deterministic display schedules. The overlap column uses the ten-tick recovery only. The right half counts 34,560 attempts per hold, combining those same schedules with three recovery lengths and five synthetic press offsets. It uses a ten-tick action queue with a fourteen-tick real ceiling. Gains and losses are paired with the zero-hold case using the same schedule, recovery and press offset. A longer pause can save a late reply and lose an early one.

## Which press survives?

Keep six extra ticks. The first post-contact frame carries a result marker. Send one reply after the chosen offset. The counter is open for twelve ticks. Changing the queue alone gives these counts.

| Rule | Used | Expired | Pressed after close | Dropped during hold | Used after more than ten real ticks |
| --- | ---: | ---: | ---: | ---: | ---: |
| Wall age | 23,480 | 5,826 | 5,254 | 0 | 0 |
| Action age | 25,369 | 3,937 | 5,254 | 0 | 1,889 |
| Reject while the hold remains | 21,591 | 2,048 | 5,254 | 5,667 | 0 |
| Action age with a real ceiling | 24,415 | 4,891 | 5,254 | 0 | 935 |

The ceiling rescued 935 attempts compared with the wall queue. It lost 954 compared with action age alone. Remove the marker and rely on the pose for the same ceiling. Now 4,800 attempts never get the signal, and 21,881 are accepted. Some of the missing signals would already have been too late.

In the separate delivery sweep, which includes presses *before* contact, the longest accepted wait among all three buffer settings is 22 ticks for action age and 20 for the ceiling. The wall maximum is 16. Rejection during the hold still admits 53 commands older than their normal budget in the six-tick group. Those presses were already in the queue when contact happened.

**Choice for the prototype.** Hold both actors for six extra ticks on a parry, keep a separate outcome marker and use the bounded rule. This keeps an explicit limit on real age. It also gives us a demanding case where command policy matters. Four extra ticks got nearly as many replies on the combined sweep, and an unbounded action clock accepted more. Neither difference measures weight or preference. Check the visible pose and the real follow-up separately in the playable version. [The first browser rehearsal caught a lost reply](trading.md).

## Repeat or change the test

```sh
npm run test:tempo
```

[JavaScript](tempo.mjs) advances the portable clock, queues actual down edges and samples the display. [Python](tempo_score.py) computes intersections and ages directly. Both verify every entry in the [shared rows](tempo-rows.json.gz) before comparing the [summary](tempo.json). [Interruption tests](../../tests/hitstop.mjs) cover reset, overlapping holds and conflicting edges. To rebuild the files after a deliberate protocol change, run `node studies/court/tempo.mjs --write` followed by `python -S studies/court/tempo_score.py --write`.

- `delivery` has 7,776 rows. Each starts with extra ticks, recovery, buffer, press timestamp in units of 1/92,160 s and the assigned wall tick.
- `presentation` has 13,824 rows. Each stores the hold, rate, phase index and gap ID (0 intact, 1 at contact, 2 in recovery), first two surviving timestamps, visible pose count, skipped action ticks at the first picture and the three overlap durations in the same timestamp units.
- `attempt` has 414,720 rows. Each starts with a zero-based presentation index, recovery, press offset in ms, signal (0 marker, 1 pose) and assigned wall tick, if any. Both command tables end with four outcomes in the order above. An accepted command stores its wall tick. Codes −1 through −4 mean expired, late, dropped and missing signal.

The phase grid intentionally overrepresents exact boundaries. Gap size in milliseconds varies with refresh rate. Input delivery assumes an edge is in the queue by its assigned tick. A physical controller, event backlog, compositor or different interpolation policy may give a different result. Inspect [the actual warning path](../impact/cues.md) too.
