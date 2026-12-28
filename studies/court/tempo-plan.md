# What did hitstop interrupt?

Protocol recorded before building the duel. A successful parry will briefly hold both actors. The player has to decide whether to follow up. We can measure which poses reach a frame and which button presses reach a decision without guessing whether the move feels good.

The [Korean impact study abstract](https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART001653125) describes a simulator and player ratings. [Lin and coauthors](https://faculty.washington.edu/zkwen/articles/lin22features.pdf#page=1) look across games and feedback features. A [Japanese paired comparison](https://www.jstage.jst.go.jp/article/digrajprocsummer/2026/0/2026_11/_article/-char/en) explicitly combines camera motion with time effects. Those are leads for a later playtest. Keep the camera, sound and particles out of this clock test. A freeze can change both what the player sees and how long a press survives.

## Two clocks

Use integers with 92,160 units per second. A game tick at 120 Hz lasts 768 units. Contact happens on wall tick 0. Hold the contact pose for 0, 2, 4, 6, 9 or 12 **extra** ticks. The event pose already has one tick. For hold length H, the action tick is the wall tick before zero, then max(0, wall tick − H). Test interpolation separately if the renderer uses it.

A reply is legal on action ticks R through R + 11 inclusive, for R of 4, 10 or 16. The early queue accepts ages up to B ticks inclusive, for B of 4, 10 or 16. Quantize an input to the first wall tick on or after its timestamp. Let a press join a decision on the same tick. A button press is one edge, with no repeat.

## Independent sweeps

1. **Delivery.** For each H, R and B, press on every wall tick from −12 to 35 inclusive, then one integer unit to either side. Compare age on the wall clock, age on the action clock and dropping commands on [0, H) while otherwise using action age. Report outcomes, the longest real wait among accepted commands and accepted commands older than B real ticks. Also score an optional real-age ceiling of B + 4 ticks on the action queue. Keep the cost of that ceiling visible. Avoid classifying early presses as intentional or accidental.
2. **Presentation.** Use refresh rates of 24, 30, 60, 90, 120 and 144 Hz, 128 evenly spaced phases per period and three schedules. Keep all samples, remove the first three samples on or after contact, or remove the same three starting at the first sample on or after 250 ms. At each remaining frame sample the latest completed whole tick. Count zero and one visible contact frames. Record how many opening ticks have passed when a missed pose would first be forced on screen for one frame. Compare that to leaving the pose current and showing only an event marker. Report the marker delay too.
3. **A coupled attempt.** Respond to the first post-contact presentation with a persistent event marker after 0, 50, 100, 150 or 200 ms. Repeat for a pose-only signal that never triggers if contact went unseen. For both, report early expiry, late arrival, missing cue and accepted command for each clock. Measure gains **and** losses at shared phases against zero extra hold. Keep the early queue at 10 ticks. Delays are probes. They carry no claim about human reaction times.

## Review rule

Record one independent reader using direct integer bounds and one using step-by-step delivery. Check complete rows, including a press on the exact cutoff. Reject any duplicate reply or any action left pending after a focus loss or a reset. Include at least one conflicting command case outside the one-button sweeps.

Prefer a separate event marker if forcing an old picture ever hides an open reply. Prefer a bounded action queue if it preserves more replies than the wall queue without adding more than four ticks to the oldest accepted age. If shortening its ceiling loses a reply, show the trade instead of calling the default optimal. Record which options ship and rerun the policy against the actual game.

## What the test leaves open

There is no network, input device delay, display scanout, multi-frame rendering queue or direct measurement of perception. Missing a scheduled picture does not establish a missed cue in a real game. Real frame timing, feedback strength, animation and player intent require other evidence.
