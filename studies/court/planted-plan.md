# Where did the planted boot go?

First rehearsal, commit 76e4261. In the orbit route a dodge near the rim puts a standing ankle 214 mm beyond leg reach. The target stays planted while the rendered boot moves. A large vertical correction also moves the guard's shoulders and sword. Fix the underlying step. Hiding a boot or stretching the bone is outside this comparison.

[Footskate Cleanup](https://research.cs.wisc.edu/graphics/Papers/Gleicher/Mocap/cleanup.pdf#page=1) discusses the tension between exact contacts and sharp changes in joint rotation, including small length changes. [Sumo Digital](https://www.unrealengine.com/tech-blog/sumo-digital-shares-how-it-created-spyder-s-sophisticated-animation-systems?lang=en-US) describes anticipating the surface ahead. [Snake Hill Games](https://www.snakehillgames.com/author/fjmorgangmail-com/) explains retargeting a swing using a curve and its derivative. We have a flat floor, sudden changes of intent, and a short, known shove in several moves.

## Comparison

Keep the actual primary rig and measure its feet, knees and hips after solving. Try a predictor for the current action and the next footfall, a separate release when a stance would exceed reach and a bounded pelvis correction. Preserve the boot's contact plane and bone lengths. Inspect corrections for a body crossing, an ankle lifting unsupported, a knee moving too quickly or a heel sliding at a transition.

Use the [camera routes](routes.mjs) and a separate fixed-input replay. For the isolated comparison record each previous root, action, age, facing and pose request once. Feed each candidate those same samples, ignoring any feedback its changed pose could have on damage or AI. Then test actual live rules including a complete win and loss, the first legal counter and mixed movement. Keep new seeded inputs apart until deciding which controller to keep.

Track per foot at 120 Hz. Count solver errors above 1 mm. Check world movement greater than 1 mm across consecutive stance ticks, and also count how many ticks remain in stance. Check both heel and ball. Measure the worst and 99th percentile step of knee, foot and pelvis, actual misses of the plane during stance, longest time without a supporting foot, step count, peak change on a discontinuity and combat contacts. Include time spent moving the feet when the actor stands still. Check changes to limb reach at the hands. Separately sample between solved ticks. A new controller should keep the target attainable, avoid severe vertical jumps, preserve the ability to counter, and never hide a long slide by pretending the character was airborne for the entire dodge.

These comparisons are for fixed local input on one floor. The stress routes contain repeated turns near an arena boundary. Blended source motion, interrupted network updates and slopes need different evidence.
