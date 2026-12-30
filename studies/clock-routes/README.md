# The tap sounds late. Which path changed?

Imagine a rhythm game that lines up on a cable. Switch to Bluetooth and the tap sounds late. [Question D12](../doors/probes.tsv) points to the audio route. The Portuguese [Sonolus calibration guide](https://wiki.sonolus.com/pt/getting-started/advanced/offsets) suggests a useful comparison. Watch the crossing of a judgment line with its scheduled sound, then play and check the triggered effect separately.

Now time the live response. In both examples below, the light still arrives 46 ms after contact and the sound slips from 54 to 62 ms. Even a perfect recording of contact, light and sound leaves two explanations.

![Reference and two traces at equal clock rates. A sound delayed by 8 ms gives the same endpoints as 8 ms more input delay and 8 ms less time from cue to light.](paths.svg)

* **Later sound.** Receipt and cue are on time. Trace the path from the cue through scheduling, mixing and playback to the microphone.
* **Slower input.** The callback arrives 8 ms later. A faster picture hides that delay. Trace the input queue and check what made the picture advance. A sound adjustment could restore the measured gap while leaving the callback late.

These are constructed timelines. We measured no hardware, perception or player performance. The second explanation needs two changes. It belongs on the bench whenever a route switch can also change workload or frame timing.

## One return trip

Keep one game clock and one external recorder running. Log when the game receives the input and when it commits the shared cue. That gives four intervals to trace, from contact to receipt, receipt to cue, cue to light and cue to sound.

Take a reference event, switch routes for a matched event, then return to the reference. Use each event's actual timestamp to interpolate between the two references. A constant offset and a constant rate difference between the clocks both cancel from the **change** in each path.

In the [sample](sample.csv), the recorder runs 200 parts per million slower. Over 60 seconds the clocks diverge by 12 ms. Directly subtracting timestamps makes the delayed sound look **4 ms earlier**. The return trip recovers **8 ms later**.

| Evidence in the constructed cases | Result |
| --- | --- |
| Contact, light and sound alone | Identical gaps for both explanations at all nine timings |
| First two events with equal rates assumed | All four changes exact in 18 of 54 cases |
| First two events with the true rate supplied | 54 of 54 |
| Three events with unknown constant rate | 54 of 54 |
| Three events with bounded timestamp errors | All 216 stage intervals cover the injected changes. All 54 nonzero changes keep their sign |

The [protocol](plan.md) crosses six faults or controls with three rates and three schedules. The counts describe that grid. A trustworthy rate and steady reference delays already make two events sufficient. In the automated replay we gave the predictable sound 8 ms of extra lead. It landed exactly on the line while the live effect remained late.

## Try to break the diagnosis

In the reserved case, the mapping between clocks moves ahead by 8 ms around the middle event and returns before the final reference. All four delays stay fixed. The calculation reports **8 ms faster input and 8 ms slower light and sound**. Injecting those three changes under steady clocks yields the same five timestamps.

An independent marker near each event challenges the clock assumption. With ±1 game ms of uncertainty the middle marker misses its predicted time by [6, 10] recorder ms, rounded outwards. The helper withholds the split. At ±5 game ms the range includes zero. Place the marker 20 seconds later and even its raw timestamps match the competing explanation. Passing a sparse clock check proves little.

The unchanged-route control also reproduces the entire delayed-sound trace with a temporary extra wait. Trace the affected stage first. Repeat with reversed routes and unchanged-route controls before blaming the switch.

In a follow-up we pushed each of three cue times by ±0.25 ms and three sound times by ±0.5 ms. All 64 combinations kept the 8 ms delay detectable. With a 1 ms delay, five point estimates put the sound **earlier**. Keeping the error bounds left 48 directions unresolved and correctly identified the other 16. These deliberately extreme patterns have no assigned probabilities.

## Run it

Run these read-only commands offline from the repository root with Python 3.10 or newer.

```sh
python -B -S studies/clock-routes/check.py
python -B -S studies/clock-routes/compare.py studies/clock-routes/sample.csv
python -B -S studies/clock-routes/compare.py studies/clock-routes/sample.csv --bend-ms 8
```

The final command asks what survives an 8 ms clock error budget. For the excursion, all three conditional ranges now include zero. If you have a bound on how much the clock rate varies, [check whether a shorter trial would help](bench.md#choose-the-spacing).

[Set up the bench and read the math](bench.md) · [Inspect the injected events](cases.py) · [Trace impact presentation](../cues/field.md) · [Follow authored markers](../../skills/realism-lab/references/markers.md)
