# The pin and the wind have their own clocks

[Back to the pennant](README.md) · [Drive](paths.mjs) · [Input comparisons](inputs.tsv)

If a scarf looks different after a rate change, replay the saved shoulder poses first. A faster solver can receive the same endpoints as before, or it can see additional turns of the shoulder. Those experiments answer different questions. [MathWorks’ description of external input sampling](https://www.mathworks.com/help/simulink/ug/specify-how-to-load-simulation-input-data.html) distinguishes interpolation and holding a sample from the solver’s own time steps.

## Fix the inputs for the first comparison

[Wake](../../../web/wake/motion.mjs) holds the buoy at the same horizontal location in the pennant trial. Four support heights determine its tilt. The mast anchor in body coordinates is (0.126, 1.433, 0) m. At 0% steepness the main wave still rises and falls. Crossing waves introduce two more frequencies.

Let p(t) be this mast position. At simulation tick i and rate f, save both p(i/f) and p((i + 1)/f). For fraction u of the tick the solver uses the chord between them. At each substep end it samples the pin on that chord. The free points receive the same world acceleration throughout the tick. For time t in seconds the underlying field is

```text
a = 2πt / 8
g(t) = (25 + 5 sin(19a), −9.81 + 7 sin(11a), 4.8 cos(13a)) m/s²
```

A, B, R, F and T all use g(i/f) for that tick. In the [force integration](force.mjs) even the last stage at the right boundary uses this value. The first stage of the next step there switches to the next tick’s value. Mixing sides at a jump would change the input.

## Then change each clock separately

For the six detailed settings we computed four [spring trajectories](springs.md). **L** uses the linear chord and **C** evaluates the mast at the integration stage time. **H** holds the acceleration and **V** evaluates it at the stage time. LH is T in these settings. All four use 11,520 steps per second with the same initial state and warm-up.

| Sea and rate | Change wind only, LV | Change pin only, CH | Change both, CV |
| --- | ---: | ---: | ---: |
| 0%, off, 60 Hz | 4.107 | 0.046 | 4.107 |
| 65%, off, 30 Hz | 8.484 | 1.053 | 8.541 |
| 90%, off, 60 Hz | 4.487 | 4.014 | 5.501 |
| 90%, crossing, 15 Hz | 17.941 | 43.760 | 45.254 |
| 90%, crossing, 60 Hz | 4.406 | 16.690 | 16.450 |
| 90%, crossing, 90 Hz | 4.448 | 13.935 | 14.831 |

Each entry is RMS tip movement in mm **from LH** at matching ticks. The larger effect changes with the scene. These distances cannot be summed to recover the joint effect. Against CV in the 60 Hz pilot, the unchanged B recording measures 33.38 mm instead of 25.12 mm against LH. B still lies closer than A in every whole-loop comparison.

## Control the observation times too

For the 90% crossing sea we retained the same 120 observations at 15 Hz across three drive rates. The [LH targets](common.tsv) differed by 36.15 mm RMS for 15 vs 60 Hz, 35.22 mm for 15 vs 90 Hz and 13.73 mm for 60 vs 90 Hz. With both inputs evaluated directly, all three CV runs agreed at those times. They used exactly the same numerical grid. This is a control for accidental timing changes.

Across the 24 input runs the largest second-to-third-loop RMS difference was 0.00413 mm or less. This checks the remaining transient at the sampled tip. The drawn loop wraps by indexing, which alone cannot establish settling. See also the separate [inactive slider test](../history.md) and the [world-space display check](display.md).
