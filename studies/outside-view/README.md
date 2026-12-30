# Is a row the same test turned sideways?

Three disks fit beside the action. The beacon is orange, its neighbors are blue, and all the gaps are 4 px. An artist turns the row into a stack. **Has only the arrangement changed?**

At the edge of a flat display, the two layouts can give different angles between the marks. Even when we can match those angles on every frame, a camera move can make it impossible to keep one angle throughout the shot.

![The row gives left and right angles of 2.013° and 1.934°. Both stack angles are 2.275°. Looking at A makes the row radial. Looking at B makes the stack radial.](pair.svg)

## Why test the other layout?

The line from a possible look point to the beacon gives the **radial** direction. Across it is **tangential**. In the diagram A might be the tip of a vehicle, B a waypoint above the beacon. They are the same angular distance from the beacon. Switching the assumed look point swaps the roles of the row and stack without moving a pixel.

[Visual crowding](https://doi.org/10.1167/4.12.12) can make a mark harder to identify when other marks surround it. In a [fixed-gaze experiment](https://yasharlab.com/wp-content/uploads/2025/05/transient-attention-equally-reduces-visual-crowding-in-radial-and-tangential-axes.pdf#page=5), 16 students reported a T’s orientation. Mean accuracy with neighboring letters was 90% across the radial line and 80% along it. The difference varied with spacing.

Here is the reason to keep B. The experiment put the T left or right of fixation, so the horizontal arrangement was **always radial**. Testing a look point above the beacon would separate those two descriptions. It would take evidence of actual fixation and responses to say whether the difference followed the screen or the look point. The diagram cannot predict which layout players will read better.

This [reading of six human studies](evidence.md) changed two tests. We would check **which way the arrow points** separately from **whether it lit up**. We would also keep the main steering task in the comparison. A [game experiment](https://doi.org/10.1177/0018720811400600) found that moving a score reduced the spread of fixations without a significant score gain in its first comparison.

## A 2D beacon near the edge

Use a 1280 × 720 image on a flat 640 mm wide panel. Place an eye point directly in front of the center. The beacon sits on the horizontal midline, 552 px right of center. The outer edge of the right disk reaches a 24 px inset. The original 44 px center spacing works in both layouts at all three seats.

Now keep the beacon fixed and allow each neighbor to slide. Can **all four center separations** make one angle at the eye? Disks may touch. They cannot overlap or enter the inset.

| Eye distance | Left | Right | Above or below | Required minimum | Available maximum | First shift inward |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 480 mm | 2.013° | 1.934° | 2.275° | 2.069° | 1.934° | 4 px |
| 720 mm | 1.542° | 1.511° | 1.634° | 1.486° | 1.511° | 0 px |
| 1440 mm | 0.847° | 0.842° | 0.860° | 0.782° | 0.842° | 0 px |

The first three angles are for the original layout. The next two are the bounds when neighbors may move. At 480 mm the vertical disks need at least **2.069°** to avoid overlap. The right disk has only **1.934°** before it enters the inset. Moving the beacon 4 px inward makes a match possible, at the cost of changing its position. At screen center, all four original angles already agree at each seat.

**A follow-up on pixel snapping.** At 720 mm the middle of the permitted interval takes 42.768 px left, 43.634 px right and 40.335 px vertically. Only 43, 44 and 40 whole pixels respectively fall inside the interval. Those three choices give unequal angles and the vertical disks touch. A control that matches angular centers can sacrifice the visible gap a designer wanted to preserve.

## A beacon attached to a 3D object

Approach an object to the right of the camera. Center the beacon on its projection and keep the disks the same pixel size. All original layouts fit. With a 90° horizontal field of view the beacon moves from x = 184 to x = 552. At the middle seat **every sample admits a match**, yet the first and last require incompatible spacings.

![At 720 mm, the first frame needs at least 1.578°. The last allows at most 1.511°. The intervals have no overlap.](clip.svg)

| Eye distance | Camera | Frames allowing a match | Largest minimum | Smallest maximum | One angle throughout |
| ---: | ---: | ---: | ---: | ---: | --- |
| 480 mm | 90° | 60/61 | 2.343° | 1.934° | No |
| 480 mm | 95° | 61/61 | 2.350° | 4.049° | Yes |
| 720 mm | 90° | 61/61 | 1.578° | 1.511° | No |
| 720 mm | 95° | 61/61 | 1.580° | 3.130° | Yes |
| 1440 mm | 90° | 61/61 | 0.794° | 0.842° | Yes |
| 1440 mm | 95° | 61/61 | 0.794° | 1.731° | Yes |

The wider lens brings the last beacon to x ≈ 506, making more room. It also changes the scene. The camera angle determines where the marker lands. The panel and viewing distance determine what angle it makes at the eye.

## Use the result on a scene

1. **Keep the production layout.** Replay a full control sequence at the intended scale. Mark the first cue, its busiest frame and its disappearance. Check which other details the layout covers with [HUD Check](../hud/).
2. **Hold one quantity steady.** To test the production layout, keep its pixel gaps. To study arrangement at matched angular spacing, measure display width and viewing distance. Recheck snapped positions, glyph size and edge gaps on the final output. Neither test controls every difference.
3. **Separate the outcomes.** For a play test, use matched steering sequences. In one task ask whether a beacon lit up and include trials with no light. In another ask for direction. Count misses, false alarms, wrong directions and steering errors separately. Keep [first attempts](../choice-of-test/worksheet.md) visible when comparing repeats.

### Measure a capture

Mark a beacon, one neighbor and a possible look point. [The calculator](rays.py) takes image width and height in pixels, the physical width of that image in millimeters, viewing distance in millimeters and three points measured right and down from the top left. Assume square pixels, a flat display and an eye point opposite its center. These are example coordinates from the diagram.

```sh
python -B -S studies/outside-view/rays.py --panel 1280 720 640 --distance 480 --target 1192 360 --neighbor 1236 360 --look 997.719 360
```

Change just the last pair to `1192 175.436`. The center spacing remains 1.934°. The angle to the radial axis switches from 0° to 90°. The calculator compares directions in the plane perpendicular to the beacon ray. It uses assumed points and needs no eye tracker.

**Try the corner too.** A follow-up with `--target 1192 88 --neighbor 1192 132 --look 997.719 88` gives 82.190° from the radial axis. Those two lines are still perpendicular in pixels. The viewing geometry explains the difference.

## Reproduce the calculation

From the repository root run `python -B -S studies/outside-view/check.py` with Python 3.10 or later. It checks both tables and drawings offline. [Question](question.md) · [Plan](plan.md) · [Equations in code](optics.py) · [Independent ray checks](check.py)

For the flat midline case, express eye distance in pixels as $D = 1280d / 640$, where $d$ is in millimeters. For a horizontal step $g$ to either side of $x$, take the absolute difference between $\arctan((x\pm g)/D)$ and $\arctan(x/D)$. A vertical step gives $\arctan(g/\sqrt{D^2+x^2})$.

These angles increase as the neighbor moves away. On each arm, take the angle at first disk contact and at the inset. A match exists when the largest lower bound is at most the smallest upper bound. Repeat that intersection across frames to test a fixed angle.

Except in the snapping check, coordinates are continuous. Angles in the tables are rounded after the comparison. An empty interval rules out an **exact** match for this geometry. Whether a small mismatch matters to a player remains open.
