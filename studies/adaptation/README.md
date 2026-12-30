# Which end of the label disappears?

Select the middle bin twice. The game draws the same pointer, marker and label both times. **Arrive from the left and the enlarged view cuts into the quantity field. Arrive from the right and it cuts into the ID.**

The missing detail depends on a movement the game screenshot cannot show.

![Two enlarged views of the same bin lose 16 pixels at opposite ends of its label. A stack fits both horizontal approaches. After vertical approaches a row fits and a stack loses 8 pixels.](return.svg)

## The question came from the controls for zoom

We went looking for instructions on moving an enlarged screen while using another application. The [PS5 guide in French](https://www.playstation.com/fr-fr/support/hardware/ps5-accessibility-settings/) says the enlarged region stays fixed in play even with automatic adjustment enabled. [Windows](https://support.microsoft.com/en-us/accessibility/windows/magnifier/chapter-2-choosing-view) and [Android in Spanish](https://support.google.com/accessibility/android/answer/6006949?hl=es) describe both centering on the pointer and panning at an edge. **Edge panning made us add the return trip.**

[How we chose the manuals](plan.md) · [What we could verify, including two misses](reading.md) · [Test design](test.md)

## Does the detail travel with the pointer?

We modeled a 2D board and a 3D shelf with [matching projected locations](geometry.md). Start in the middle. Move past a distant bin, select it on the way back, then select the middle bin again. Approach from four directions. At each of the **eight stops**, can a 320 × 180 crop of a 960 × 540 image contain the active marker and both fields?

After seeing the first results we changed the task. Keep inspecting the **middle** bin while the pointer moves, without selecting the distant one. The path and crops stay the same. Only the required detail changes.

| What moves the enlarged view? | Inspect each selection | Keep inspecting the middle |
| --- | ---: | ---: |
| Stay at the middle | 4/8 | **8/8** |
| Center on the pointer | **8/8** | 4/8 |
| Pan just enough at an edge | 6/8 | 4/8 |
| Stay halfway along a known route | 8/8 | 8/8 |
| Whole game image, no enlargement | 8/8 | 8/8 |

A stationary crop chosen for one route can cover both stops. No single stationary crop this size can cover both opposite distant markers. The experiment supplies the pointer path, even where it would go out of view. The table says nothing about getting there.

Both layouts earned the same totals in both scenes. **They lost different stops.** On a horizontal route with the label below the marker, stacking the fields restored both middle selections under edge panning. On a vertical route with the label on the right, the stack lost both middle selections and a row kept them. [Moving the label to the other side](geometry.md#did-moving-the-label-cause-the-reversal) left each layout with one hit and one miss.

## Try this on a real selection

1. Pick a map pin, inventory slot or world object. Decide whether the current target, a previous selection or both must stay in view. Name the smallest detail that must survive.
2. Use the actual magnifier. Check which pointer or focus it tracks. Leave a game cursor still and move the system pointer, then try the reverse where possible. Record the crop at the display. [Nintendo warns](https://en-americas-support.nintendo.com/app/answers/detail/a_id/44641/~/how-to-use-zoom) that an ordinary Switch screenshot can omit zoom.
3. Reach the same marker from the left and right. Repeat vertically. Inspect **before** the next movement. Save the four crop rectangles in coordinates of the full game image. Replay the trip with a stationary selection.
4. Intersect the returned crops. If their shared region is too small, try a layout for that panel’s direction of travel. If the label can stay open, try panning to read it. Verify the same object is still selected and that the pan did not issue another command.

For the pictured row the smallest pan is 16 source pixels in opposite directions. The vertical stack needs 8. A game that can observe the current view or remember the approach has more choices than a single fixed placement.

## A limit on rearrangement

In the picture the returned crops span x = 200 to 520 and x = 440 to 760. Their shared width is 80. Repeating vertically gives a shared height of 32. A placement that never changes for any of these approaches has **2,560 square pixels** available. Two non-overlapping 56 × 24 cells need **2,688**, even before making room for the marker.

Starting the pan earlier can leave the pointer closer to the opposite edge on return. [See the calculation and all 73 variations](geometry.md#an-earlier-pan-can-take-space-away). We chose these dimensions to expose the failure. This example measures geometry. Device behavior and how someone reads or controls the view remain untested.

## Check it offline

Run from the repository root with Python 3.10 or later.

```sh
python -B -S studies/adaptation/check.py
```

The [checker](check.py) tries possible crop origins independently of the [model](crop.py), compares both projections and checks the [stops](stops.tsv), [insets](insets.tsv) and [drawings](figures.py). One assistant interpreted the manuals. The code cannot validate those readings.

Code is MIT licensed. The original writing, diagrams and tables are CC BY 4.0. Linked publications remain with their respective owners.
