# Does resetting the parent sample the final child pose?

This follow-up was designed after the [separate Godot measurements](engine.tsv) in the [first plan](plan.md). They do not tell us whether a reset made **between** moving the parent and evaluating the new clip is safe.

Run the same Godot 4.8 headless project at 60 physics ticks and 240 process calls per second. Warm both interpolation queries. Start at the old pier with the actor at −60°, no compensating offset and the turn clip held at a 16° breast lead. At tick 0 move the actor to the new pier at +60° and request the neutral clip. Use manual playback.

| Case | Order after the request |
| --- | --- |
| none | Evaluate at zero elapsed time |
| early | Reset the actor, then evaluate |
| late | Evaluate, then reset the actor |
| twice | Reset, evaluate, reset again |
| delayed | Reset but defer evaluation until tick 1 |

Record actual actor and breast headings and both interpolated transforms before, during and after landing. Use the first interior phase at 0.25 as the main comparison. Apply the original 1° and 1 cm bounds. Also measure the signed angle of the interpolated breast relative to the interpolated actor.

If the early reset captures the old local pose, simple linear angular interpolation predicts about +12° of local lead at phase 0.25. If the final pose replaces both endpoints, expect 0°. Keep deviations and equality. A late or repeated reset may prove redundant. The controls check ordinary interpolation and a source that is deliberately still wrong. This test uses queried transforms only. It cannot demonstrate the output of a particular rendering backend or another engine.
