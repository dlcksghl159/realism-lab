# What do we want the camera to follow?

## What we already know

A review of Wake found a reversal. On the default route A was closer to the buoy on every camera tick, while B was closer to the prescribed follow curve. The [tracking study](../../tracking/) already explains how to integrate a moving target. Here we will check the reversal independently, ask whether the observations supply independent evidence and try to break the ranking. The reversal motivated this study. It was visible before this plan.

## Checks fixed for the follow-up

- Capture the current trial at all five rates. Hold the water at 65% compression with no crossing waves. Use the first four seconds for horizontal motion and check the second four against them. Keep the 125 ms half-life. Measure separate root mean square distances to the target and to the prescribed camera. Count paired wins at the ticks. Check a constant target and a repeated period.
- Reconstruct the trajectory in Python from distances and times. Integrate the exponentially weighted input over a whole period without calling the camera updates. Split at acceleration changes even between samples. Try two integration densities. Compare the target, reference and both camera paths to the JavaScript records. Stop if a position misses by more than 0.000000001 m.
- Test the possible fixed ratio between the two target gaps. If it holds for any constant step, explain why changing the route alone cannot produce independent wins.
- At 24 Hz project the buoy center through the default 2D and 3D views at 1,030 × 726. Compare horizontal distance to image center at all eight seconds of samples. Keep the original offsets and repeat without them. Report how often the choice changes. Inspect the start of braking at 1.75 s and the turnaround at 2 s. This test uses mathematical projections before clipping.
- Try an invented 250 ms interval starting with the target and camera together at rest. Spend half the interval moving, half stationary. During travel use +8 m/s² then −8 m/s² for equal times. Put the motion first, then last. The observed positions and endpoint velocities should agree between runs. Compare both estimates with the camera driven by the full history. Keep either outcome even if one rule wins twice.

Each measure answers a different production question. There is no combined score or claim about who prefers which view.
