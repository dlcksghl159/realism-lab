# Two clocks that chose the same color

This follow-up came **after** the comparison. We knew which case changed the score. The six behaviors below are competing explanations we invented for that case, so the comparison cannot validate a general ranking system.

![Two ways to hold Right until the end of frame 22. Releasing the key on 10 gives all four steps. Releasing on 13 loses two.](hold.svg)

Each experiment supplies `[key duration, pad start, pad duration]`. Frame zero is the key press. Keep the pad down on 10 through 22. Let go of the key on 10, 11, 12, …, 23. The player is holding Right for precisely the same time. Which swatch moves?

| Key up | Expected advances | Observed | Model pairs separated by timing, out of 15 |
| ---: | --- | --- | ---: |
| 10 | 0, 12, 16, 20 | 0, 12, 16, 20 | 11 |
| 11–12 | same | 0 | 13 |
| 13–16 | same | 0, 12 | 14 |
| 17–20 | same | 0, 12, 16 | 14 |
| 21–23 | same | 0, 12, 16, 20 | 12 |

A **one-frame overlap** is enough to expose this fault. A long overlap can hide it again. At 21 the key clears the one latch. The pad is still down, but no further repeat comes due in the test. A handoff that looks busier may tell you less.

## What does a perfect count hide?

Try `[13,10,14]`. The hold ends just before the repeat on frame 24.

| Candidate | What it does | Advance frames |
| --- | --- | --- |
| Required | Count the union of the two holds | 0, 12, 16, 20 |
| Lost | A release clears the shared latch unless a press arrives on that tick | 0, 12 |
| Extra | A later press during an unbroken hold adds a step and leaves the clock running | 0, 10, 12, 16, 20 |
| Restart | A new press takes a step and starts a new clock | 0, 10, 22 |
| Split | Each physical source has its own clock | 0, 10, 12, 22 |
| Late | Count the union, extending each hold one tick past its end | 0, 12, 16, 20, 24 |

An unlimited strip ends four swatches to the right under both **Required** and **Split**. Their first disagreement is on frame 10. Knowing only the final selection also confuses Extra with Late. One advance per tick is not assumed. Two timers can issue two advances at once. Instrument the requests before the menu combines or clamps them, and check the visible result afterward. An end stop can hide any amount of extra motion.

Count a pair as separated if the proposed measurement differs. We compare all six candidates, giving each of the 15 pairs one vote. The original passing example `[13,17,6]` separates none. Across the 33,792 legal inputs, **1,700** distinguish all six by advance times. Zero do so by total alone. The highest total-only score is 14. Timing separates more pairs on 11,706 inputs. Both measurements split zero pairs on 10,678. These counts depend on the chosen alternatives, domain and scoring rule. They say nothing about the prevalence of bugs.

## Reproduce or challenge this

Run `python -B models.py`. [The program](models.py) evaluates the same six behaviors two ways, once with intervals and once with individual clock events. The first cross-check disagreed at `[1,1,1]`. The test's second implementation reset its timer when an up and a down coincided. We kept the original scene unchanged and corrected the independent check to preserve a continuous hold. Both calculations now agree on every input and on 14,496 failures for the lost latch.

To try a harder case, let the engine sample both sources at different rates. Record which input edges reach a tick before blaming the repeat logic. A toggle or an intentional takeover rule changes the contract. Write the intended sequence before using this table.

[Back to the pilot](README.md) · [Game controls guide](../../skills/realism-lab/references/controls.md)
