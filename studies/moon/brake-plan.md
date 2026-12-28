# What does a stable stance cost the player?

The [chosen observation window](stride-plan.md) still produced reach clamps in 48 of 768 runs, mostly on reversals. Varying the player motion is a different intervention. Record the price even if it looks better.

## Input to movement

Take the 15 swings per second, 1/30 s observation setting. Keep all 768 command sequences and outcomes from the second study. Keep yaw input immediate. At each fixed tick, move the local planar velocity towards its requested vector by at most acceleration × dt. Use the updated velocity for the entire tick. No smoothing of positional corrections. Use acceleration limits corresponding to 0, 1, 2, 3, 4, 5 and 6 thirtieths of a second to reach 18 cm/s from rest. Zero requests instant velocity. There is no collision response or animation delay in the controller.

Measure a separate full-speed stop and reversal at each simulation rate. From an initial +18 cm/s, request zero or −18 cm/s just before a tick. Report the distance still travelled forward, first tick-end with negative velocity and first tick-end at the target, relative to the start of that tick. Check a six-frame pulse at 60 Hz (100 ms at all rates) from rest followed by release. Report peak velocity, distance after 100 ms and distance after settling.

## Decision

Evaluate motion at all speeds. Keep the shortest ramp that avoids all planted clips and outside-triangle samples, while retaining the knee, foot and direction limits from the second plan. Separately flag choices that take more than 100 ms to begin moving backwards or coast more than 7 mm after release on any tested rate. These are game design limits for a very small toy on a short desk. If they conflict, keep both facts. Check the animation in a new turn or stop before choosing a gameplay controller. This cannot measure human preference or display latency.

[Practical controls](https://www.gamedeveloper.com/design/lessons-from-suzy-cube-mobile-controls-that-feel-great) and [motion tradeoffs](https://theorangeduck.com/page/code-vs-data-driven-displacement) motivate measuring input response. [Godot](https://docs.godotengine.org/en/stable/classes/class_vector3.html#class-vector3-method-move-toward) and [Unity](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Vector3.MoveTowards.html) have vector stepping operators. Apply a limit to velocity to control acceleration.
