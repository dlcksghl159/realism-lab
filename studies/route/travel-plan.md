# Can we keep the view clear without a sudden zoom?

The corrected depot proxies passed the sampled sight checks. In the fastest contraction on the ordinary drives the camera still retracted 1.47 m in one 120 Hz step. The rotating stress shot reached 2.91 m. A clear shot can be unpleasant in motion.

## Geometry and development

Retain the floor, heading and tick trajectories from the three courier runs. Separate deliberate changes to the heading from changes to the camera radius. Use the 96 shot traces in the original trip and forward orbit grid for development. Measure both the 48 normal drives and 48 orbits. An automatic cue is permitted only in the normal drives. Never steer a manual orbit to make a result look smoother.

Compare the current exact pyramid sweep and damped release with a causal forecast of future clearances, a gate-aware automatic turn, and their combination. The near sensor is the convex hull of the eye and near rectangle. Use the exact current sensor cast as a hard limit on every method, including when a prediction is wrong. The future route samples are unavailable to the controller. Do not smooth the eye through an obstacle. Reset history across respawns.

## Held-out camera motion

Lock a candidate before scoring a different time grid. Use all three routes, aspect ratios 0.5625, 1.25, 1.91 and 2.39, and rates of 36, 48, 72 and 100 Hz. In addition to the normal drive, use an independent, reversing manual orbit with time in seconds. The heading is 1.1 sin(1.73 t + 0.2) + 0.63 sin(2.41 t) radians. The pitch is 0.392 + 0.302 cos(1.338 t) radians. Report all 96 shots. Keep the original projection and desired length per aspect ratio.

For each shot measure the largest inward radial step per second and largest absolute eye step per second. Skip the step that changes the respawn counter. Keep clearances, slow frames, jumps and the load and unload animations. Track continuous loss of arm length versus the original response, and the distance between actual and requested heading. Record the worst case and the number of worse shots. Tell a reader how costs vary between forecasts and a single sweep.

Consider the locked policy only if each group has at least a 25% reduction in the median of peak radial speed relative to the original (a stationary radius counts as zero), no increase in maximum radial speed, no unsafe length, no held poses and no new sampled sight failures. Mean additional contraction, averaged over frame samples in a group, must stay below 0.16 m. The manual-orbit heading must stay unchanged. Repeat the gameplay and navigation checks after any heading change. These are engineering limits for this particular route. No camera-comfort or preference claim follows.
