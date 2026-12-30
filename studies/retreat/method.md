# A camera can fit at the wrong distance

[Return to the study](README.md) · [Test plan](plan.md) · [Replay code](check.mjs) · [Second calculation](model.py)

## Inspect the first different frame

The anchor moves along Z at eye height 1.50 m. The eye is behind the anchor along +Z and looks toward −Z. The roof spans Z from 2 to 3 m. At 60 Hz the anchor passes the far edge, reverses at Z = 4 m and reaches Z = 1.9333 m on tick 544.

| Tick | Anchor Z | Standard 20 cm near | Short 10 cm near | Arm after immediate retry |
| ---: | ---: | --- | --- | ---: |
| 543 | 1.9500 m | Blocked at minimum | Allows 4 m | 4.0000 m |
| 544 | 1.9333 m | Allows 0.2000 m | Allows 4 m | 0.2000 m |
| 545 | 1.9167 m | Allows 0.2033 m | Allows 4 m | 0.2001 m |

At tick 544 the upper edge of the pyramid reaches roof height 0.15 m in front of the eye. First contact occurs at arm length `2 − 1.9333 + 0.15 ≈ 0.2167 m`. Subtracting the 0.03 m collision margin would give less than the minimum, so the limit is 0.20 m. The minimum pose itself is clear. The shorter lens can still reach the original eye.

[The camera code](../../skills/realism-lab/scripts/boom.mjs) casts a translating pyramid against world-aligned boxes. It immediately obeys a shorter limit. Its extension spring stores distance and velocity with a 0.12 s half-time from rest. That spring governs the move out. Even a very slow extension setting cannot postpone a newly mandatory move in.

## Return to a larger near plane

The first four rules are in the [plan](plan.md). The following rule was tried afterward to recover the same framing from both directions.

1. Run `resolveBoom` from the standard near plane. It halves the near distance down to the chosen floor if the minimum pose collides. If none fit, select another shot. The replay records a gap and resets its state.
2. If the new plane is larger than the previous one, check that the old arm length falls between its minimum and limit and that the interval has positive width. Restore immediately when it fits. A [boundary disagreement](plan.md#a-failed-comparison-in-this-follow-up) led to a comparison tolerance of 10⁻⁹ m in this fixture.
3. Otherwise recast from the previous smaller near distance. While that cast remains valid, use the smaller plane and request the distance below. If that cast fails, use a valid new result or the alternate shot.
4. Pass the chosen near distance and requested limit to `followBoom`. Build the final eye from the **returned arm length** and the unit direction from the anchor. Set the renderer’s near plane to the one used for that shot. Recheck after adding offsets or shake.

```text
desired = max(largerPlaneLimit, previousArm − rate × elapsedSeconds)
request = min(currentSmallPlaneLimit, desired)
```

When the previous arm is already too short, the spring can extend toward the requested limit. The rate applies to voluntary inward movement only. In **rush**, the wall at Z = 4.75 m forces the arm from 1.8533 to 1.7867 m between ticks 88 and 89. The 0.0667 m step is twice the 2 m/s request at 60 Hz. This is necessary to respect the wall. For the full **rush** replay the largest inward step is 0.0800 m at first contact with the roof.

| Requested rate | Roof peak inward step at 60 Hz | Roof time at 10 cm | Double lintel time at 5 cm |
| ---: | ---: | ---: | ---: |
| 1 m/s | 0.030 m | 4.05 s | 3.50 s |
| 2 m/s | 0.033 m | 3.42 s | 2.18 s |
| 4 m/s | 0.067 m | 2.90 s | 1.65 s |

Both waiting rules kept the 5 cm setting for 6.10 s in **double**. Immediate retry spent 0.87 s there and produced a 3.90 m inward step. Moving from 2 to 4 m/s cut time at 5 cm while increasing time at 10 cm from 1.97 to 2.33 s. Inspect both duration columns in the [follow-up data](return.tsv).

A value in metres per tick depends on the sample rate. With the roof and immediate retry, one inward step still spans 3.80 m at 30, 60 and 120 Hz. Peak outward steps fall from 0.640 to 0.325 to 0.163 m. Compare at the same rate before judging a change.

## How much depth precision?

Use a finite perspective projection and **forward depth** with near mapped to 0 and far mapped to 1. Store 24-bit unsigned normalized depth with equally spaced codes. Eye distance `z` is positive along the view axis. With near `n`, far `f = 1000 m` and maximum code `S = 2²⁴ − 1`, the [OpenGL depth derivation](https://wikis.khronos.org/opengl/Depth_Buffer_Precision) gives this mapping after viewport conversion. [Microsoft’s format definitions](https://learn.microsoft.com/en-us/windows/win32/api/dxgiformat/ne-dxgiformat-dxgi_format) include D24_UNORM_S8_UINT.

```text
code(z) = S × f × (z − n) / (z × (f − n))
eye(k)  = n × f × S / ((S − k) × f + k × n)
k       = floor(code(z))
spacing = eye(k + 1) − eye(k)
```

| Near distance | At 10 m | At 100 m | At 500 m |
| ---: | ---: | ---: | ---: |
| 20 cm | 0.030 mm | 2.980 mm | 74.482 mm |
| 10 cm | 0.060 mm | 5.960 mm | 149.031 mm |
| 5 cm | 0.119 mm | 11.919 mm | 298.151 mm |

These are distances between adjacent representable depths bracketing each sample. The calculation uses exact fractions before printing. It cannot predict whether two particular decals will flicker. Projection roundoff, surface slope, bias and the rest of the rendering path matter. [Nathan Reed’s depth analysis](https://developer.nvidia.com/blog/visualizing-depth-precision/) explains why floating-point reversed depth behaves differently. Check the project’s actual convention, including [Godot’s reverse Z change](https://godotengine.org/article/introducing-reverse-z/).

## Check the numbers independently

[Python](model.py) uses the fixed view direction. For each obstacle, find the horizontal and vertical gaps `dx` and `dy` between the camera axis and the box. Let `s = tan(verticalFov / 2)`. The least depth in front of the eye that can cover those gaps is `q = max(dx / aspect, dy) / s`. Exclude a box if `q > near`. If its Z bounds are `a` and `b` and the anchor coordinate is `z`, the possible arm lengths for contact are

```text
[a − z + q, b − z + near] intersected with [near, desiredArm]
```

Take the earliest contact across boxes and apply the same margin. The scripts share the route descriptions, policy choices and spring parameters. The scalar geometry gives a second calculation for this axis and these shapes. It does not exercise free rotation, tilted lenses, moving geometry, player collision or an engine renderer.

Each row records attempts including both endpoints. A valid sample contributes its following interval to the appropriate near-duration column. A gap contributes no motion step or near duration. A switch requires two consecutive valid poses. The last column is a SHA-256 digest over ASCII lines, one per sample. Each line contains near centimetres, a space and the arm length rounded to the nearest micrometre, or `gap`, followed by LF. The digest checks those two recorded signals. Other engine outputs need their own validation.

Use `node studies/retreat/check.mjs --trace double ease2` to inspect the chosen plane and the actual cast limit before any voluntary shortening. For a deliberate refresh, `--record` on the Node check writes both replay tables. Then `python -B -S studies/retreat/check.py --draw` regenerates the [chart](reversal.svg) and [depth table](depth.tsv) after verifying the replays. The normal [checks](README.md#reproduce) are read-only.
