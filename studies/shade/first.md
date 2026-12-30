# The straight shade

[Plan](plan.md) · [Every row](first.tsv) · [Model](../../web/shade/profile.mjs) · [Light test](optics.mjs)

A 280 mm paper strip runs from the top rim to the bottom. Raise the bottom rim 140 mm. Where does the other 140 go?

| At half height | Scale | Pleat |
| --- | ---: | ---: |
| Length of a line along the paper | 140 mm | 280 mm |
| Shortening of a 10 mm half band | 5 mm | 0 mm |
| Maximum loss of circumference | 0% | 8.66% |
| Loss of lateral area | 50% | 4.33% |
| Rings out of place | 0 | 0 |

The fold connects each ring to an inward crease. For angle `a` the half band has height `10 cos(a)` and depth `10 sin(a)`. Its length stays ten. The radius at the crease falls from 100 mm to 91.34 mm at 60°. The lost circumference follows the lost radius. A conical strip uses the **average** circumference of its two ends, so here the area loss is half as large. An inextensible sheet would need somewhere else for that excess to go. We prefer the pleat in this close-up under the [declared length check](plan.md). It remains an approximation.

**Try to catch it with a side view.** Looking exactly along X recovers the full meridian in the image plane. Looking straight at the lantern, the crease recedes along the view. The 28 marks on its center line remain visible in both methods throughout the first run. Even their frontal Y coordinates match. At a 24° turn the same paint can move sideways relative to the ring. At 60° compression the selected mark, halfway along one side of a fold, shifts about 1.76 mm between methods. Tracking only the end collars or counting marks would miss the difference.

## A glowing curtain can hide an early reveal

Keep the same screen irradiance. Aim the beam straight through, then tip it down at 68°. From the front or 24° to one side, with either profile, we find some positive direct return through the flat screen in **61 of 61 poses** under the straight beam and **zero** under the steep one. At half height the straight beam still reaches both profiles. The mean term on the front-facing image of the pleat falls from 0.01333 fully extended to 0.00666 folded. The profile affects the amount of light. It does not remove the spill.

The top of the lit patch is at y = 205. The nearest paper is at least 170 mm behind it. With the steep beam even a ray from the very top falls over 420 mm before it reaches paper depth. The bottom of the extended shade is only 345 mm below that edge. This bound rules out a narrow missed patch between samples. Matching irradiance on a flat screen requires **2.67 times** the incident beam intensity at 68°. This local calculation excludes power lost at a fixture or outside the aperture.

## How to read the rows

- Each pose has 28 straight half bands. On each one, sample 96 directions around the axis and three equal axial subintervals at their centers. The 8,064 samples are a quadrature grid, not 8,064 trials with players. Treat the side as opaque when testing cover. Ignore the top and bottom openings except as gaps. Smooth paper shading, caps, ribs and light bounce are outside the model.
- For a surface point, test the audience ray, its outward normal and a ray back toward the lamp. On each conical span solve `x(t)² + z(t)² = r(y(t))²` and keep roots inside that span, further than 0.000001 mm from launch. For horizontal outward rays the circle at the same height cannot occlude the point again. We model a constant-density screen extending past the lit aperture. The audience rays all pass through that material.
- The screen transmission is 0.28 each way. Use a neutral diffuse reflectance of 0.68. On a visible, illuminated point the additional linear radiance over an empty black backing is `0.28² × 0.68 × max(0, n·l) / (π cos(tilt))`. Weight by patch area and projected cosine. The front screen term cancels between subject present and absent. Absolute values are choices for this test. No measured weave or display is implied.
- `aperture` counts all samples inside the beam path. `faces` adds the light-facing test. `visible` counts samples visible to the audience. `open` adds the aperture to that visible subset and `unblocked` additionally requires the light-facing normal, before checking for another fold. `leaked` adds that last occlusion test. `above` applies the secondary cutoff of 1/255 linear radiance. `positiveArea` and `thresholdArea` are projected square millimetres. The front-facing extended area should be 56,000 mm². The grid gives 56,010 mm².
- `dark` is the extra radiance without a source. `emissive` gives the effect of one unit of emission with the front source off. The latter is 0.28 wherever the paper is visible. Even an ideal beam cutoff cannot hide a luminous object with this screen.
- The input angle is the entire state. The reverse pass checks identical geometry on return. It makes no claim about speed, hysteresis, gravity or observer response.

Run `node studies/shade/first.mjs` with Node 22. The program rebuilds and compares all 488 rows. Keep the two lamp angles, the height rule and both profiles unchanged for the reserved shape.
