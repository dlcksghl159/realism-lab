# How much of the view comes back?

[Two tasks](README.md) · [Source plan](plan.md) · [Exact setup before the run](test.md) · [Every stop](stops.tsv)

![Two horizontal crops overlap by 80 pixels on a flat board. Two vertical crops overlap by 32 pixels on a projected shelf. Each shows the same central marker.](views.svg)

The drawings are schematics. Only the marker and two cells enter the test. The two scenes share the same five projected anchors. For instance, the shelf uses a focal length of 432 pixels and places one bin 8 units to the right at depth 18. Its horizontal displacement is 432 × 8 / 18 = 192 pixels. The opposite bin uses half the depth and half the lateral displacement. We tried **both axes in both scenes**.

## Follow the left edge

Keep the full picture fixed. Write the crop as a pair of x coordinates. Begin with 320 to 640. Move the pointer left from 480 to 200. The crop slides left until it spans 200 to 520. Move to 288, then back to 480. Both positions are already inside, so neither move pans the view.

The final row occupies 424 to 536. It loses its last 16 pixels. Repeat from the right and the crop spans 440 to 760. The same row loses its first 16. The field values never changed. We use **box containment**, so even clipping only a blank margin counts.

Try it from the repository root. The two crop rectangles have the form left, top, right, bottom in source pixels.

```python
from studies.adaptation.crop import Box, intersection, shift

west = Box(200, 180, 520, 360)
east = Box(440, 180, 760, 360)
marker = Box(472, 262, 488, 278)
row = Box(424, 286, 536, 310)
print(intersection(west, east).size)  # (80, 180)
print(shift(west, marker, row))       # (16, 0)
print(shift(east, marker, row))       # (-16, 0)
```

A positive x shift moves the crop to the right. If the combined bounds exceed the crop size, `shift` raises `ValueError`. Use rectangles inside the game output. This example assumes the game selection survives the shift. Check that separately.

## Did moving the label cause the reversal?

We put the label below a marker on a horizontal route and to its right on a vertical route. After seeing the results, we tried both placements on both routes. Each cell below counts the two **middle** selections with edge panning and zero inset.

| Approach | Label position | Row fits | Stack fits |
| --- | --- | ---: | ---: |
| Horizontal | Below | 0/2 | 2/2 |
| Horizontal | Right | 1/2 | 1/2 |
| Vertical | Below | 1/2 | 1/2 |
| Vertical | Right | 2/2 | 0/2 |

Placement matters. A row is too wide for both horizontal approaches at once, wherever we put it. A stack is too high for both vertical approaches at once. Even the smaller dimension can go to waste if we put the label on the wrong side.

## An earlier pan can take space away

Suppose the pointer must stay at least `m` pixels inside the viewport. Let `C` be the crop length along the route and `D` the excursion from the middle. The excursion goes farther than half the crop without hitting a screen limit. The path back is monotone.

1. On the outward move the crop must travel an extra `m` pixels. On returning all the way to the middle, that would leave just `C − D − m` pixels to the nearer edge.
2. The return itself may have to pan. If so, it restores precisely `m` pixels on that side.
3. The final margin is therefore **max(m, C − D − m)**. Mirror the approach and the common span is twice this value.

For a column, `C − D` is 180 − 164 = 16. At inset 0 the shared height is 32. At 8 it drops to 16. At 12 it rises to 24. A 24-pixel row goes from fitting to failing to fitting, with no change to the row.

| Arrangement at the middle | Failing insets among the 73 tested |
| --- | --- |
| Across, row | 0–55 |
| Across, stack | 13–27 |
| Column, row | 5–11 |
| Column, stack | 0–23 |

[All 73 cases](insets.tsv) include the shared width for horizontal approaches and the shared height for vertical ones. The four fit columns use 1 when the full marker and label fit after both approaches. The far stops passed at every inset. The inset describes an assumed rule for moving the viewport. No manual supplied these margins.

## Audit

[stops.tsv](stops.tsv) contains all five view policies at zero inset. Each row records the approach, arrangement, policy, stop, crop edges, marker fit, label overhang on each edge, minimum signed pan and joint fit. The last column is the exploratory control where the middle bin stays selected at both stops. It was added after the first comparison.

The [checker](check.py) searches every integer origin **on each axis** and takes the closest legal one. These axis-aligned constraints separate, so the two choices give the minimum pan. It compares that result with the [interval calculation](crop.py) and requires identical stops across the two scenes. The 80 recorded stops are the common result. Four base policies plus 73 variants of edge panning give 2 × 4 × 2 × 2 × 77 = 2,464 checks across scenes, approaches, layouts, stops and policies. The pinned control reuses those positions.

Nothing here models delayed tracking, partial lenses, font legibility, the visibility of an entire object or whether moving between stops is practical. If the UI offers another route to the same detail, test it as a separate task.
