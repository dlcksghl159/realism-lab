# A press between ticks

The original check matched in Python and JavaScript. A later sensitivity check in JavaScript changed the slot arithmetic. At 30 Hz with a 100 ms press offset and the gap in recovery, 65 of 128 polls beat closure for the 75 ms cue with rounded intervals, against 128 on a rational grid. In the rounded grid the third interval ends one microsecond before the press. In the rational grid it ends exactly at the press.

This follow-up is motivated by that observation. It is not an independent discovery sample.

1. Rebuild every schedule in Python with integer fractions of seconds. Compare all rational decisions with JavaScript. Also try a clock that rounds each absolute timestamp to the nearest microsecond, with half units rounded up. Keep the gap anchored to the first eligible slot on each clock.
2. In the 30 Hz example above, vary the delay by −1 ms, −1 µs, zero, +1 µs, +1 ms. Repeat all 128 phases, include the 150 ms cue, and let an exact equality count first as available to that poll, then as deferred. A result that reverses near equality should be labeled as clock-sensitive.
3. Sweep integer offsets uniformly from 95,000 through 105,000 µs as a separate descriptive grid. Count differences between clocks for the same phase and offset. This distribution is arbitrary. Make no claim about the frequency of ties on a real controller.
4. Recheck the broader observation on all three clocks. For each rate, count missing visuals for the 25 ms cue with the gap at onset versus recovery. Identify any exception to the claim that holding through closure retains at least one cue picture in this panel.
