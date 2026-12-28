# Can I see the hit on a phone?

A boot disappeared behind a prompt. Forcing the entire sword into the same safe area seemed like a good fix. It kept the sword visible and moved the camera over 1.5 metres in a single frame.

[Play](../../docs/court/) · [First protocol](desk-plan.md) · [Choice before the second set](desk-pick.md) · [Portrait follow-up](desk-turn.md) · [Group camera guide](../../skills/realism-lab/references/camera.md)

## Reserve the space that is actually occupied

We measured the fighting interface after loading the fonts. Each width and height has four configurations. Each uses keys or touch and regular type or large type with solid panels. Captions are on. On six screen states we captured occupied rectangles for the scoreboard, controls, pause, message, hint and caption. A pair overlaps when it intersects by more than one CSS pixel on both axes.

In the first 32 configurations, 30 of the 192 states had overlapping controls. In the reserved 24, 10 of 144 did. The revised layout had zero on both sets. None had a control outside the viewport. This covers the measured rectangles. It does not cover every locale, character, interaction or device.

Move the bottom row as well as the camera. In short landscape views Parry sits further up the outside edge. Names and scores share one line. The engine reads the heights of the score and control areas and reserves a band above and below the action.

## Keep the body safe. Give steel another window.

We ran the same routes from the [plan](desk-plan.md) through five treatments. At each sample we projected two head points, both heels and toes, the grip pivot and the far end of the steel on **each** character. Use an axis-aligned box plus 3 CSS px on each side for the UI test. Use the whole screen for exits. Each column counts a frame once if either fighter fails. An exit can also be near a box. We use the prompt associated with the attack phase, even when an actual hint might be between messages.

The first set covers 95,840 frames per treatment. The second has 100,992. Both sample the 120 Hz simulation every other tick. Peak depth change measures zoom along the camera axis. Peak eye movement includes the orbit and pivot. Both are in millimetres per sample. Small counts **actor** samples with less than 110 CSS px between the root and a point 1.7 m above it. This is a diagnostic threshold, with no claim that 110 px is sufficient.

| Set | HUD and camera | Feet near UI | Tip near UI | Tip out | Small | Peak depth | Peak eye |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First | Original | 1,940 | 4,819 | 1,536 | 2,843 | 467 | 489 |
| | Updated UI, same camera | 0 | 3,171 | 1,382 | 0 | 467 | 489 |
| | All in one rectangle | 0 | 0 | 0 | 1,841 | 1,556 | 1,562 |
| | Two rectangles | 0 | 0 | 0 | 1,737 | 1,476 | 1,482 |
| | Speed preference | 0 | 4 | 16 | 1,692 | 286 | 491 |
| Second | Original | 20 | 4,464 | 1,909 | 0 | 579 | 602 |
| | Updated UI, same camera | 0 | 3,490 | 1,499 | 0 | 579 | 602 |
| | All in one rectangle | 0 | 0 | 0 | 216 | 1,305 | 1,317 |
| | Two rectangles | 0 | 0 | 0 | 158 | 938 | 947 |
| | Speed preference | 0 | 0 | 88 | 150 | 333 | 631 |

No sampled head or grip hit a box. No sampled head, foot or grip left the screen. The speed preference limits a proposed move relative to the previous depth in camera coordinates, then clamps once more for the body. A final correction or a turn can move the eye further. The 88 exits came from two narrow screens with four configurations each. Across the two there were 12 distinct route and tick pairs. Ten coincided with a sidestep during a side cut.

[First data](desk-fit.json) · [Second data](desk-extra.json) · [Original layout](desk-first.json) · [Revised layout](desk-boxes.json)
