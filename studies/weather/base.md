# Before opening the challenges

30 December 2026. Ran [the planned cases](plan.md#base-cases) using `BASE` only in [rain.py](rain.py). No challenge scores yet. All five cases use constant velocities, including the one called Gust.

All rules passed Calm. One apparent vector worked on Ride. In Pier, giving both jobs the camera vector got every streak right while putting splashes in 83⅓% of the truly covered region. That is conditional on cover and averaged across the two speeds. It swapped the same absolute amount of exposed deck in the opposite direction. All rules preserved the total count in all five scenes. The split rule matched both references throughout.

The dolly moves straight into depth relative to the drops. The side view makes every stroke vertical. In perspective the outer strokes diverge by up to 2.47 px on either side. A vertical rule incurs 2.00 px root mean square error there.

Proceed with Brake and Bend unchanged. Keep the history buffer at eight poses even if its interpolation error is large. Check whether a single delayed footprint attains the binary lower bound, as it did on Pier.
