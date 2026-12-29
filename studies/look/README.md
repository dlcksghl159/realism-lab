# The shutter caught the wrong frame

[Open Stick Check](https://dlcksghl159.github.io/realism-lab/look/) · [Bring the controls to your project](../../skills/realism-lab/references/look.md) · [Plan written before the sweeps](plan.md) · [Numbers](results.json) · [Independent arithmetic](verify.py)

Two frames end with the camera facing **6.75°** to the right. In one of them the photographer pressed the shutter at **5°**. Even a perfect comparison of the final poses misses this fault.

| Time | Input on the base sensitivity | Yaw after processing it |
| ---: | --- | ---: |
| 3 ms | Turn right 6° | 6° |
| 5 ms | Zoom in four times, match the center | 6° |
| 6 ms | Turn left 4° | 5° |
| 8 ms | Take the picture | 5° |
| 10 ms | Turn right 7° | 6.75° |

Settling both drags before the shutter gives 6.75° in the photo. Folding all three drags into one and applying the final zoom gives 2.25° in both places. For this test the shutter requests a pose on the input timeline. A game that promises to save the last visible frame should keep that image or its complete draw state. Specify which promise the player gets.

## Where the diagonal went

Push the stick to a quarter of full travel. Sweep 360 bearings one degree apart. The table gives absolute errors for directions that survived. Both circles have the same two thresholds, 0.18 and 0.94. Responses between them are linear.

| Processing | Silent inputs out of 360 | Median error | Largest error | Speed range |
| --- | ---: | ---: | ---: | ---: |
| Hard cut per component | 12 | 22° | 43° | 0–0.25 |
| Remap each component | 12 | 22° | 43° | 0–0.0921 |
| Remap radius | 0 | 0° | 0° | 0.0921 |
| Remap radius twice | 360 | — | — | 0 |

At 45°, travel increases by 0.001 per step. The largest speed change is **0.255** with the cut and **0.001316** with either single continuous remap. A continuous curve alone did not restore the lost direction.

**Reverse the task.** Run along a straight ledge. Hold x at 0.65 and perturb y from −0.10 to 0.10 in steps of 0.005. The component mappings produced exactly horizontal travel in 41/41 cases. Both circular techniques did so in 1/41. This is a synthetic test of axis locking. It cannot tell us whether a player meant to step off the ledge.

**Wear one side.** Suppose the rim reaches only 0.80 to the right. With the 0.94 cap, maximum output there falls to 81.58%. Lowering the global cap to 0.80 restores full speed. It also turns the last 20% of travel on the healthy side into a plateau, up from 6%. Record both directions. [Hypersect's account](https://blog.hypersect.com/interpreting-analog-sticks/) suggests comparing a straight push with a circle that ends in the same place.

### Sending the input through Godot

We followed up with [2,160 synthetic stick pairs](../../tests/look.gd) per version. We sent `InputEventJoypadMotion` through four dedicated actions. Here the outer threshold is **1**, matching the engine. Each action has a 0.18 dead zone. At radius 0.25 two `get_axis` calls lost 12 directions, `get_vector` lost none, and applying a second circular dead zone to that vector lost all 360. The largest vector difference between `get_vector` and our single remap of the action pair before dead zones was below 0.000000085.

These tests run after the device boundary. The OS, controller firmware, the physical housing and a person's range of motion can all change what reaches that boundary. [SpecialEffect's examples](https://specialeffectdevkit.info/input/4_analog_sensitivity/) give reasons to expose these adjustments separately.

## Which second did we integrate?

One second of dragging, split into 1,000 equal displacements. Each is worth 0.09°. Separately, hold a stick at a constant rate of 90°/s. All outputs are degrees.

| Draw schedule | Sum drag | Multiply drag by 60 × frame seconds | Keep last delta only | Integrate rate | Add 1.5° each frame |
| --- | ---: | ---: | ---: | ---: | ---: |
| 30 Hz | 90 | 180 | 2.70 | 90 | 45 |
| 60 Hz | 90 | 90 | 5.40 | 90 | 90 |
| 144 Hz | 90 | 37.5 | 12.96 | 90 | 216 |
| 240 Hz | 90 | 22.5 | 21.60 | 90 | 360 |
| 60 Hz with a 150 ms gap | 90 | 198 | 4.68 | 90 | 78 |

Both unit errors hide on the regular 60 Hz run. The displacement sum assumes complete delivery of drag events. The constant rate requires knowing that the stick was held from time zero.

### A pulse between polls

Turn at 180°/s for 100 ms. Move the starting instant across all 901 integer milliseconds from 0 to 900. Read at the frame boundaries. Repeat at six frequencies, with and without a gap from 400 to 550 ms.

At steady 60 Hz, either holding the previous reading or applying the new one to the preceding interval gave the correct 18° endpoint in all cases. During the turn the largest error reached 3°. During the gap schedule, 50 turns vanished completely with either rule. Maximum intermediate error was 24° holding the previous value and 27° with the new one. Starting the turn at exactly 550 ms assigns 150 ms of turn to a period of rest under the second rule.

Try a turn from 425 to 525 ms. Every poll reads zero, just as if the player never moved. An event replay with both timestamps reproduced the intended path at every sampled boundary across all 10,812 trials. Recovering two timestamps from zeros is impossible. Check what the API actually supplies before promising replay precision.

## Matching the center or matching the edge

Move a landmark from a given screen fraction to center. Start with a 95° horizontal field of view. Repeat with a new landmark at the same screen fraction under 4× optical zoom, a field of 30.52°. Give each treatment the same input travel it took to center the original landmark. The table shows how far the second target still sits from center, as a percentage of the **half-width**. Values over 100% put it off screen.

| Match | Starting at 10% | Starting at 50% | Starting at 100% |
| --- | ---: | ---: | ---: |
| Same angle per input | 29.911% | 139.608% | 231.171% |
| Local center slope | 0.037% | 3.923% | 21.683% |
| Halfway to the edge | 0.817% | 0% | 15.156% |
| Right edge | 2.803% | 9.128% | 0% |

Dividing the two fields of view in degrees gives exactly the edge rule. The two columns of [results](results.json) called `degrees` and `edge` therefore agree. A fixed angular gain still wins for a reversal to a world bearing regardless of the lens. The [derivation](../../skills/realism-lab/references/look.md#choose-a-zoom-rule) assumes a centered perspective camera. [KovaaK](https://www.kovaak.com/sens-scaling/) discusses focal length scaling and [Ubisoft](https://www.ubisoft.com/en-gb/game/rainbow-six/siege/news-updates/3IMlDGlaRFgdvQNq3BOSFv/guide-to-ads-sensitivity-in-y5s3) describes settings across several sights.

At 55° vertical and 4× zoom, a horizontal edge match needs a multiplier of 0.2565 in 9∶16 and 0.4030 in 32∶9. A vertical edge match stays at 0.2696. Center slope uses 0.25 on both axes. Capturing a different area of the display changes the question again.

A [first-person targeting study](https://arxiv.org/abs/2203.12050) measured player performance across sensitivities. Our comparison tests projection and integration only. Use a play session for the speed and precision tradeoff. Ask people to center an eye, follow a moving subject and turn to find a sound. Record misses and corrections separately.

## Reproduce

From the repository root with Node 22, the locked dependencies and Python 3.10 or newer, run `npm run test:look`. The [JavaScript sweep](score.mjs) checks the committed report. The [Python check](verify.py) uses integer ticks and rotated rays. Use `node studies/look/score.mjs --save` only when deliberately revising the study.

For the optional native comparisons, set `GODOT` to the Godot console executable, `CSC` to a C# compiler compatible with the command-line options in [the test driver](../../tests/look.mjs), or both. If needed point `MONO` to the runtime for the compiled test. The script builds in a fresh temporary directory. It compares 4,101 stick inputs, 192 lens setups and 8,256 camera operations with JavaScript. The shared turn and zoom examples also run from the installed skill with `node tests/recipes.mjs path/to/realism-lab`.

Windows results with Godot 4.4.1, 4.5.2, 4.6.3, 4.7.2 and 4.8 stable headless were identical across those versions. In 384 checks of `Camera3D.unproject_position` the largest difference from the intended location was 0.000245 pixels or less. Three.js projected the same 384 rays before and after turning. The largest returned GDScript pose difference was below 0.000031 degrees after conversion to `Vector2`. With the .NET Framework 4 C# compiler the largest pose difference was below 1e-12 degrees. The C# run used the [standalone class](../../skills/realism-lab/scripts/Look.cs). It did not include Unity, an input plug-in, a headset, a physical controller or a display timing measurement.
