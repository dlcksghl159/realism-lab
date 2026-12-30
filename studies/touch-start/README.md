# Why does the stick turn only one way?

**Repeat the same drag at the opposite edge.** If the missing direction swaps, check whether the game tests the touch area again during a drag. If left still fails in the middle, follow the negative signal through the binding. Both faults can coexist. A zero after release hides every failure below.

![Touch layout with a skill button overlapping the movement area. Rechecking the camera area on each drag loses left at the left edge and right at the right edge.](controls.svg)

## Q05 · Where can a drag begin?

In [the Korean Inflearn question](https://www.inflearn.com/community/questions/1169441/6%EA%B0%95-objectmanager%EC%97%90%EC%84%9C-ui-joystick), a larger UI image let the stick relocate beyond its picture. For a floating stick, log the topmost target, pointer ID, base and axis **on press**, before moving. Unity’s [Graphic Raycaster](https://docs.unity3d.com/Packages/com.unity.ugui@1.0/manual/script-GraphicRaycaster.html) is one place to inspect which graphics receive hits.

Press the picture at (128, 256), blank space at (200, 312), then the striped label at (248, 184). Release between presses. Here the picture alone accepts just the first. A blocking label loses only the third. When the base stays at the picture, the blank press registers but immediately gives full speed. Keep that behavior if the design calls for a fixed stick. This challenge requires a floating base under each press with zero initial motion.

The 640 × 360 game uses top-left pixel coordinates. Start movement in [32, 288) × [176, 336), excluding the cutout and Skill. Test every 16 px starting at (8, 8). The wide listener extends to x < 320 and runs before exclusions.

| Press policy | Intended starts / 144 | Extra starts | Of those, stolen Skill taps |
|---|---:|---:|---:|
| Picture only | 16 | 0 | 0 |
| Label blocks | 126 | 0 | 0 |
| Wide listener first | 144 | 36 | 16 |
| Zone with exclusions | 144 | 0 | 0 |

## Q25 · Where does the sign disappear?

The [Q25 source note](../find-it/sources.md) describes a [Taiwanese forum report](https://forum.gamer.com.tw/Co.php?bPage=0&bsn=36730&sn=12652&subbsn=20) of one-way turning with one mapping and both directions with two. The following mechanisms are hypotheses. The mapping count alone cannot identify the cause.

Start facing a landmark. At y = 256, press at the listed x, drag left 24 px and hold for 200 ms. Release, reset the view and repeat to the right. Record **left / right yaw in degrees** before release. Test each integer x from 352 through 607 in both directions. Score against the selected inversion setting.

| Camera policy | x 368 | x 480 | x 592 | Correct / 512 |
|---|---:|---:|---:|---:|
| One signed axis | -12 / 12 | -12 / 12 | -12 / 12 | 512 |
| Two halves | -12 / 12 | -12 / 12 | -12 / 12 | 512 |
| Positive half only | 0 / 12 | 0 / 12 | 0 / 12 | 256 |
| Retest each drag | 0 / 12 | -12 / 12 | -12 / 0 | 464 |
| Both faults | 0 / 12 | 0 / 12 | 0 / 0 | 232 |
| Inverted by choice | 12 / -12 | 12 / -12 | 12 / -12 | 512 |

At x = 368 the left endpoint is 344. A second hit test drops that sample before binding. A positive-only mapping receives −0.5 and outputs zero. Log the raw displacement, acceptance, pre-binding axis and turn rate to tell them apart. If both directions disappear at the right edge, repeat after fixing capture.

Here the radial response rises linearly from zero at 4 px to full at 44 px. A horizontal 24 px drag gives half of 120°/s. Two analog halves combine as positive magnitude minus negative magnitude. [Unity’s 1D Axis composite](https://docs.unity3d.com/Packages/com.unity.inputsystem@1.7/manual/ActionBindings.html#1d-axis) illustrates opposite bindings with buttons. Our analog model is independent.

## Keep the other finger working

Drag ID 17 from (240, 240) to (264, 240) across Skill. Tap (304, 240) twice with ID 9. Reverse ID 17 to (216, 240), then lift. Skill fires on press. Movement values are normalized horizontal input.

| Policy | On crossing | Skill fires | After taps | On reversal |
|---|---:|---:|---:|---:|
| Capture by ID | 0.5 | 2 | 0.5 | -0.5 |
| Retest each drag | 0 | 2 | 0 | -0.5 |
| Clear on any lift | 0.5 | 2 | 0 | 0 |
| One contact total | 0.5 | 0 | 0.5 | -0.5 |

Route each captured drag to its owner until that ID lifts or cancels. See [W3C pointer capture](https://www.w3.org/TR/pointerevents3/#pointer-capture). The tests also hold movement and aim together, then cancel them separately.

For a misplaced button, alternate ten taps each at Skill center (288, 240) and outside (128, 128). The editor origin is (96, 48) with 1.5× scale. Subtract the origin and divide by scale before hit testing. Correct conversion yields 10 center and zero outside activations. Using editor pixels directly swaps those counts. These controls draw on [Q09, Q13 and Q21](../find-it/sources.md).

## Reproduce offline

From the repository root, run `python -B -S studies/touch-start/check.py` with Python 3.9+. The standard-library checker replays the events and checks the tables and diagram geometry without writing files. All counts describe synthetic samples. They measure neither device behavior nor player error rates and establish no diagnosis of the reports.

Text and diagram by Realism Lab contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Python code](check.py) under [MIT](https://opensource.org/license/mit).
