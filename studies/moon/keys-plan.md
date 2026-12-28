# What should buy an animation key?

All nine [first exports](bake-plan.md) passed the saved pose check. Only Chain at 120 Hz also kept the pad within 0.1 mm and the joints together between keys. Can we remove keys without spending the contact margin?

[Riot's account of foot drift](https://www.riotgames.com/en/news/compressing-skeletal-animation-data), [soo:bak on Unity animation costs](https://soo-bak.github.io/dev/unity/ParticleAndAnimation-2/), [Unity's rotation threshold](https://docs.unity3d.com/kr/current/Manual/class-AnimationClip.html), [ACL error metrics](https://nfrechette.github.io/acl/develop/error_metrics/) and [ozz's optimization example](https://guillaumeblanc.github.io/ozz-animation/samples/optimize/) motivate a controlled comparison. All implementations here are ours. No measurements of those engines or codecs.

## Inputs

Use the same compact walker, 120 Hz and Chain layout. Keep the root sampled every tick. Permit each of six rigid leg chains a separate timeline shared by its three rotations. First use the original 3.2 s clip. Repeat on [the room](slide.md) using new seeds 961 through 972, 5.5 seconds each, with the same intended speeds, ankle projection and steering as the full actor test. Keep the full-rate version as the reference in each case.

For each leg retain the endpoints and aim for 1 + round(f × number of intervals) keys. Use f = 0.50, 0.67, 0.80 and 0.90. Keep root keys, number of rotations and source motion fixed within each comparison.

1. **Uniform**. Use the nearest tick to each equally spaced time.
2. **Angle**. Start with both ends and split at the tick with the largest rotation angle error among the three local quaternions. Interpolate along the short arc. Stop at the budget.
3. **Markers**. Same insertion rule. Instead measure the largest position error at the knee, ankle, centre of the pad and front of the toe. Place the toe probe 2.5 mm forward in the shoe's authored heading, at the height of the pad centre. Compose the current transforms down the chain. Use distance from the same probe on the original pose.

Break exact ties with the earliest tick. For both insertion methods score only original ticks during selection. Keep the same number of keys even on a motionless section. This greedy policy cannot guarantee the best subset. All three variants have access to the whole clip.

## After selection

Export GLB and reload the actual animation. Compare every eighth of a physics interval with the full-rate import (960 Hz), including both ends. Record worst Euclidean marker error, worst error for the same probes at **source ticks**, worst change in local rotation angle, and absolute stance slip and floor distance as in the previous study. Count samples with any marker error above 0.1 mm and retain the worst leg and time per clip. Report bytes relative to the full-rate export with the same hierarchy. Separate the animation increment over a static copy.

For a practical candidate require every reloaded clip to stay under 0.1 mm at the markers **and** at planted pad centres relative to their original anchors and the floor. Include the uncompressed control even if it fails. Among passing rules prefer the smallest total added bytes. Report results per sequence as well as the number passed and paired changes. Key count, file size, visual preference and runtime speed are separate questions. Keep this test on one rigid asset and one reader.
