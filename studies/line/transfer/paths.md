# Same speed, different destination

[Try the three keys](https://dlcksghl159.github.io/realism-lab/bench/#corner) · [Run a standalone script](corner.gd) · [Use the position helper](../../../skills/realism-lab/references/linear.md) · [Read the test plan](paths-plan.md)

## A minimal case

Create a linear 3D position track with keys at 0, 0.5 and 1 second. Start at (0, 0, 0) and pass through (1, 0, 0). Only the end changes. We used the public `Animation.optimize()` API, then repeated with `optimize(0.0, 0.0, 6)`. Both settings gave these results at 0.5 s.

| End (XY) | Motion | Keys left | Position at 0.5 s | Error |
| --- | --- | ---: | --- | ---: |
| (2, 0) | Straight | 2 | (1, 0) | 0 |
| (1, 1) | Right angle | 2 | (0.5, 0.5) | 0.707107 |
| (0, 0) | Out and back | 1 | (0, 0) | 1 |
| (1, 1.125) | 12.5% faster on exit | 3 | (1, 0) | 0 |

In the [4.8 source](https://github.com/godotengine/godot/blob/4.8-stable/scene/resources/animation.cpp#L4032-L4067), the vector helper compares the magnitudes of consecutive velocities and can return early when they are close. The direction check comes later. Equal speed can occur at an abrupt turn. This explains the small linear case. It does not isolate every cause of error in the multi-track locomotive.

## Sweep

[Generate the fixtures](paths.mjs) · [Native playback](triad.gd) · [Recorded builds and results](paths.json)

We ran 954 synthetic cases in each of five official Windows x64 builds of Godot, 4.4.1, 4.5.2, 4.6.3, 4.7.2 and 4.8. The aggregate report was the same on those runs. We count the cases once. Some share identical geometry to test different pins. This distribution deliberately stresses corners and reversals. Its fractions are not estimates of the prevalence of defects in games.

The 750 three-key motion cases combine six lengths, five interior times, five changes in speed and five directions. Another 60 cases start or end with a pause. The last 144 vary six route functions, four sample densities, three lengths and two pin policies. Each run compares the actual interpolated positions at all source knots and a separate grid of 129 times. Thresholds are 1% of the first moving leg, or 1% of the scale parameter for the longer routes.

| Case | Cases | Default outside | Tight outside | Subset outside |
| --- | ---: | ---: | ---: | ---: |
| Unequal speed | 600 | 145 | 0 | 0 |
| Equal speed, straight | 30 | 3 | 0 | 0 |
| Equal speed, right or left | 60 | 60 | 60 | 0 |
| Equal speed, oblique | 30 | 30 | 30 | 0 |
| Equal speed, reversal | 30 | 30 | 30 | 0 |
| Padded with a pause | 60 | 10 | 0 | 0 |
| Longer routes | 144 | 102 | 66 | 0 |
| **Total** | **954** | **380** | **186** | **0** |
| **Total keys** | **11,214 source** | **4,160** | **5,514** | **3,771** |

We also kept an intact control. It passed every case. The two native optimizations each missed at least one requested marker on 72 paths. Only the subset method received explicit instructions to retain those times. Key counts give no timing benchmark. Different methods have different goals.

## Preserve time as well as shape

For a straight segment with linear timing, the difference of two paths is linear between consecutive times in the union of their knot sets. By the triangle inequality, its Euclidean length is bounded by the larger endpoint length. For a candidate segment between two original keys, test every intermediate key at its original time. If all pass, the segment can replace that portion of the original curve. Split the search at required keys. Within each span choose a shortest path through the permitted segments.

[The JavaScript implementation](../../../skills/realism-lab/scripts/linear.mjs) finds a minimum-size **subset of the supplied points**, subject to the time rule, pins and endpoints. Offline cost can grow cubically with key count. [An enumeration test](../../../tests/linear.mjs) compared it to 144,404 permitted subsets across 4,096 short paths. The [GDScript implementation](../../../skills/realism-lab/scripts/linear_track.gd) checks a duplicate through the engine's actual interpolation. Recheck the result in the shipped precision. Curved segments, easing, rotation, moving parents and gameplay events need their own tests.

## A loaded platform

After a [separate plan](contact-plan.md), we sent an original load of apple crates up a 25 mm lift, across, through a pause and back again. A fresh Godot 4.8 import retained 61 position keys. These are the ticks kept by each native edit out of 0–60.

| Edit | Kept ticks | Peak displacement, mm |
| --- | --- | ---: |
| Default or tight native optimization | 0, 11, 20, 30, 41, 50, 60 | 3.214123 |
| Time-matched position subset | 0, 10, 20, 30, 40, 50, 60 | 0.0000043 |
| Same with pins | 0, 10, 15, 20, 30, 40, 45, 50, 60 | 0.0000041 |

The largest default miss occurred at tick 10. A tick late in one corner is enough to leave a waiting rider behind. The test measures the crate path only. A controller still needs a landing and collision test.

[All 32 imported trials](contacts.json) · [Experiment sources](paths-plan.md#basis) · [Back to the engine](README.md)
