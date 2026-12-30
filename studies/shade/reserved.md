# What the second stage broke

[First run](first.md) · [Reserved rows](second.tsv) · [Change one thing at a time](separate.tsv)

Keep the original formulas. Taper the lantern. Let the screen bow toward it. Move the audience up as [planned](plan.md). Both earlier results break.

## The strip

At 60° the folded strip now measures 280.800 mm instead of its resting 283.132. A total error under 1% disguises a worse local problem. **One half panel changes length by 1.379 mm**, far beyond the 0.05 mm limit. The previous inward offset shortens one half and lengthens the other. On a taper the offset no longer lies perpendicular to the line between the two supports.

Raising the audience and bowing the screen have no effect on the strip. The radius change does. The scaled control loses 4.892 mm on each half. Neither passes the original rule.

## The lamp

Change a single setting at a time. Keep the pleated profile, a 24° turn and a 68° beam. Count poses where the original grid sees any early light on the shade.

| Paper | Screen | Level view | View raised 18° |
| --- | --- | ---: | ---: |
| Cylinder | Flat | 0 / 61 | 0 / 61 |
| Taper | Flat | 0 / 61 | 0 / 61 |
| Cylinder | Bowed | 45 / 61 | 45 / 61 |
| Taper | Bowed | 53 / 61 | 53 / 61 |

The bow is enough to break the lighting guard. The taper expands the range. On the combined case the scaled control registers 54 poses and the pleat 53. Is the pleat really protecting one extra pose?

### One patch between the samples

For these expanding or constant profiles, the lowest point and the point closest to the screen **coincide**. At x = 0 the frontal bottom edge reaches z = R, where R is the bottom radius. The bowed screen reaches its smallest z, 205. No point can be lower or closer at the same time. The back-projected height on the screen has an attainable minimum

```text
h_min = 140 − 280 cos(fold) + (205 − R) tan(68°).
```

A value above 205 rules out any overlap. A value strictly below 205 and above the lower cutoff places that point inside the beam. The final half-panel slopes out toward this edge, faces the lamp and has a clear ray out from the edge toward both the lamp and the audience. All other folds lie behind its maximal Z. The strict margin gives a small neighborhood of nonzero area. A tangent at the boundary would require its own check.

| Profile | Fold | Lowest ray on the screen | Sampled result on pleat |
| --- | ---: | ---: | --- |
| Cylinder | 45° | 201.894 mm | Miss |
| Cylinder | 46° | 205.380 mm | Correct exclusion |
| Taper | 53° | 201.675 mm | Miss |
| Taper | 54° | 205.603 mm | Correct exclusion |

So the actual presence counts under these conditions are **46 and 54**, respectively. Scaling appears worse in the reserved comparison because one sampling grid missed an edge. The aperture test also explains why the flat screen was safe. Substitute 270 for 205 in the gap.

## Follow-up decisions before the next run

1. Place the inward crease perpendicular to the chord joining the rings. Preserve both lengths to within the earlier tolerance. Reject crossings and check the area cost again. Keep the first method in the comparison. Check whether stronger compression than the offered range would move a crease past its support.
2. Use a clearance bound before looking at more pixels. Require a 10 mm guard above the aperture at every original pose, even at maximum bow. Compare changing the beam to the next sufficient integer angle with spacing the screen farther away at 68°. Record the added intensity or distance. Stress each option under one further 10 mm shift of the screen toward the paper. A single angle for all stages is a choice to test.
3. Resample the two missed poses at higher density. Keep the coarse result and report convergence separately. Compare with an opaque backing and an authored fade if the subject emits light early. The real weaving, multiple scattering and appearance of the backing are outside this ray test.

Run `node studies/shade/second.mjs` and `node studies/shade/separate.mjs` to repeat the recorded grids. These measurements belong to two shapes with the same ring count, in one simple lighting model.
