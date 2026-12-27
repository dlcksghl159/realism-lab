# Which clock decides the score?

In [Morning Shift](https://dlcksghl159.github.io/realism-lab/play/) you stop a pump before the last coffee has landed. The third order accepts roughly a quarter of a second of possible stop times. A delayed button can move an otherwise successful stop past that window.

**A fixed frame budget alone cannot fix this.** In a synthetic replay of the same 138,240 attempts, taking both times inside the input handlers reversed 38,592 outcomes. Using the supplied event times preserved every outcome at full precision. Rounding the two event times to the nearest millisecond brought back 4,435 reversals.

These are intentionally difficult cases. Every stop is 0.5, 3, 18 or 65 ms from a success boundary. Half start as wins. The delays, display grids and positions inside a frame are imposed by the test. The counts do not describe a population of players or estimate the latency of a real device.

## Why it happens

Let a and b be the start and stop event times and p and q their respective queue delays. Reading a clock at delivery gives an interval of `(b − a) + (q − p)`. Two equally late callbacks preserve the interval. Delaying only one callback changes it. Rounding delivery up to a display frame adds two different quantization errors.

The chosen solution evaluates a closed-form meter at the accepted event, then advances to presentation time. A late command can revise a provisional frame. The already presented frame cannot be recovered. Game actions with irreversible effects, competing players or network ownership require their own policy.

## Decisions and amount errors

| Time assigned to each edge | False wins | False losses | All reversals | p95 absolute error, mL | Largest error, mL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Next display sample after delivery | 24,390 | 26,098 | 50,488 | 0.49002 | 0.54873 |
| Handler clock | 17,280 | 21,312 | 38,592 | 0.48399 | 0.48493 |
| Original event stamp | 0 | 0 | 0 | <0.00001 | <0.00001 |
| Stamp rounded to 1 ms | 2,145 | 2,290 | 4,435 | 0.00133 | 0.00163 |
| Stamp rounded to 2 ms | 5,540 | 3,025 | 8,565 | 0.00256 | 0.00341 |
| Stamp rounded to 100 ms | 33,770 | 15,065 | 48,835 | 0.08385 | 0.14141 |

The last row is a coarse-clock stress test. Consult the [machine-readable results](snapshot/input.json) for full precision and the rate-by-delay matrix. For the rounding controls, the synthetic delivery time is at least the rounded stamp so that a positive rounding error is not rejected as a future time. The live helper falls back to delivery for invalid and future stamps and discards out-of-order edges across accepted inputs or a pause.

| Start delay / stop delay | Frame-sampled changes | Handler changes | Exact-stamp changes |
| --- | ---: | ---: | ---: |
| 0 / 0 ms | 5,796 | 0 | 0 |
| 8 / 8 ms | 5,796 | 0 | 0 |
| 0 / 48 ms | 10,643 | 10,368 | 0 |
| 120 / 0 ms | 13,824 | 13,824 | 0 |
| 12 / 310 ms | 14,429 | 14,400 | 0 |

There are 27,648 attempts per row. Under the predeclared rule, exact stamps pass. Even at 144 Hz the next-grid method changes 7,984 decisions out of 23,040 under this mix of delays. Waiting for more refreshes does not remove a queue.

## Reproduce

With Node.js 22 from a clone, no npm install is needed for these two checks.

```sh
node tests/shot.mjs
node studies/play/input.mjs
```

The latter runs six policies on six rates, 96 phases, five delay pairs, three orders, two boundaries and eight signed offsets. It compares all summary cells to the saved JSON. Use `--dry` to print without comparison, or `--write` to deliberately regenerate the snapshot. The separate [test plan](input-plan.md) predates the scores. [The input clock](../../skills/realism-lab/scripts/input.mjs), [game model](../../web/bar/shot.js), [test runner](input.mjs) and [playtest guide](../../skills/realism-lab/references/play.md#input-and-timing) are small enough to inspect directly.

## The liquid model

The volume target counts extra liquid in a partially filled cup. A 640 ms pressure lead precedes three superimposed rate oscillations. Integrating the rate gives the emitted volume, capped at 21 mL. A parcel leaves at 137 mm/s and falls under constant acceleration of 9,810 mm/s². At the initial surface the transit takes about 90 ms. As the amount increases, the surface rises in a tapered cup. The game solves the partial frustum volume for height and iterates the arrival time against the shorter drop. The final score uses landed volume. At 8.04 seconds the pump stops at about 11.85 mL in the cup. The last 0.14 mL brings the score to 11.99 mL.

This is an authored response model. The manometer, jet shape, pressure lead, ripples and timing tolerances were chosen for the scene. The texture field on the surface does not determine the score. Calibration against a real espresso machine, the fairness of the tolerances, preference and input-to-photon timing remain open.

For a web integration, read [event timestamps and reduced precision](https://developer.mozilla.org/en-US/docs/Web/API/Event/timeStamp), [event timing](https://w3c.github.io/event-timing/) and [where the time before presentation goes](https://web.dev/articles/optimize-inp). Check a real device before making a responsiveness claim.

## One press, two activations

**How to lose the third cup before any coffee flows.** Complete the second order in a 760 × 368 touch viewport. Tap the pump again to get the last order. Without moving focus, press and release Space. In a Chromium session with emulated touch, the new cup went straight from ready to settling.

| Event at the pump | After the game listener | Before the fix | After the fix |
|---|---|---|---|
| Touch click | Third cup ready | Ready | Ready |
| Space down | Shortcut starts the pump | Pressure | Pressure |
| Space up | Browser may activate the focused button | Pressure | Pressure |
| Extra native click | Stops the pump | Settling | No extra click |

The first listener already cancelled the default on keydown. The duplicate was a trusted click at release with zero click count. The game reproduced it on four consecutive runs before the patch and zero of four after it in this test setup. The full [browser test](../../tests/player.mjs) now counts activations. Keep this separate from the numerical timing test above.

Pair an accepted shortcut with cancellation of its corresponding keyup default. Clear the flag on blur. Leave Enter and ordinary clicks intact. There is no time window blocking a second press. A missed cup still needs two quick presses to retry and start. A pause dialog must keep its own controls. Repeat on real mixed-input hardware before generalizing.
