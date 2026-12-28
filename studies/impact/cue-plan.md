# Can the player still act on a warning?

A designer starts an alert 150 ms before the last chance to guard. How many opportunities to see it and send a command survive a hitch? Frame time summaries discard event order. Test whether that costs any warning time and whether the first displayed warning is enough to explain command delivery.

## Motivation

- [WPI's action-specific experiments](https://web.cs.wpi.edu/~claypool/papers/frame-stutter-qomex-25/paper.pdf) compare interruptions during different tasks. They measured players. Our test will reorder one gap in a display schedule and run synthetic commands.
- [Gaming ohne Grenzen on a projectile warning](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/bopl-battle/) gives a reason to check the silent route on its own.
- [Toylogic's account of responsiveness](https://blog.toylogic.co.jp/programmer/3758.html) motivates separating the start of an animation from a change in game state.

## Lock before running

Use integer microseconds. The cue starts at zero. An action exactly at 150,000 µs is late. A displayed picture stays until the next picture. Sample the current state directly at each presentation. This deliberately excludes scanout, asset streaming, input hardware, simulation lag and a separate render queue.

- Use nominal 24, 30, 60, 90, 120 and 144 Hz. Round the interval `D` to the nearest microsecond. Put the first regular presentation at `floor(k * D / 128)` for `k = 0 ... 127`. Include one earlier picture and extend the schedule past 500 ms.
- Skip `ceil(rate / 20)` consecutive presentations. Start at the first slot at or after 0, 75 or 225 ms. The last placement is the control for a hitch outside the decision. Check that all three have identical start, end, count and sorted intervals in each pair. Keep the slight difference in gap length between rates.
- Keep the cue active for 25, 75 or 150 ms with an exclusive end. Record the number of distinct cue pictures before closure, time to act from first cue until closure, and the total duration of cue pictures clipped to the decision interval. A stale picture may be on screen longer.
- For illustration only, add an independent first sound at 20 ms. Report how many additional cases have a cue and how often sound provides more time than the picture. Do not equate a timestamp with recognition or use this channel to pass the muted check.
- Send a synthetic press 60, 100 or 140 ms after the first visual warning, including after a short flash has disappeared. If no cue appeared before closure, send nothing. Compare accepting the original press time with evaluating it at the first scheduled presentation at or after the press. A real game needs a policy for state changes between those times.
- Cross every choice. Keep missing warnings in the denominator. Check each output with a second implementation that builds the curves independently. Do not average the nominal rates into a recommendation.

## What could change the advice?

If every placement leaves the same warning and command results, frame ordering is sufficient to ignore in this fixture. If a longer cue fixes every miss, test cue length first. If a visible cue still fails at the input boundary, retain action phase and input delivery in the diagnosis. Do not infer actual response times, fairness, enjoyment or accessibility from this clock exercise.
