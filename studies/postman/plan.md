# What can a single tap promise?

Written before running the comparisons. The [Spanish and Korean prompts](../first-route/questions.tsv), [reports](../first-route/sources.tsv) and [success conditions](../first-route/rubric.tsv) are already public inputs. This is a design and regression exercise using F07 and F03. Reserve any claim about success on unfamiliar requests for new cases.

## Why put these together?

[Valentio](https://es.stackoverflow.com/questions/22630/como-puedo-crear-animaciones-de-sprites-en-un-juego-grid-based-en-love2d) needed repeated inputs to cover 32 pixels. [손봉호](https://www.inflearn.com/community/questions/1677418/text-object-%EC%95%A0%EB%8B%88%EB%A9%94%EC%9D%B4%EC%85%98-%EC%9D%B4%EC%8A%88) reported a common spawn point with position keys and tried fading in place. Both failures can hide behind a correct final image.

The [input buffer](../docks/input.md) asks who owns a press. [The missing warning](../impact/cues.md) counts opportunities to see one cue. [Rooftop Post](../pixel/) compares rounding in a moving view. Here one tap owes four successive drawings and three distinct moving receipts. A fourth test asks whether a correct receipt can still get ahead of its cause.

## Decision to test

For this untimed, local game, accept a single direction when idle, keep the whole step, and let a long pause in drawing delay the whole turn. Pay two costs at departure. Refund once at landing. Save each event location and animate an offset from it. Consider the alternatives below under the same accepted move, sprite keys, costs, samples and expiry rules.

| Change one thing | What could recommend it | Reason to reject it here |
| --- | --- | --- |
| Give a press one quarter tile | Easy to stop precisely | A short tap strands the actor |
| Jump straight to the destination | Earliest possible next move | The four poses disappear |
| Draw the state due by elapsed time | Keep wall time and input deadlines | A drawing opportunity can be absent from a pose |
| Slow only the courier | Preserve the walk and the game's deadlines | A refund appears above an empty tile |
| Slow the whole local turn | Preserve order and pose coverage | Any missed pose, early refund, duplicate charge or stale state. Report the next press lost to the delay |
| Put position in a shared absolute clip | One authored path | Two amounts start together in space |
| Remove translation | Preserve the event location | Missing rise |
| Project the event once, follow its source, or raise it in parent axes | Convenient in a fixed view | Pan, move the source or turn and scale the parent |

## Freeze the tests

- Start in the middle of five columns and three rows. Move one 32 pixel tile along each axis and sign. Release the key 4 or 80 ms after pressing, or hold it with repeat. Try a turn during travel, a blocked edge, reset and immediate reuse on another step. Require one legal landing, four distinct ordered poses before rest, and no latent move. Inspect the actual sprite pixels in a browser.
- A turn begins at acceptance. A nominal walk lasts 480 ms. Give each pose a half-open 120 ms interval. Compare elapsed time, a capped walk with elapsed receipts, and a capped whole turn. Start capped time at zero on the first drawing callback. Add at most 120 ms per subsequent callback. Repeat with widths 160, 80, 160, 80 ms and caps of both 120 and 80 ms. The shorter intervals test the limit of the rule.
- Use exact 5, 8, 10, 24, 30, 60 and 120 Hz schedules with 64 evenly spaced offsets per period. Drop the next `ceil(0.3 × Hz)` callbacks starting at or after 0, 120, 480 or 2,400 ms. The last gap is a matched control after the action. Observe through 3,200 ms. Count all four poses, any visible refund ahead of the drawn landing, first drawn arrival time and eligibility of a second press at 560 ms, including a tie. This press is a probe. Keep the original trace running. Record costs alongside successes. These are deterministic samples, without estimates of monitor delivery or human timing.
- Two bobbins charge one and two units simultaneously. At 480 ms expire their labels and give the first slot to the refund at the destination. Each label has 480 ms to rise 20 art pixels and fade. Check starts, midpoints, expiry, the old slot's late callback, a next step while the refund lives and a deliberately undersized pool. Three live slots must suffice during repeated legal moves. Require exact origin and opacity at birth, 15 pixels of rise and 0.75 opacity halfway, and retirement at the end. Moving the source afterward must leave its recorded location intact.
- Transfer a receipt to a view with scales 0.75, 1 and 2, rotations 0°, 90° and 180°, and camera travel of either zero or (40, −12) by the midpoint. The requested offset is straight up on the art grid after projection. Report endpoint errors before pixel rounding. Compare a static source with one that moves (16, 8) after the event.
- Four letters occupy the corners. Start with 15 thread. Each step spends 3 and returns 1 on ordinary cloth or 5 on collecting a fresh letter. Check reachability, a longest successful detour and failure with too little thread to pay. A terminal screen should support returning to play. Keep a manual route for reduced motion.

Keep the Python replay offline and independent of browser timing. Exercise the live game and comparison separately. Record scope changes and untested conditions with the results.
