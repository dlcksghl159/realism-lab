# Three clocks after one contact

This is the local design for a deterministic experiment. An existing system has already accepted a contact. Its time, pose, affected object and result are immutable. All variants show the same persistent dent. Only optional accents change. No game state or human response is simulated.

## Common display

Work in milliseconds on one ideal monotonic clock. The contact becomes public at zero. Let `D = 1000 / rate`. For rate 30, 60, 120 and 144 Hz, put the first preparation of a picture containing the dent at `B = k D / 64`, with integer k from 0 through 63. Prepare subsequent pictures at `B + i D`. The forecast for presentation of picture zero is `P = B + 2D`. A separate scheduler knows the display phase at contact. A tied event reaches the picture.

| Trace | Actual presentation | Removed picture indices |
| --- | --- | --- |
| Regular | Preparation + 2D | None |
| Short queue | Preparation + D | None |
| Lost start | Preparation + 2D | 0 and 1 |
| Held start | Preparation + 2D | 1 and 2 |

The short queue is a stale estimate across the whole trace. We never shift a picture across its predecessor. Keep one picture before contact and carry the sequence past the second contact. Match the first and last times and the multiset of display intervals on the two loss traces. A surviving picture stays up until the next survivor. V is the first visible dent, including when a transient is absent.

## Sound and vibration

Model a device that accepts only batches. The audio batch is 128 samples at 48 kHz. Test phases of 0, 32, 64 and 96 samples. The vibration command period is 4 ms with phases 0, 1, 2 and 3 ms. Cross the phases independently with every picture case. A tied command can make a batch. From a chosen batch to the accent, allow 8 ms plus 6 ms of leading silence for audio and 12 ms to a vibration landmark. These invented parameters are stresses. They describe no platform.

1. Send on acceptance, taking the first batch at or after zero.
2. Send when preparing the first picture, taking the first batch at or after B.
3. At acceptance, choose each feasible batch whose predicted output is nearest P. Break ties early.
4. Repeat 3 with at most 12 ms of added waiting per channel over 1.

Keep audio A and vibration H as independent onsets. Measure signed offsets from V, absolute offsets, absolute A to H separation and the spread of all three. Compare spread paired against 1 and measure additional delay to the first of A and H. Use exact integer arithmetic, reporting means and nearest ranks where relevant. Recheck each chosen batch by enumerating feasible candidates. Exercise a stale audio profile on the regular 60 Hz trace by adding 24 ms to the route. Also test a refreshed profile and omitting the silent lead from the forecast.

We expect the nearest choice to minimize each absolute offset when the picture and route forecasts hold. Reject it as an unconditional recommendation if it ever costs time or increases spread on matched pairs. Check whether the cap still allows a regression. A severe error with a correct estimate could instead expose a physical limit in the model.

## Recovering the spark

Add a second contact on a different surface at 50 ms. Its mark first appears at V2. Both dents persist. Use the same frames for three versions of a purely decorative spark on the first surface. Give it a desired exposure `[V, min(V + 20 ms, V2))`. Exclude it from every picture prepared at or after the second event.

- Try the first prepared picture only.
- Use age at preparation, strictly under 20 ms since the event.
- Keep the age rule and also send until receiving confirmation of a presented spark. Deliver that receipt at presentation, including a tie with preparation. Repeat with one period of extra receipt delay.

Count zero-length opportunities separately. Among positive opportunities, count missing sparks. Integrate both missed exposure inside the requested interval and excess exposure outside it, including complete omissions. Do not infer brightness or visibility from the exposure. Compare an interval calculation with a second calculation using the first and last lit images. Expect a lost start to defeat a single submission and a held start to make excess exposure unavoidable for any version lighting the first picture.

## Recovering the sound

Keep a second contact at 50 ms. Independently vary receipt of the first sound request from 0 through 64 ms in 1 ms steps, with all four audio phases and both route delays. Each request takes its next available batch. The second request is on time. Use 50 ms as a fixed exclusive deadline for the first accent, known at contact. This test neither predicts the next contact nor adjusts decisions based on its arrival.

Compare a gate on receipt, an output estimate using the short audio route, an updated estimate and a conservative estimate using the long route. Count late accents admitted, timely accents suppressed, ties with the second accent and order reversals. Expect the conservative gate to trade one error for another. No suppressed sound may erase the visible record.

The model omits scanout, mixing within a batch, sensing noise, thread stalls inside a dispatch, gain, masking, actuator waveforms and runtime cost. A player study and measurements on the target hardware would answer different questions.

## Follow-up after the first replay

Two things warranted another pass. With correct forecasts, independently placing each accent closest to the picture still increased three-way spread in some 120 and 144 Hz cases. And none of the gates in the last test ever reversed the two accents. Include sending every request as a fault control for reversal detection.

For the spread test keep the 12 ms cap, all original phases and the two channel delays. Revisit the four rates and add 90 and 180 Hz. Compare the independent choice with a joint search over the 20 feasible pairs. First minimize spread at P. Break ties by earliest first accent, then smallest sum of absolute offsets from P, then earlier audio and finally earlier vibration. Repeat, first discarding pairs with greater spread than immediate delivery at `E = P − D`.

For each choice count larger spreads than immediate delivery at P, at E, at `P + 2D` and in a stress case earlier than the proposed bound at `P − 1.5D`. Also count cases with at least one larger absolute offset than the independent choice at P. Keep the extra delay and the mean spread at P. The joint search must avoid any spread regression at P because sending immediately remains feasible. We expect the constrained search to avoid regressions for every V at or after E. Check the proof against interval endpoints and intervening samples, and report whether the safeguard ever leaves any improvement on the added rates.
