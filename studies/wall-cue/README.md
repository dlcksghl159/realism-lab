# A steady camera and a second knock

Hold forward against a wall for two seconds, release, then press again without backing away. The wall mark stays still. How can a sound system tell that the player tried again?

In this replay a keyboard step fails **before** the mover receives a command. A stick push fails **inside** the mover. Recording both decisions gives each input two chances to sound a bump. At 60 updates per second with one update of release, the cues fall on updates **1 and 122**. Here is a shorter replay.

![Eight updates of two separate runs. Both inputs fail on updates 1–4 and 6–8. The settled wall mark stays fixed and each run sends a cue on 1 and 6.](wall.svg)

## Why test this

A [Unity developer on teratail](https://teratail.com/questions/236869) described repeated penetration and rebound at a wall with visible screen shake. The example below isolates one way a camera can show motion during a stop. The cause in that project remains unknown.

In [section 4.1.2](https://arxiv.org/pdf/2301.08031#page=9), Gonçalves and colleagues describe blind players deliberately bumping into obstacles to learn a layout. Changes in footsteps and collision sounds could reveal a stop. The [d2r-access developer’s December 14 entry](https://github.com/Ali-Bueno/d2r-access/blob/main/docs/radar-readings.md#small-obstacles-and-the-wall-bump-2026-10-11) records a concrete failure. Stick pushes produced a sound. A blocked arrow key sent no movement order, so the detector missed it.

## A wall mark can look steady at one frame rate

For the camera test a point starts 48 counts left of a vertical wall at x = 0. A tile spans 256 counts and projects to 64 pixels. Three moves of 16 counts reach the wall exactly. Both runs then hold forward for 120 updates and retreat for 30. **The first refused move is update 4.** During the hold the keyboard rejects 120 steps and the stick solver clips 120 moves. Each run emits one cue.

For the stick run, imagine the camera receives the attempted endpoint halfway through each update and the settled position at the end. A second camera receives only settled positions. Both display the recorded positions one update late and interpolate linearly between them. The midpoint write is a deliberate stress test. The body always commits the solved position.

The table measures the first camera. Phase is the first sample time in updates from the start of the hold. Travel sums absolute changes between consecutive samples in the two seconds, including endpoints when sampled. Retreat error is the largest deviation from a constant 240 px/s return over the next half second at the same display delay.

| Display Hz | Phase | Leftward offset (px) | Travel (px) | Retreat error (px) |
| ---: | ---: | ---: | ---: | ---: |
| 60 | 0 | 0 to 0 | 0 | 0 |
| 60 | 1/2 | 4 to 4 | 0 | 2 |
| 120 | 0 | 0 to 4 | 960 | 2 |
| 144 | 0 | 0 to 4 | 576 | 2 |

Both 60 Hz traces are flat. One stays four pixels off. At 120 Hz the same history shows every excursion. The settled camera gives zero offset, travel and retreat error on all four schedules. It follows the full 120 px retreat.

## What earns a cue here

This test asks for one event on the first **fully stopped** push into terrain. A key step must fit in full. A stick move adds the conveyor displacement, clips x at the wall and keeps y. Either a refused step or a clipped move provides evidence. The test also requires forward input and zero displacement on both axes, measured before rounding.

A release or a change in x makes another cue possible. Sliding along y preserves the previous decision. A menu suspends movement and cue state. A single update of release between pushes counts as a retry. These are choices for the experiment. A cue for first touch or a repeating wall sound would need different expected times.

Each letter advances one update, starting at 1. All runs start at y = 0.

| Letter | Input in counts |
| --- | --- |
| `K`, `F`, `f` | Forward key, forward stick, reverse stick. Each moves up to 16 along x. |
| `S`, `u` | Stick push of (16, 1) or (1, 0) |
| `B`, `W` | Forward stick plus a belt moving −16 or −32 along x |
| `C` | Belt alone moving +16 |
| `R`, `M`, `m` | Release, menu with forward held, menu with no input |

| Run | Start x | Updates | Cue updates | End (x, y) |
| --- | ---: | --- | --- | --- |
| Two presses | 0 | `KKKKRKKK` | 1, 6 | (0, 0) |
| Two pushes | 0 | `FFFFRFFF` | 1, 6 | (0, 0) |
| Switch input | 0 | `KFFRK` | 1, 5 | (0, 0) |
| Pause | 0 | `FFmMFFRF` | 1, 8 | (0, 0) |
| Belt | 0 | `BBBFBCF` | 4, 7 | (0, 0) |
| Slide | 0 | `SSFFSSFRF` | 3, 9 | (0, 4) |
| Partial move | -7 | `FFfFF` | 2, 5 | (0, 0) |
| Short gap | -7 | `KKRK` | 1, 4 | (-7, 0) |
| Slow approach | -5 | `uuuuuuu` | 6 | (0, 0) |
| Carried away | 0 | `FWFF` | 1, 4 | (0, 0) |

The first four belt updates have identical stick input and body positions. Only the fourth loses motion to terrain. From seven counts away, the stick completes seven counts before stopping on the next update. The key fails immediately, still seven counts away. Its cue reports a blocked step and says nothing about the exact distance to the surface.

## Which shortcuts change the timing

The checker enumerates all 7,776 five-update strings over `K F S B M R` starting at the wall. For this alphabet x never changes. An independent count splits each string at releases and takes the first `K` or `F` in each part. Each alternative changes one decision in the detector. A late event counts once as missing and once as extra. For example, in `KF` the solver alone reports update 2, missing update 1.

| Decision | Strings with any difference | Missing events | Extra events |
| --- | ---: | ---: | ---: |
| Solver only | 3,604 | 3,834 | 1,094 |
| Stationary alone | 2,883 | 1,524 | 3,072 |
| Include slides | 2,883 | 1,524 | 3,072 |
| Every refusal at rest | 3,620 | 0 | 5,292 |
| Require separation | 908 | 916 | 0 |
| Combined | 0 | 0 | 0 |

Checking only for a stationary body misreads `B`. Including slides misreads `S`. The counts match because swapping these letters pairs up the strings. Requiring separation misses the second push in `FRF` even though the control was released.

## Reproduce

From the repository root, run the [Python checker](check.py) offline with the standard library.

```sh
python -B -S studies/wall-cue/check.py
```

It checks the routes, event times, camera samples, result tables and plotted marks without writing files. The counts describe synthetic inputs. This model has one straight wall, exact positions and a fixed scale. It sends events only. It cannot establish audibility, player preference, comfort, or how a particular engine schedules collision and rendering.

To compare a game build, log the attempted move, any refusal and its cause, actual displacement, camera sample time and cue time together. Release and retry in place once, then slide along the wall and back away.

Code under the [MIT License](https://spdx.org/licenses/MIT.html). Text and figure under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
