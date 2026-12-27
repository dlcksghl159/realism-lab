# How much of a miss belongs to the game?

The current build evaluates the shot at the time the browser runs each handler. A scripted run stops at 8.04 s and lands at about 11.99 mL. The existing game already integrates the changing flow independently of the display rate. The question is whether the two edges of an action stay attached to their intended times under scheduling pressure. This test was specified before comparing the policies. Keep all three current tolerances and the flow law fixed.

## Matched replay

- Calculate the first and last successful **stop times** for each of the three orders by bisection against the emitted volume after pressure buildup. Score final volume after the stream has landed. Probe both sides of both boundaries at offsets ±0.5, ±3, ±18 and ±65 ms. This deliberately puts many attempts very close to a boundary.
- Vary an ideal display grid over 24, 30, 60, 90, 120 and 144 Hz. Put the start at 1000 ms plus (i + 0.5)/96 of one frame for i from 0 through 95 relative to a frame at 1000 ms. Run the same attempt with five pairs of imposed (start, stop) handler delays in ms, (0,0), (8,8), (0,48), (120,0) and (12,310). Delays are treatments, not measurements. Do not round a delay to frames.
- Compare the interval from (a) sampling both edges on the next grid point after delivery, (b) reading a clock inside each handler, and (c) using the original event stamps. For (c) also test rounding both stamps to the nearest 1, 2 and 100 ms. Include explicit checks for missing or unusable stamps, inverted order, a long pause and an input received after auto-stop.
- Report absolute time and final-volume errors (nearest-rank median, p95 and maximum), false losses and false wins relative to the original interval. Give per-rate and per-delay results. Derive the reference independently from event times, never from one of the replay policies. Check action outcomes through the same code used by the game. Save enough to regenerate every attempt.
- Require zero decision flips, worst error below 0.001 mL with unrounded valid stamps and fewer flips than both alternatives on asymmetric delays. Require that exact immediate handlers have no flips. Do not claim a latency reduction from corrected scores. A late picture can still be late. Check keyboard and pointer activation, focus changes, reset and interruption in a real browser separately.

This is an audit of score attribution under a synthetic schedule. It cannot estimate player skill, enjoyment, physical switch delay, input-to-photon time, device scheduling, accessibility or a fair difficulty setting. No player data is collected.

[DOM event timestamps](https://developer.mozilla.org/en-US/docs/Web/API/Event/timeStamp), [Event Timing](https://w3c.github.io/event-timing/), [presentation after input](https://web.dev/articles/optimize-inp) and [time stepping](https://gafferongames.com/post/fix_your_timestep/) motivate the distinctions. These schedules and thresholds are local choices.
