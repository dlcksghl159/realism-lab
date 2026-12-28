# Can I see the hit on a phone?

A boot disappeared behind a prompt. Forcing the entire sword into the same safe area seemed like a good fix. It kept the sword visible and moved the camera over 1.5 metres in a single frame.

[Play](../../docs/court/) · [First protocol](desk-plan.md) · [Choice before the second set](desk-pick.md) · [Portrait follow-up](desk-turn.md) · [Group camera guide](../../skills/realism-lab/references/camera.md)

## Reserve the space that is actually occupied

We measured the fighting interface after loading the fonts. Each width and height has four configurations. Each uses keys or touch and regular type or large type with solid panels. Captions are on. On six screen states we captured occupied rectangles for the scoreboard, controls, pause, message, hint and caption. A pair overlaps when it intersects by more than one CSS pixel on both axes.

In the first 32 configurations, 30 of the 192 states had overlapping controls. In the reserved 24, 10 of 144 did. The revised layout had zero on both sets. None had a control outside the viewport. This covers the measured rectangles. It does not cover every locale, character, interaction or device.

Move the bottom row as well as the camera. In short landscape views Parry sits further up the outside edge. Names and scores share one line. The engine reads the heights of the score and control areas and reserves a band above and below the action.

## Keep the body safe. Give steel another window.

We ran the same routes from the [plan](desk-plan.md) through five treatments. At each sample we projected two head points, both heels and toes, the grip pivot and the far end of the steel on **each** character. Use an axis-aligned box plus 3 CSS px on each side for the UI test. Use the whole screen for exits. Each column counts a frame once if either fighter fails. An exit can also be near a box. We use the prompt associated with the attack phase, even when an actual hint might be between messages.

The first set covers 95,840 frames per treatment. The second has 100,992. Both sample the 120 Hz simulation every other tick. Peak depth change measures movement along the camera axis. Peak eye movement includes the orbit and pivot. Both are in millimetres per sample. Small counts **actor** samples with less than 110 CSS px between the root and a point 1.7 m above it. This is a diagnostic threshold, with no claim that 110 px is sufficient.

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

## Predict a committed sidestep

We tried a closer angle to the player's back and different smoothing, then opened the forecast limit to 1.37 times the neutral depth. Finally we let a committed sidestep request space for the actor's next location, using the existing motion curve over the next 19 ticks. It anticipates no commands. This is a soft target because interruptions, contact or a wall could change where the body ends up.

These are 32 more routes on 20 portrait configurations. Each has 336,640 frames per setting at 60 Hz and 135,040 at 24 Hz. Threat counts frames where the enemy tip left during a side cut or overhead cue. It is a subset of exits. Run is the longest consecutive sequence of frames with either tip out. A slower sample can miss a short excursion and it also changes the response of the filter.

| Hz | Camera | Tip out | Threat | Run | Small | Depth travel in m | Peak eye in mm |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 60 | Speed preference | 120 | 80 | 4 | 1,085 | 857.427 | 723 |
| | Angle and smoothing | 204 | 68 | 4 | 923 | 1,173.679 | 674 |
| | Also extend forecast | 68 | 68 | 4 | 1,286 | 1,322.567 | 674 |
| | Also predict step | 0 | 0 | 0 | 1,633 | 1,429.497 | 674 |
| 24 | Speed preference | 0 | 0 | 0 | 419 | 846.176 | 1,807 |
| | Angle and smoothing | 49 | 9 | 1 | 356 | 1,131.048 | 1,684 |
| | Also extend forecast | 9 | 9 | 1 | 509 | 1,323.994 | 1,686 |
| | Also predict step | 0 | 0 | 0 | 641 | 1,434.382 | 1,686 |

[Portrait data](desk-portrait.json) · [Further tuning and final protocol](desk-choice.md)

## Test a different cadence

We kept the step forecast and slower orbit, restored the original angle and retreat rate, and left a little more room at rest. Only views narrower than 0.9 width to height get those changes. We reserved 40 more routes for this last check.

| Cadence | Camera | Frames | Tip out | Threat | Run | Small | Travel in m | Peak depth in mm | Peak eye in mm |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 120 Hz | Speed preference | 840,800 | 536 | 404 | 9 | 1,175 | 805.863 | 165 | 387 |
| | Game | 840,800 | 0 | 0 | 0 | 2,012 | 680.187 | 167 | 363 |
| 30 Hz | Speed preference | 210,400 | 100 | 92 | 2 | 290 | 794.554 | 638 | 1,532 |
| | Game | 210,400 | 0 | 0 | 0 | 470 | 670.065 | 501 | 1,440 |
| Uneven | Speed preference | 336,800 | 114 | 94 | 2 | 422 | 778.261 | 1,029 | 2,860 |
| | Game | 336,800 | 0 | 0 | 0 | 747 | 652.762 | 638 | 2,640 |

No other landmark left the frame and none hit a UI rectangle on these portrait routes. In exchange, there are more small figures. The largest eye step still spans 2.64 m on the uneven schedule. A fast orbit can be uncomfortable. These are correlated samples of a limited set of authored actions in one arena. The camera consumes elapsed **simulation** time in this test. Recheck real timing, interpolation, occlusion, finger placement and comfort on target hardware.

On rerunning both older sets, no tip left. **Four frames near the UI remained** in the first set. We used those sets during development. Keep that distinction when quoting the [new results](desk-mixed.json).

## Reproduce

From the project root after `npm ci`, run `npm run test:desk` to compare all stored rows and check the underlying [frustum solver](../../skills/realism-lab/scripts/framing.mjs) against an independent enumeration of 8,192 cases. `node studies/court/desk-fit.mjs --sweep` prints the five span trials. Units in the JSON are CSS px and mm, with travel summed after rounding each configuration.

The projection uses stored rectangles. To recapture those separately with the project's Chromium, use `node studies/court/desk-boxes.mjs --first` and `node studies/court/desk-boxes.mjs --revised` from a full clone. Fonts, browser builds and platform rounding can affect the coordinates. Without a revision flag, it compares the current layout to the revised rectangles. Use `--write` only when intentionally replacing a snapshot.
