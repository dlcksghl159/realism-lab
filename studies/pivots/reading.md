# Two reports and two traps

One AI reader, 30 December 2026. I followed [two earlier leads](../first-route/sources.tsv), then searched by operation and symptom. These are web readings. No game, mod, tracking device or imported asset was used. Dates below distinguish the reports from the versions of code inspected.

## What did the maker mean by left?

In [the Brazilian post](https://gmbr.forumeiros.com/t22912-movimento-seguindo-o-mouse) of 29 June 2012 the maker already faces the mouse. The prose names A and S and assigns A to the right. The blank branches in the code are A and D. There is also movement logic involving a wall. The [later exercise](../first-route/questions.tsv) supplies a robot and A/D. We chose A for actor left. A binding reversal changes the expected sign. A wall can change the realized step even when the request is correct.

Searching `GameMaker Brasil lengthdir_y point_direction mover lateral graus` exposed a useful discrepancy. The [monthly Portuguese quick start](https://manual.gamemaker.io/monthly/br/Quick_Start_Guide/Movement_And_Controls.htm) as read assigned right to both 0° and 180° in its final direction note. The [Portuguese LTS direction page](https://manual.gamemaker.io/lts/br/Drag_And_Drop/Drag_And_Drop_Reference/Movement/Set_Direction_Fixed.htm) puts 180° on the left. We use the latter convention and check cardinal displacements explicitly. These pages belong to one manual.

- The LTS references cover [held keys](https://manual.gamemaker.io/lts/en/GameMaker_Language/GML_Reference/Game_Input/Keyboard_Input/keyboard_check.htm), [the room and UI layer exception](https://manual.gamemaker.io/lts/en/GameMaker_Language/GML_Reference/Game_Input/Mouse_Input/mouse_x.htm), [bearing](https://manual.gamemaker.io/lts/en/GameMaker_Language/GML_Reference/Maths_And_Numbers/Angles_And_Distance/point_direction.htm) and [X](https://manual.gamemaker.io/lts/en/GameMaker_Language/GML_Reference/Maths_And_Numbers/Angles_And_Distance/lengthdir_x.htm) and [Y](https://manual.gamemaker.io/lts/en/GameMaker_Language/GML_Reference/Maths_And_Numbers/Angles_And_Distance/lengthdir_y.htm) offsets. The [Godot Vector2 reference](https://docs.godotengine.org/en/stable/classes/class_vector2.html#class-vector2-method-orthogonal) gives an independent way to port the quarter turn.
- [Saim’s archived Portuguese lesson](https://tgmbr.redscreensoft.com/viewtopic.php?t=114) of 29 April 2016 deliberately duplicates X in a pair of components. We tried that mistake. A [separate 2016 maker](https://tgmbr.redscreensoft.com/viewtopic.php?p=8982) asks for a prop at a side offset. This is a different task. An attachment can stay in place while the actor takes the wrong step.
- [Numerical Methods I, lab 8](https://mids.ku.de/oliver/teaching/iub/fall2003/labs/Lab8/lab8.pdf) asks for phase plots under different updates of a planar oscillator. It inspired the repeated-step control. Our tangent has constant speed at different radii. We derive the range drift here for that rule.

## Which part of the camera moved?

[McLoud’s German thread](https://forum.giants-software.com/viewtopic.php?t=185422) of 17 December 2021 reports lost suspension under tracking, a successful per-vehicle reparenting and the wish to avoid repeating it. A reply distinguishes interior suspension from walking bob. A January 2022 reply points to [JanCraymer’s FS22 project](https://github.com/JanCraymer/FS22_HeadtrackingCameraSuspension). Its [Lua file](https://github.com/JanCraymer/FS22_HeadtrackingCameraSuspension/blob/master/HeadtrackingCameraSuspension.lua), read on the default branch, also relinks the tracking node when the suspension setting changes. This is a concrete shared intervention with a valid-node condition. It gives no compatibility guarantee.

Searching `VehicleCamera headTrackingNode activeSuspensionCamera` in the [GIANTS FS22 reference](https://gdn.giants-software.com/documentation_scripting_fs22.php?category=61&class=647&version=script) gave this trace in Script v1_7_1_0. Numbers are Lua lines in the published functions.

| Lines | What to inspect |
| --- | --- |
| 157–193 | With tracking active during load, smoothing is zeroed and the tracking node starts under the position node’s parent. |
| 290–309 | The camera looks up the suspension index. The alternate parent can be aligned with the original one at rest. A torso entry is unusable here. |
| 56, 596, 991–1003 | The camera subscribes to setting changes, reads the setting on activation and can reparent the position node. |
| 425–441 | With a valid tracked rotation, the writer transforms the tracking pose into the camera parent’s frame and sets the camera. |

This suggests a possible cancellation. Changes elsewhere in a game, in a rig or in another writer could change it. Those source lines do not establish the reporter’s exact build. A similar name in [FS25](https://gdn.giants-software.com/documentation_scripting_fs25.php?category=91&class=891&version=script) is insufficient evidence of the same runtime issue. We excluded that version from the model.

A second search, `Seat Suspension funktioniert nur teilweise Headtracking`, found [Flohxx’s German follow-up](https://www.modding-welt.com/forum/thread/20669-seat-suspension-funktioniert-nur-teilweise/) of 21 December 2022. Copying a working index selected the wrong suspension on another vehicle. Changing it to the actual seat entry reportedly restored movement. That changes the test. Try each cab with tracking off too. Record the resolved node and its motion.

The written explanation in [Lynch and Park, Modern Robotics §3.3.1](https://modernrobotics.northwestern.edu/nu-gm-book-resource/3-3-1-homogeneous-transformation-matrices/) distinguishes displacement in space and body axes. [Xbox accessibility guideline 117](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117) recommends control over added camera movement. We keep an independent off position and manual stepping. Neither source measures what a driver of this simulated cab would prefer.
