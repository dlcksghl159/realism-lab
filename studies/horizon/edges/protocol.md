# Which change would hide a real opening?

[Study](README.md) · [Offline calculation](check.py)

This is a synthetic engineering test. We chose the first six comparisons before computing the sweep. We added the [parallel lane](README.md#leave-a-lane-between-two-lines) after reviewing those results. The design and the results share a release. There is no independent preregistration or participant study.

## The choice

A small rover sees a dark barrier across the floor. The gap is either centered and open or completely closed. Does the approach image still differ from the closed version? Can a treatment make the line stronger while removing that difference? Does a bright stripe behind the barrier change the answer?

Use two comparisons for each camera and alignment. Render the floor alone, a continuous barrier and one with an opening. Measure the largest difference between floor and continuous barrier. Separately measure the largest difference between open and closed states. Compare **the same pixel in each pair** before taking the maximum. A player sees one frame with no reference for subtraction. These are available signals, with an optimistic choice of location.

Encode the gray intensities with the sRGB transfer curve and nearest 8-bit code. Count signals smaller than 16 codes. Repeat at 8 and 32. Record exact collapses as a separate event. These diagnostic cutoffs are choices for comparing treatments. They have no claim to be perception thresholds.

## Paired conditions

- A flat floor has linear intensity 0.16. A bright stripe is 0.96 and the opaque barrier is 0.02. No textures, glare, exposure adjustment, postprocessing, dithering or reconstruction history.
- The strip spans the image horizontally. Its depth is 0.060 m. The open gate is 0.125 m wide. A rover spans 0.080 m. The simulation never changes shape. Every styling operation affects only the displayed strip.
- At distances 4, 8, 12 and 16 m, match the horizontal scale of a top-down orthographic map to a level pinhole camera with focal length 120 pixels and eye height 3 m. The map is redrawn for each scale. One forward-facing view of the 3D strip preserves its projected trapezoidal ends.
- For each fixed-distance comparison shift the projected image vertically. Test eight gate positions across a pixel, starting at the boundary in eighths, and 16 vertical phases at the midpoints of sixteenths. One cycle visits each vertical phase once. The 128 alignments are a coverage sweep of the same scene.
- Compare binary center sampling and integrated pixel area at one instant. For the main styling test integrate a centered half-frame shutter at 27/16 pixels of travel per frame, on a plain floor. Test zero, half and full exposure at slow and fast speeds as well. Keep the camera footprint and motion identical between paired renders. Measure changes in the strongest available signal and runs of consecutive weak frames.

## Interventions

1. Render the original projected shape.
2. Expand until the strip is at least 1.25 pixels thick. Add half the shortfall to each side, including each end facing the opening.
3. Apply the same thickness floor with the same endpoints as the original.
4. As a map-only alternative, also expand a real opening to at least two pixels at the center depth. Keep closed gates closed. Compute how much extra room this advertises in world units.

To isolate compositing, use the original strip. Add a parallel bright stripe with the same projected thickness, first directly under the strip, then adjacent. Compare storing separate filtered alpha and background values with combining them at a shared position and time before filtering.

## Transfer and rejection

Use the original 3D projection in a separate forward camera move from 16 to 4 m over 72 intervals at 30 frames per second. Count both endpoints and try both pixel-centered and boundary-centered openings. Integrate over half a frame and check that increasing the temporal sample count leaves the conclusions intact.

Reject a styling rule for a literal view if it removes a previously measurable opening, invents extra crossing clearance or hides the ends inside a deliberately closed state. Compare both views and examine weaker diagnostic cutoffs before inferring any improvement. A map symbol may deliberately exaggerate an opening if the route is real and the map does not promise exact steering clearance. No amount of improvement to the line alone establishes that the opening is legible.

## Reference calculation

The following details describe the implementation used for the published run. [Inspect the code](check.py) or [read the measurements](README.md).

### Project the floor

Let `D` denote the horizontal distance along the view axis to the strip center, `W` its thickness along the floor, `G` the opening width, `H` the eye height and `f` the focal length in pixels. A point on the ground at world coordinates `(X,Z)` projects to `(f X/Z, f H/Z)` relative to the horizon and centerline. Measure vertical distance `s` down the image from `y₀ = f H/D`. The horizontal half-width of the opening varies across the strip.

```text
Camera
    low  = f H / (D + W/2) − y₀
    high = f H / (D − W/2) − y₀
    half gap(s) = f G / (2D) + s G / (2H)
    thickness = f H W / (D² − W²/4)

Map
    low  = −f W / (2D)
    high = +f W / (2D)
    half gap(s) = f G / (2D)
    thickness = f W / D
```

For a thickness floor of 1.25 pixels let `r = max(0, (1.25 − thickness)/2)`. Replace the limits with `low − r` and `high + r`. For All sides, subtract `r` from the half gap and clamp at zero. For Across, keep the original half gap function. For Map gap, add `max(0, 1 − f G/(2D))` to that function only when open. At the projected center these alterations are exact. Near the ends the camera still gives a slight taper across the added thickness.

### Integrate a square pixel over time

Let `L` be the total vertical travel in pixels during a centered exposure. A unit pixel starts at row coordinate `u` relative to the strip center at mid-exposure. For any fixed `s`, the amount of shutter time during which it lies in the pixel is

```text
weight(s) = length(intersection([u−s, u+1−s], [−L/2, L/2])) / L
```

When `L = 0` use a weight of one on the pixel interval and zero outside. Horizontally, intersect the opening interval with the unit column. Its overlap length is the missing fraction `g(s)` at that height. For an open gate the dark coverage is the integral of `weight(s) (1−g(s))` across the strip. For a closed gate use `g = 0`.

Split at the strip edges, the bright stripe edges, each shutter-weight corner, each opening edge crossing a column boundary, and any closure of the gap. On each piece both factors are linear or constant. Two samples at the midpoint plus and minus the half-length divided by `√3`, weighted by that half-length, integrate their product exactly up to floating-point rounding. This is one-dimensional Gaussian quadrature after exploiting the simple geometry. It does not solve arbitrary moving polygons.

Only the column containing the gap center is needed to find the strongest change. Every row of the opening is symmetric about the same X. The overlap with a column decreases with distance from that X. The bare and closed states are constant across the row, and encoding preserves order. The adjacent column ties at a boundary. The diagram evaluates all 11 columns. A slanted centerline or a varying background along X would invalidate this shortcut.

The point control tests the middle of each pixel at mid-exposure. Include the low edge, exclude the high edge and treat an exact opening endpoint as closed. The reference integrates over the whole pixel. All paths convert the final linear gray with the [sRGB transfer function](https://www.w3.org/TR/css-color-4/#color-conversion-code), multiply by 255 and round to the nearest integer with half steps rounded up.

### What the two layers forget

Let `C` equal one where the dark strip covers the sample and zero elsewhere. Let `S` indicate the bright background stripe. Write `< >` for the combined space and shutter average. Define intensities `I = 0.02` for the strip, `B = 0.16` for the floor and `P = 0.96` for the bright stripe.

```text
joint    = I <C> + B (1−<C>) + (P−B) (<S>−<CS>)
separate = I <C> + B (1−<C>) + (P−B) (<S>−<C><S>)
separate − joint = (P−B) (<CS> − <C><S>)
```

In a pixel where each layer covers half the area, the line may cover the bright half exactly, or the two may lie side by side. The correct results are **0.09** and **0.49**, respectively. The separate estimate gives **0.29** both times. It has lost the covariance of the two masks. This can also happen over time. If a bright reflection and a dark cable move together, compare them at the same subframe before averaging. The [film sources](origins.md#what-a-matte-throws-away) explain the assumption behind this failure.

### Parallel lane follow-up

Place four strip edges at depths `D ± G/2` and `D ± (G/2 + W)`. Project each edge individually, then sort the four screen coordinates. For each strip compute the shortfall from 1.25 pixels independently. Across adds half of each shortfall on each side. Outward adds all of it outside. If the expanded bands touch or overlap, treat them as a single opaque band. Otherwise integrate each band separately and add the light lost to each. The code verifies that opening the lane restores a linear amount of light equal to its remaining projected width times `B − I` in every column.

### Cross-checks

- The [code](check.py) checks the half-pixel example and the total light removed in a column of the closed strip. A vertical translation and normalized shutter preserve that linear integral. The peak code can still change.
- A second calculation sends sample positions back to the ground. For each of two views, two highlight placements, 8 and 12 m, and two rows, it tests 251 vertical positions and 257 times. It counts 521 horizontal subpixel centers with a binary search using the world-space width and sampled depth. This independent lattice agrees within 0.001 linear intensity for the bare, closed and open values at those 16 pixels. The check uses the original shape, X phase 1/8, Y phase 31/32 and travel 27/32 pixels per exposure. It is a finite cross-check.
- For the moving camera use frame index `n = 0…72` and subframe offset `t` in `[−0.25,0.25]`. The center depth is `16 − (n+t)/6` meters. Reproject the strip and integrate exact pixel areas at 64 equally spaced temporal midpoints. For each tested center column, the 32-sample version agreed within one code on every pixel and gave the same decisions at 16 codes. The moving camera result is a converged numerical comparison over this grid, with no guarantee for another shutter or path.
