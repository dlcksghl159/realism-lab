# The missing frame in an exported walk

A pad can stay planted throughout a simulation and still slide between animation keys. Do our rigid links also stay connected?

[glTF animation samplers](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#reference-animationsampler) allow linear tracks, with spherical interpolation recommended for rotations. A child moves in its parent's frame. See [transform spaces](https://docs.godotengine.org/en/4.5/tutorials/physics/interpolation/2d_and_3d_physics_interpolation.html), [a fixed tick with presentation interpolation](https://gafferongames.com/post/fix_your_timestep/), [simulation and animation](https://theorangeduck.com/page/code-vs-data-driven-displacement) and [footplant constraints](https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/Cleanup/). We test glTF in one reader, [Three.js](https://threejs.org/docs/pages/GLTFLoader.html), with its [animation mixer](https://threejs.org/docs/pages/AnimationMixer.html).

## Design

Use the compact 15-swing walk from [the room](slide.md) at 120 physics ticks per second. Start at the origin facing −Z with bank zero leading. Keep the body level, covers closed and obstacles absent. Feed a continuous 384-tick path of successive world-space requests.

| Duration, ticks | X, cm/s | Z, cm/s |
| ---: | ---: | ---: |
| 72 | 0 | −12 |
| 72 | 12 | 0 |
| 80 | 0 | 6 |
| 64 | −12 | 0 |
| 36 | 12 | 0 |
| 60 | 0 | 0 |

Use the low-detail geometry for nine exports of exactly the same motion. Key every 4, 2 or 1 ticks (30, 60 or 120 Hz). Include both endpoints. Keep the authored bind pose. Use metres, linear channels and the following node layouts.

- **World**. Sibling components keyed independently in scene coordinates. The body node carries its own movement.
- **Root**. A moving common root, with each component a sibling in that frame.
- **Chain**. Move the same root. Parent each shin to its upper link and each shoe to its shin. Keep those local attachment translations fixed.

## Measure

Reimport the files and evaluate world transforms at 960 samples per second including each physics tick and the last frame. Compare the 18 leg pieces with the physics poses at saved key times as a conversion check. Inspect the discrepancy between each transformed link tip and the next component pivot, including hip to mount. For each stance interval whose bounding physics samples share a planted anchor, measure the horizontal distance from the world pad centre to that anchor and absolute height above or below the floor. Use the centre 1.18 mm below the ankle. Also measure penetration of the pad centre over the entire walk.

Keep peak errors and counts above 0.1 mm by leg, linear and turning portions and key vs between-key samples. Use the yaw change in the bounding physics interval to classify the sample. Assign exact ticks to the next interval except for the last frame. Record added file bytes relative to the same mesh without animation. Accept a clip for the example if the key error is below 0.01 mm and every other peak stays below 0.1 mm. Prefer the smallest accepted export. Otherwise report the conflict and test a separate remedy. These limits are miniature prop tolerances chosen for inspection.

An optional runtime check can interpolate the support anchors first and solve the two links at presentation time. Keep those results separate from the nine imported clips. The width of the shoe, bending limits, mesh self-contact and perception during play deserve their own checks. No assumption about another engine's resampling or compression.
