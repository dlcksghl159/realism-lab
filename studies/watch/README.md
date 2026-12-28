# What did the guard actually see?

Walk behind a screen. Turn left, then run the same encounter and turn right. A guard can make a good guess about your exit. If the guess changes with your invisible turn before a new cue arrives, inspect the source of that knowledge.

This series follows one decision from observation through memory to a moving body. It uses a fallible guard. A director with access to the whole level would need a different rule.

| Question | Challenge | Finding |
| --- | --- | --- |
| [Can a visible object disappear?](sight.md) | Change only the point pattern or bar spacing. | All nine checks missed a 67% visible battery. [Move the rails](https://dlcksghl159.github.io/realism-lab/sight.html). |
| [Caught after hiding?](notice.md) | Close the shutter one tick early. | Checking again prevented late alerts in complete cover but lost genuine detections. [Try the delay](https://dlcksghl159.github.io/realism-lab/sight.html#timing). |
| [Can hidden motion change a decision?](#two-hidden-turns) | Change the target behind the shutter. Plant four immediate faults and a delayed one. | The test caught all applicable faults. A guard doing nothing also passed isolation. |
| [Can other runtimes reproduce the rule?](#four-implementations) | Delay reports, duplicate them, change order and reset during delivery. | Four implementations matched the independent schedule across 112,896 decisions each. |
| [What happens after reset?](moving.md) | Let a route to an old goal arrive after a new decision. | An unguarded return moved the body a median 7.44 m after the delayed reset. |
| [What if the target never stops?](follow.md) | Recalculate faster than a path can return. | Under strict cancellation the guard never took a step. Joining a clear part of the new route reached the target in all 576 trials on this floor. |

[Use the actor guide](../../skills/realism-lab/references/actors.md) · [Apply the path checks](../../skills/realism-lab/references/path.md) · [See four actual traces](follow.svg)

## Two hidden turns

The [advance plan](https://github.com/dlcksghl159/realism-lab/blob/62d6fbd/studies/watch/memory-plan.md) gives the scene, signal schedule and prior work. We crossed eight scripts, three eye positions and two turn distances. For each pair the shutter closes at tick 24, the target splits on tick 25 and the positions meet again at tick 144. The guard sees a single torso point in a wide cone. The target never escapes the screen while it stays closed. There is no awareness meter or character motion here.

The [observer](memory.mjs) copies only measured locations into [finite memory](../../skills/realism-lab/scripts/track.mjs). The [checker](../../skills/realism-lab/scripts/witness.py) stops comparing when permitted evidence first differs. [Independent checks](memory.py) reconstruct the signal schedule, projected obstruction, expected states, cues, goal and expiry from the plan. An aim or request here is a desired point. The marker is its horizontal world anchor.

We compared 6,216 paired ticks from the fork through the last common evidence. Hidden coordinates differed on 3,912 of those. The separate response check covers all 23,040 individual decisions including the divergent observations. The faults below are controlled changes to the decision record, not estimates of how often games make these mistakes.

| Change to the output | Pairs with an unjustified difference | First tick | Individual ticks failing response |
| --- | ---: | ---: | ---: |
| Use the current target point during search | 48 / 48 | 25 | 5,232 |
| Change only aim | 48 / 48 | 25 | 5,232 |
| Change only marker | 48 / 48 | 25 | 5,232 |
| Change only path request | 48 / 48 | 25 | 5,232 |
| Request the hidden point sampled at 40 on tick 150 | 24 / 24 eligible | 150 | 96 |
| Stay silent | 0 / 48 | — | 10,548 |
| Keep the previous decision after expiry | 0 / 48 | — | 12,492 |
| Use the last valid report | 0 / 48 | — | 0 |

The delayed fault matters. It first appears six ticks after the two paths rejoin. A test that only checks frames with different target coordinates would have missed every one. The other 24 pairs already had different sensory histories, so isolation made no claim about them.

Each of the six footstep pairs redirected at tick 48. Each of the six simultaneous sound and sight pairs redirected by sight at tick 60. The reopening at 72 and the one-tick glimpse at 96 each redirected six more pairs. In all four cases the two goals differed immediately. Hearing a common grate did not reveal direction. Reset rejected the earlier encounter's packet. Neither a delayed older sound nor an expired sound restored the previous chase. [All counts](memory.json)

### Reproduce the pair

From the repository root with Node and Python 3.10 or newer, run the entire check or write both sides to a local directory.

```sh
python -S studies/watch/memory.py
node studies/watch/memory.mjs .local/watch/pairs
python -S skills/realism-lab/scripts/witness.py .local/watch/pairs/step_0_2400_left.jsonl .local/watch/pairs/step_0_2400_right.jsonl
```

This example has 23 eligible ticks. Move the arrow, the goal or the eye direction on just one side before tick 48. The output should name the first difference. The [skill](../../skills/realism-lab/references/actors.md#fork-a-recording) includes a three-tick example for another game.

## Four implementations

The [second plan](https://github.com/dlcksghl159/realism-lab/blob/b5823e1/studies/watch/ports-plan.md) was written after the JavaScript shutter result and before porting. We kept all 96 paths, then added 96 noisy schedules with original, reversed and doubled deliveries within each step. Ticks range from 24 to 144 Hz. The [reference](ports.py) examines all fresh-on-arrival observations in the current round up to that tick. Only after choosing a winner by observation time, sense and ID does it check expiry. The implementations store only the winning stamp and location.

| Implementation | Runtime tested | Exact decision agreement |
| --- | --- | ---: |
| [JavaScript](../../skills/realism-lab/scripts/track.mjs) | Node 22 | 112,896 / 112,896 |
| [GDScript](../../skills/realism-lab/scripts/track_xz.gd) | Godot 4.8 headless | 112,896 / 112,896 |
| [C#](../../skills/realism-lab/scripts/TrackXZ.cs) | .NET Framework console | 112,896 / 112,896 |
| [C++17](../../skills/realism-lab/scripts/track_xz.hpp) | Windows executable compiled with Zig C++ | 112,896 / 112,896 |

The single-order reference counted 12,788 wrong-round packets, 17,386 packets already expired at delivery, 3,953 simultaneous cross-sense tie opportunities and 483 idle ticks where an older packet still had time left. The winning newer packet had already expired. These 483 ticks distinguish retaining precedence from picking any still-fresh location. The tests compare seven integers per decision. They say nothing about Unity or Unreal integration, animation, path quality, scheduling overhead or which memory rules players prefer. [Input and output digests](ports.json)

Run `python -S studies/watch/ports.py` for the JavaScript and independent reference. Other implementations take two file paths in the [C++](port.cpp) and [C#](Port.cs) harnesses. These example commands use Windows PowerShell, a C++17 compiler, a .NET Framework compiler and a Godot 4.8 console executable on PATH. Adjust compiler names for the local toolchain.

```powershell
New-Item -ItemType Directory -Force -Path .local/watch
zig c++ -std=c++17 -O2 -Iskills/realism-lab/scripts studies/watch/port.cpp -o .local/watch/port.exe
csc /nologo /out:.local\watch\csharp.exe skills\realism-lab\scripts\TrackXZ.cs studies\watch\Port.cs
python -S studies/watch/ports.py --cpp .local/watch/port.exe --cs .local/watch/csharp.exe --godot godot
```

The GDScript [reader](port.gd) and the common streams are copied to a temporary project. The checker compares every output line, then compares the complete input and expected output digests. The three extra readers are optional for an offline JavaScript replay.
