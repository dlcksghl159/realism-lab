# What survives a second press?

Two [earlier leads](../observations.md) suggested a repair and a falling weight. A third from the remaining [Godot examples](https://github.com/godotengine/godot-demo-projects/blob/64e8cd6dd1495acf1dfa1461d632b9b18abeab0e/3d/occlusion_culling_mesh_lod/door.gd#L5-L29) suggested a shutter. That last script turns off a fixed occluder at opening and checks the requested state on completion. We have seen the scripts and expect disagreements below. These tests concern our own contracts. They do not run or rate the engine examples.

## A receipt and a sign

An operator at a ferry landing sends a repair at 0 s and dispatches a crate at 2 s. Each takes five seconds. Both operations must finish precisely once. A single sign shows the last job started until that job finishes. No earlier job can clear the sign after a later one takes it.

1. Use distinct labels, then give both jobs the same printed text. Also try a third job with the first label at 4 s. Check after every event, especially at 5 and 7 s. Keep an independent receipt for every job.
2. Compare unconditional clear, clear by label, cancellation of the older job on replacement and clear by the identity of the latest owner. Record visible errors separately from missing or duplicate work.
3. Use a two-line control where each of two jobs has its own sign. Also let a short new job finish first on a shared sign. Try an explicit alternative brief in which the longest waiting unfinished job has priority. State which recommendations stop working.

## A second fall

A weight drops on a suspended plank during practice. In the plane through the contact point, measure height above the mean plank surface. Start the bottom of the weight at 1.25 m with zero speed and use constant downward acceleration 10 m/s². A stationary support is struck at 0.5 s. Repeat with a moving surface at `0.06 sin(2πt + phase)` m, phase 0 or π/2. This is a prescribed motion. Contact is the first crossing. Stop the weight there.

- Start a second drop 0.25 s after the first. Compare its free flight with a fresh launch at that instant in the same world. Compare the old and new deadlines separately. Inspect interpolation at the cut, 100 ms of attached trail and every contact mark. Treat a hit sound as an event only.
- Also use a previous real strike with an independent ring on the plank that lasts 1.5 s. A practice restart preserves that ring and the plank clock. A full stage reset explicitly removes both. Use both briefs.
- Compare resetting position only, resetting free flight and keeping presentation history, resetting the whole room and resetting just the current attempt including its pending hit. Keep a control with no restart. Check 30, 60 and 120 Hz with the reset instant inserted. Compare the physics at matched ages and keep the first presentation sample after a reset separate. Use a 0.000001 m and 0.000001 s tolerance for analytic values.

## A shutter and a view

Start open. Slide an opaque shutter from left to right in one second. Reopen after 0.75 s at the same speed, then repeat with a third press 0.125 s after that. The shutter reverses in place. Simulate a stale completion delivered at 1 s even if the engine would normally cancel it. Check a closed-only occluder at every presentation in addition to the old deadline. Use 24, 30, 60 and 120 Hz and add the actual presses. Try a run with no reversal.

Compare a timer that always hides the background, a timer that checks only the current requested direction, a check against the actual aperture and a control that always draws the background. Use pixel centers across a 320-pixel opening and count false holes and unnecessary drawing separately. Try a translucent pane that still needs the scenery when shut. An optimization that removes a visible background sample fails the exercise.

## What can earn a place in the guide?

Use all three original scenes. Retain each case in which a locally tempting fix spoils a second observation or a legitimate alternative. Include a reproducible action, a discriminating moment and a reason a different brief might change the answer. The exercise cannot judge how common the problems are, how much performance a cull saves, whether a player notices them or which art direction someone prefers.
