# How far does a real tap go?

Our twelve constructed examples were written to challenge a choice. Try it against an independent source of movement. No one in this study played our game.

Use the [Findlater & Zhang ASSETS 2020 data](https://github.com/leahkf/mouseandtouchinput/tree/376fbd0640d99f1ae89d6384a42d51966e4a04f5). It has pointing, dragging, steering and crossing tasks collected in 2015–16. Keep the first two. The researchers named the task. The purpose of a particular motion can remain unclear. A person can attempt a drag and miss.

## Choose what counts before fitting

- For pointing, take the **second** contact. The first activates a starting area. For dragging, use the one contact from press through release. Use only clear event sequences. Require exactly two complete contacts for pointing and one for dragging. Keep one finger or the primary mouse button. Check the task start event. Skip practice, restarts, multiple contacts within a gesture, malformed or ambiguous sequences. Keep failed trials if the requested gesture is still identifiable.
- Account for each exclusion. Repeat on successful trials without recorded errors or spatial outlier flags. Device categories come from the authors. A desktop input need not be a mouse. Keep the recorded XY unit. Screens, devices, browser behavior and physical scale can vary.
- Measure the largest Euclidean distance from the chosen down point to **any** observation through release. Compare with simply measuring down to up. At the same threshold losing the middle can only reduce this distance. Which tasks lose or gain? Ask first at 6 recorded units, the number used in our constructed examples. The unit may mean something different here.
- Test limits 0, 2, 4, 5, 6, 8, 9, 12, 16, 24, 32, 48, 64, 96 and 128. Treat equality as a tap. In block 0 choose the smallest limit minimizing the average of two rates, the fraction of pointing trials called drags and the fraction of drags called taps. Weight trials equally within each task and report both rates. Keep desktop and touch separate. Repeat the choice on endpoints only.
- Take these settings **unchanged** into block 1. Also try the other device group’s setting. People repeat across blocks. The second block gives a new set of trials with some of the same people. The population is not independent. Check how many input sessions survive both blocks. No profiling or demographic subgroup tests.
- Now try these limits on a short trip that returns to its start. The original drag task may have much longer distances than an inventory slot. Check how often even an ideal setting would fail to let a short move begin. Keep actual and constructed trials distinct.

Questions we cannot answer include whether someone meant to cancel, what they could see beneath a finger, which response felt natural or which setting should ship. Keep the ability to choose a method. Compare a long, precise drag with a small adjustment when trying this in a game.

## What was known

We knew [the earlier data description](https://github.com/leahkf/mouseandtouchinput/blob/376fbd0640d99f1ae89d6384a42d51966e4a04f5/Data%20description.xlsx), several published results on pointing and our own examples. We looked at filenames, file sizes, fields, the event order, status counts and types in four example blocks to understand the format. We have not computed movement distances or fitted the limits in this archive. Report any changes to the filters. Keep only aggregate data in the project.

[Leah Findlater and Lotus Zhang](https://doi.org/10.1145/3373625.3417031) published the source data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The analysis choices here are ours.
