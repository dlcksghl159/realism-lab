# How blurry is a reflection where two parts touch?

A bright lamp is several centimetres above the board. A brass foot is almost on it. Blurring both reflected images by the same screen radius destroys this cue. Test which approximation to carry into the game. Keep clipping separate from filtering. [The water check](../docks/water.md) already exercises the former.

## Test bench

Take the center of a 512 by 512 planar reflection looking at the origin, vertical field of view 36°. The receiving surface lies at y = 0. Place a camera 24 cm away, looking down at 18, 40 and 70 degrees. Mirror the camera. Reflect a separate horizontal panel at each of four heights over the receiver, 0.15, 1.5, 6 and 18 cm. The panel is a linear grid of sinusoidal test signals in three directions, with projected center periods of 8, 16, 32, 64 and 128 texels. Change the two independent normal slopes together. Use Gaussian standard deviations 0.012 and 0.035. Keep every combination, including grazing views.

For the reference, take deterministic area samples in the two-dimensional normal slope distribution. Reflect the incident direction exactly, intersect each outgoing ray with the panel, then project the hit back into the virtual camera. Discard rays missing the plate and record the count. Evaluate the periodic signals at the continuous hit addresses. This isolates spatial filtering. It does not approximate a complete scattering function.

## Candidate filters

Generate linear RGB8 mip chains on the GPU. Evaluate three signal directions in RGB from the same sample addresses. Average absolute error over 16 evenly spaced phases, three directions, both slope scales, five periods, three angles and four heights. Keep the phase-by-direction samples. Also show the means by height and angle.

1. Always sample mip zero.
2. Use a slope-dependent isotropic mip with an assumed height of 6 cm.
3. Use the actual height in the same isotropic approximation.
4. Use four weighted taps along the wider axis of the predicted angular footprint. Let the mip handle the transverse extent.

For small normal tilts, the reflected ray changes by approximately twice the tilt in the plane of incidence. A transverse tilt contracts by the cosine to the surface normal. The angular perturbation subtended at the virtual eye is reduced by the fraction of the ray **past** the receiver. At the center the common factor is the height of the object divided by the sum of the eye and object heights. Do not tune the widths on the results. Prefer the lowest mean error if the method also improves over the common-height blur in the lowest and highest strata. Report any strata hurt by it. Check the chosen method against real in-game footage before retaining the extra pass.

## Boundaries

This test supplies an exact hit height. A plane with a high-frequency pattern has no holes, overlapping reflected objects or off-screen loss. The result cannot establish appearance on a real material, visibility at a depth discontinuity, a GPU budget or camera-edge behavior. Test the scene separately, keep a no-pass fallback and count the overhead.
