# Is the gap still open?

A toy rover can drive through a 125 mm opening in a dark strip across the floor. At 16 m the strip is thinner than a tenth of a pixel. An artist widens it. Now **every pixel is identical whether the gate is open or closed**.

The problem is at the ends. The treatment added ink to both sides of the line and to both ends facing the gap. Keeping the ends fixed preserved a difference in every one of the 128 alignments we tried at that distance. Longer exposure could still weaken it.

![The same camera with four stroke treatments. At one alignment the strongest open-versus-closed change is 4, 0, 57 or 59 display codes. A graph below shows a moving opening becoming nearly steady but weaker under longer exposure.](gates.svg)

The crops come from the numerical render at a gate center halfway across a pixel, 8.5 sixteenths down a row. The lower plot uses a different horizontal alignment. At the fastest pan a full-frame exposure flattens that trace to 10 codes.

[How mapmakers, type designers and film compositors led to this test](origins.md) · [Protocol and reference calculation](protocol.md) · [Python](check.py)

## Test what the gap tells the player

For every alignment, render the bare floor, a closed barrier and a barrier with a real opening. Keep camera, light, time and filter fixed. Use two signals in 8-bit sRGB codes.

- **Line** measures the largest pixel change from bare floor to closed barrier.
- **Gap** measures the largest pixel change from closed to open. Compare matching pixels first, then take the maximum.

Zero means the two versions collapse to the same displayed values in this model. We also count values below 16 codes as weak and vary the cutoff. These are deliberately optimistic measurements. A player sees only one image and has to find the right spot. They could miss a large difference. The counts do not predict player accuracy or establish a visibility standard.

The camera looks straight ahead from 3 m above a level floor with a focal length of 120 pixels. A top-down 2D map has the same **horizontal** scale at each test distance. The strip is 60 mm thick along the floor. Eight horizontal placements and 16 vertical phases give 128 alignments per cell in the tables below. They sample one scene repeatedly.

## Count disappearances first

At the center instant, compare one binary point sample to the integral over a square pixel. The two zero columns count alignments where the entire closed line vanished. The last column asks a different question about the opening.

| Distance (m) | View | Thickness (px) | Opening (px) | Line zero, point | Line zero, area | Gap below 16, area |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 4 | Map | 1.800 | 3.750 | 0 | 0 | 0 |
| 4 | Camera | 1.350 | 3.750 | 0 | 0 | 0 |
| 8 | Map | 0.900 | 1.875 | 16 | 0 | 0 |
| 8 | Camera | 0.338 | 1.875 | 80 | 0 | 34 |
| 12 | Map | 0.600 | 1.250 | 48 | 0 | 12 |
| 12 | Camera | 0.150 | 1.250 | 112 | 0 | 128 |
| 16 | Map | 0.450 | 0.938 | 64 | 0 | 72 |
| 16 | Camera | 0.084 | 0.938 | 112 | 0 | 128 |

Area sampling stopped complete disappearances. At 12 m the perspective camera still gave a weak opening in every alignment. The opening projects to the same width on both views, but the strip’s thickness falls roughly with **inverse distance squared** in this camera. On the map it falls with inverse distance. A screen-space mark can look clear in a tactical view and fail on the floor.

## Widen the strip

Move the image vertically by 27/16 pixels per frame and integrate over half a frame. Use a plain floor. Compare four designs.

1. **Original** keeps the projection.
2. **All sides** increases thickness to at least 1.25 pixels. Half of any increase also extends each end into the opening.
3. **Across** uses the same thickness and leaves the projected opening boundaries in place.
4. **Map gap** also enlarges an existing opening to at least two pixels at its center depth. A closed barrier stays closed. Apply the rule to both views to measure the cost of treating a camera like a map.

Each entry counts **weak line / weak gap** out of 128 at the 16-code cutoff. Lower is better for each count.

| View | Treatment | 4 m | 8 m | 12 m | 16 m |
| --- | --- | ---: | ---: | ---: | ---: |
| Map | Original | 0 / 0 | 0 / 0 | 0 / 20 | 48 / 94 |
| Map | All sides | 0 / 0 | 0 / 0 | 0 / 4 | 0 / 128 |
| Map | Across | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Map | Map gap | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Camera | Original | 0 / 0 | 96 / 100 | 128 / 128 | 128 / 128 |
| Camera | All sides | 0 / 0 | 0 / 0 | 0 / 128 | 0 / 128 |
| Camera | Across | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Camera | Map gap | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |

At 8 m in perspective, growing all sides removed all 100 weak openings. At 16 m it filled the opening completely. The camera projected 0.938 pixels of empty space. Extending each end by about 0.583 pixels used up more than that. In the same shot, holding the ends fixed retained the line and the gap.

### Change the cutoff

Repeat the 16 m camera comparison using three budgets and an exact equality test.

| Treatment | Gap zero | Below 8 | Below 16 | Below 32 |
| --- | ---: | ---: | ---: | ---: |
| Original | 0 | 128 | 128 | 128 |
| All sides | 128 | 128 | 128 | 128 |
| Across | 0 | 0 | 0 | 26 |
| Map gap | 0 | 0 | 0 | 0 |

A wider opening helps the strictest score but advertises a false clearance. At 16 m, two pixels span 266.7 mm along X. An 80 mm rover centered in the real opening has **22.5 mm** of room on each side. The enlarged version suggests **93.3 mm**. Keep a symbol like that on a route map that only promises passage. For precise steering, retain the real endpoints. Even the Across treatment broadens the line in depth. If contact timing matters, show the actual contact edge separately.

## Watch the line in motion

Test the original 8 m camera strip and the Across version at 16 m. Pan vertically at 3/16 or 51/16 pixels per frame. Both speeds advance the **same fractional phase** each frame. The faster one adds three whole pixels. At an instant this just moves the row numbers. During exposure it changes the region averaged into each row.

Change is the mean absolute step in the gap signal between neighboring frames, including the wrap in each 16-frame cycle. Run is the largest number of consecutive weak frames in any cycle, capped at 16. A run of 16 means that alignment was weak throughout.

| Treatment | Speed in sixteenths | Frame exposed | Change (codes) | Weak gap / 128 | Run |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 3 | 0 | 2.45 | 34 | 2 |
| Original | 3 | 0.5 | 2.45 | 34 | 2 |
| Original | 3 | 1 | 2.58 | 50 | 3 |
| Original | 51 | 0 | 2.45 | 34 | 2 |
| Original | 51 | 0.5 | 0.62 | 128 | 16 |
| Original | 51 | 1 | 0.00 | 128 | 16 |
| Across | 3 | 0 | 10.61 | 0 | 0 |
| Across | 3 | 0.5 | 10.64 | 0 | 0 |
| Across | 3 | 1 | 10.52 | 0 | 0 |
| Across | 51 | 0 | 10.61 | 0 | 0 |
| Across | 51 | 0.5 | 2.70 | 0 | 0 |
| Across | 51 | 1 | 0.03 | 80 | 16 |

The steady trace can be the losing one. At high speed the Across treatment with half exposure reduced change from 10.61 to 2.70 codes and retained every tested gap above the cutoff. A full exposure reduced change further and made 80 gaps weak. At the slower speed, half exposure slightly increased variation. This measures the strongest signal as it moves between pixels. It misses other sources of perceived flicker.

## Put a highlight beside the line

Use the original strip at 12 m with the main pan and half-frame exposure. Put a bright stripe directly under the barrier or touching its lower edge. Keep its projected thickness equal to the barrier’s. Compare resolving the two layers together against filtering the dark mask and bright background separately and then compositing.

Peak error is the largest absolute change in the **closed** image, with the sign of separate minus joint. A positive error makes a pixel brighter. The last columns count weak open-versus-closed signals under each method, and alignments where the classification changed.

| View | Highlight | Peak error (codes) | Joint weak | Separate weak | Changed |
| --- | --- | ---: | ---: | ---: | ---: |
| Map | None | 0 | 20 | 20 | 0 |
| Map | Under | 63 | 0 | 0 | 0 |
| Map | Beside | -33 | 91 | 2 | 89 |
| Camera | None | 0 | 128 | 128 | 0 |
| Camera | Under | 31 | 2 | 128 | 126 |
| Camera | Beside | -5 | 128 | 128 | 0 |

On the map a bright neighbor made the separate pass look successful. It created a darker edge by hiding light that the line never covered. In perspective, with light directly underneath, the same pass leaked light through the closed barrier and weakened the distinction. The [half-pixel calculation](protocol.md#what-the-two-layers-forget) shows why both errors survive even with perfect averages for each layer.

## Move the camera forward

The previous tests slide a fixed projection. Now advance the camera at 5 m/s, recording 73 frames at 30 Hz from 16 m to 4 m inclusive. Reproject at every time sample within a half-frame shutter. Use a plain floor. Put the center of the opening on a pixel boundary, then through a pixel center. Runs here end with the shot.

| Alignment | Treatment | Weak line | Weak gap | Gap zero | Longest weak gap run |
| --- | --- | ---: | ---: | ---: | ---: |
| Boundary | Original | 55 | 55 | 0 | 53 |
| Boundary | All sides | 0 | 37 | 17 | 33 |
| Boundary | Across | 0 | 0 | 0 | 0 |
| Boundary | Map gap | 0 | 0 | 0 | 0 |
| Center | Original | 55 | 55 | 0 | 53 |
| Center | All sides | 0 | 26 | 16 | 25 |
| Center | Across | 0 | 0 | 0 | 0 |
| Center | Map gap | 0 | 0 | 0 | 0 |

Growing every side helped the line for the whole approach. At the boundary alignment, **17 frames** still gave identical open and closed images. Across preserved the distinction on this path. The two cameras share the same level horizon and straight strip. Try a turn, a bend, another depth discontinuity and a much narrower opening before relying on it.

## Leave a lane between two lines

After seeing Across succeed in the first six comparisons, we changed the direction of travel through the opening. The rover now drives **along** a 125 mm lane between two parallel 60 mm strips. This puts the clearance along the camera’s depth axis. The [parallel lines in the map research](origins.md#a-passage-has-a-different-job-from-a-line) suggested this check.

Keep the main pan, half exposure and plain floor. Across grows both strips symmetrically as before. Outward puts the whole increase on the sides facing away from the lane. For the closed control, fill the space between the strips without moving either outside edge. Horizontal position has no effect here, so each weak count covers **16 vertical phases**. The first two columns of numbers give the remaining lane width before filtering. Outward keeps the original width.

| Distance (m) | View | Original (px) | Across (px) | Original weak | Across weak | Outward weak |
| ---: | --- | ---: | ---: | ---: | ---: | ---: |
| 4 | Map | 3.750 | 3.750 | 0 | 0 | 0 |
| 4 | Camera | 2.813 | 2.813 | 0 | 0 | 0 |
| 8 | Map | 1.875 | 1.525 | 0 | 0 | 0 |
| 8 | Camera | 0.703 | 0.000 | 0 | 16 | 0 |
| 12 | Map | 1.250 | 0.600 | 0 | 0 | 0 |
| 12 | Camera | 0.313 | 0.000 | 10 | 16 | 0 |
| 16 | Map | 0.938 | 0.137 | 0 | 12 | 0 |
| 16 | Camera | 0.176 | 0.000 | 16 | 16 | 6 |

At 8 m in perspective, Across erased a lane that cleared the cutoff at every phase. Outward kept it. At 16 m even Outward left six weak phases. Protect the edges that bound the actual decision. If a line separates two narrow lanes, both sides may be protected. In that case try a different cue, such as a moving marker inside the navigable lane.

## Try it in a build

- **2D.** Make open and closed variants using the same centerline. Apply the same width change twice, once with fixed ends and once extending the caps. For vector art check the [SVG cap definitions](https://www.w3.org/TR/SVG/latest/painting.html#StrokeLinecapProperty). A square cap adds half the full stroke width. The experiment extends each end by half the **increase**. Match offsets explicitly.
- **3D.** Mark the true crossing interval in local space. For a floor effect, derive the across-line distance and the along-line opening separately. Apply a screen-space minimum only across the line. Test depth and occlusion before painting any enlarged mark. Verify the visible edge against the collision tick on an approach.
- **Composite.** On a flat patch, compare a single high-resolution pass to drawing a line over an already resolved highlight. Preserve sample positions through the merge for the control. Check before bloom and again after display conversion. Capture one real decision from play and ask people to select an opening with the intended input device.

## Reproduce

From the repository root with Python 3.10 or later, run

```sh
python -S studies/horizon/edges/check.py
```

The [script](check.py) recomputes all seven tables and the [diagram](gates.svg), tests a separate ray calculation and exits nonzero on mismatch. It needs no packages, network or writes. Use `--tables` or `--plot` to print a fresh calculation without comparison. The experiment uses synthetic geometry, neutral grays and double precision. No GPU, display, player, motion history, lens distortion or video codec was measured.

[Research trail](origins.md) · [Test details](protocol.md) · [MIT code](../../../LICENSE) · [CC BY 4.0 writing and diagram](https://creativecommons.org/licenses/by/4.0/)
