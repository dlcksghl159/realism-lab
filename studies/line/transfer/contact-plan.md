# Does a time-matched tolerance survive a real import?

Hold the one-second, 60-interval authored engine, reduced-detail engine and wagon still on the test stand. Add an unseen route for the apple crates. The lift travels 25 mm up, 25 mm across, pauses, travels back and down, then pauses. Each leg lasts a sixth of a second. The direction changes and the pauses matter independently. Keep the original positions and shape of each part.

Run the same import first with key optimization off at 60 Hz. Work only on private, non-looping copies. Compare these edits on the native clips in Godot 4.8.

| Candidate | Operation |
| --- | --- |
| Intact | No further change |
| Default | Call the native optimizer with its defaults |
| Strict | Call it with velocity and angle thresholds at zero and precision 6 |
| Position | Reduce linear position tracks within 0.005 mm per track |
| Pinned | Same, with position keys at 0.25 and 0.75 s retained for a hypothetical event |
| Loose | Pinned, with a larger tolerance of 0.050 mm as a negative control |
| Wheels | Only for wheels and axles known to complete one constant-speed revolution, retain every quarter turn |
| Both | Pinned position reduction at 0.005 mm plus the wheel edit |

The 0.005 mm allowance leaves 0.010 mm for two ends that move in opposite directions. The original full-rate clip had sampled joint errors near 0.006 mm. Reapply the [original acceptance test](../transfer-plan.md) after each edit. Report all candidates. The pin times test whether an editor could still address those keys. The default optimizer receives no pin information. Keep the wagon as a negative control with no position tracks.

A quaternion shortcut needs its own check. The endpoints of a full wheel turn can encode the same orientation. Four well-spaced intervals avoid a half-turn tie. Edit only the named wheel components **after** import and check every original vertex. A pass cannot establish how other readers would handle four intervals in a source file. Use the original 60-interval asset in the public kit. This is a small reproduction test with hand-selected models and a synthetic load path.
