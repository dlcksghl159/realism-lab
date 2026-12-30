# When does the focus marker leave its path?

## A bug at the loop boundary

Select the first ring at zero, the lantern at 7.941 seconds and the first ring again at 7.984 seconds. Set the angular frequency to 30 per second. The indicator moves past its new starting point. At 7.999 seconds its center is **71.83 mm** outside the new segment in the buoy's local coordinates. Our original peak button points to zero seconds and reads zero. Every regular 60 Hz sample of the deviation was zero. The first and last instant belong to different responses in a repeating presentation.

[Replay that input](https://dlcksghl159.github.io/realism-lab/wake/#en&test=marker&k=30&t=7.999&path=0-0.7941000-1.7984000-0). The fixed release should still show the deviation. Select Peak A to pause where it is largest.

## Before choosing a repair

Keep the event timestamps, spring, curve and score from regular samples. Look for the largest point-to-segment distance between events, including the approach to the next event just before the goal changes. The display accepts saved events at microsecond precision. A click that changes the target starts a new segment. An old endpoint immediately before a later click is attainable only as a limit. For the jump button, retain a time the player can visit. Check one microsecond earlier than an event if the distance would drop on the change. Include the end of the eight seconds on manual paths when no event replaces it. Preserve the scripted reset at the original four-second boundary.

Compare the original sampled search to adding endpoints and to candidates from solving the spring equations. Test same-point moves, reversals, oblique turns, a goal change very close to the end and a switch at exactly eight seconds. Use all angular frequencies exposed by the slider. Inspect signed component errors and check fresh schedules both early in the loop and in the final interval. Compare against dense independent evaluations of the closed form on every resulting time span. Include arbitrary velocities and lengths that the demonstration itself does not generate. Report a case in which a maximum is reached away from a sample or endpoint. Also try the velocity-limited path. Pay for extra root finding when the input changes, outside the draw loop.

## After finding the 8 s miss

The first comparison used fourteen schedules and every integer frequency from 6 to 30. Checking 8 s and the microsecond just before it was already enough to bring the old search within 0.001 mm of the candidate search in every one. Keep that simple fix as a real alternative. The original study and the new times are in [the first comparison](microsecond.tsv).

Try to falsify the simple fix with **interior turns**. Change a target twice in a short interval. If a reversal sends the indicator behind its new start and a second switch cuts the recovery, there might be a local maximum at a time the 60 Hz search never brackets. Use two incoming speeds from goal distances in the actual scene, three frequencies (6, 16, 30), three approach durations (47, 101, 175 ms), five cut lengths (11, 19, 27, 42, 85 ms), and sixteen equally spaced offsets across one 60 Hz frame. Place the first selection at 2 s plus the offset. Start at the first fitting at zero, choose the new point, return, then change point again. Include both a third fitting and a repeated request for the first one. Use the same timing resolution as the saved link. Report failures and the worst output, also at a lower comparison grid of 15 Hz. Do not tune the original control to the new cases. These artificial histories ask what a button does under deliberately chosen timing. They provide no frequency estimate for player input.

### A smaller boundary error

The first pass stopped one microsecond before every switch because the event editor rounds to microseconds. The playback head and saved frame can actually stop between those times. In one follow-up at 2.1445 s the old local search landed inside that final microsecond and beat the candidate by 0.000224 mm. We retained the first comparison in [its own table](microsecond.tsv). For the refined replay, bracket the open endpoint with a time strictly before the cut within a few representable steps. Record unrounded jump times so that a saved peak immediately before a change stays on its earlier side. Include the full endpoint when no event replaces it.
