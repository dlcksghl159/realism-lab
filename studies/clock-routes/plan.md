# Protocol for D12

This is the design recorded before running the synthetic cases. [The prompt](../doors/probes.tsv) asks which part of a rhythm game changed when the player switched audio routes. The intervention here is an abstract route switch. Neither route represents a particular device.

## Decision

If sound arrives later relative to the picture, which path should get the next instrumented trace? Try to distinguish a delayed sound from a change in input paired with an earlier picture. Keep input scoring and authored target times fixed.

Compare the following evidence on exactly the same three events.

1. Record contact to light, contact to sound and the sound minus light gap on one recorder.
2. Add callback and shared cue times on the game clock. Compare the first route with the second by subtracting the raw timestamp differences as if the rates matched.
3. Return to the first route. Interpolate each reference channel at the middle event's actual game time. Reverse the sign for contact to callback. Keep callback to cue on the game clock.

For each stage, score exact recovery of the injected middle change on point timestamps. For uncertain timestamps require the interval to cover the truth. Check whether the interval excludes zero and in which direction. Leave missing paths open. Count constructed cases only.

## Cases fixed before evaluation

Use milliseconds. Callback times are 1,000 and 241,000 at the ends. Place the middle callback one quarter, one half or three quarters through. Map game time to recorder time with offset 500 and rate difference −200, 0 or +200 parts per million. Baseline contact to callback is 16 recorder ms, callback to cue 6 game ms, cue to light 24 recorder ms and cue to sound 32 recorder ms.

Cross those nine schedules with six cases. Change nothing, add 8 ms to each of the four stages in turn, then add 8 to input and subtract 8 from the light path together. Keep the stage's own units. Repeat with a timestamp radius of 0.25 game ms and 0.5 recorder ms. These are stress values selected for arithmetic, with no claim about realistic distributions.

Pair the later sound with a separate automated target whose attack can be prepared 8 recorder ms earlier. Check if that replay alone detects the live failure. Also drop one sound observation and break one recording segment.

## Challenges set aside

Use the quarter schedule at −200 parts per million. Introduce an 8 ms excursion of the clock mapping across the middle callback and cue. Compare with a genuine 8 ms decrease in input delay and 8 ms increases in both output delays. Try to refute the affine clock model with a separate simultaneous marker enclosed to ±1 game ms, then ±5 game ms, then placed after the excursion. Finally keep the route unchanged and inject the later sound as a temporary workload effect.

A decisive split must survive the stated uncertainties and clock checks. A contradiction, an equivalent explanation or a missing endpoint limits the decision. No listening, preference or perceptual test is part of this design.
