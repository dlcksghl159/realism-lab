# What moves with the wheels?

Move a locomotive across the same stretch of rail. Carry a small patch of ambient visibility with the train. Measure it first on a stand, then repeat the check only at points visible to two cameras. One of the cheaper alternatives wins on the stone between sleepers.

[Question and sources](occlusion-plan.md) · [Measurement code](under.py) · [Bias, mean and 95th percentile](occlusion.json) · [Shader](../../web/line/finish.frag.glsl)

## A reference with both surfaces present

Use the quantized triangles after the final mechanical clearance pass. Put the engine at −30 mm to make a fixed bake. Move its centre to −18.43, −7.92, 0.212, 11.71, 24.36 and 33.11 mm, updating the wheel phase and connecting rods with the [playable rig](../../web/line/pose.mjs). At every pose, use the same 3,870 locations over the rail, sleepers and stone. Raise each ray origin by 0.036 mm to avoid the surface it starts from. These are horizontal probes, intentionally dense on the rails. They are neither an area average nor a pixel average. A few probes very near a wheel enter the tyre itself. Check the visible subsets separately.

At each origin, trace 1,536 cosine-weighted directions into the upper hemisphere with a repeatable azimuth rotation. A hit at distance `d` blocks `1/(1+d/20)²` of that ray. Subtract the average blockage from one. Repeat for the stand alone, vehicle alone and both together, reusing the same directions. The joint pass uses the nearer hit in each direction. An independent check at 1,659 locations with 4,608 rays and another sequence rotation differs from the joint estimate by 0.000622 mean absolute visibility. This is an estimate of sampling variability, not a bound.

## Score the alternatives

Each cell is **mean absolute error in visibility** on a zero to one scale. Smaller is closer to the joint ray estimate. The two view subsets trace back to cameras from two azimuths at elevations of 0.29 and 0.85 radians. A point must be inside its frustum and have a clear ray to the camera. Both subsets use the same six vehicle poses.

| Method | All 23,220 | Low view 11,893 | High view 11,207 | Stone in high view 2,352 |
| --- | ---: | ---: | ---: | ---: |
| Stand alone | .16002 | .13408 | .04772 | .03631 |
| Leave the old bake in place | .17947 | .18126 | .12693 | .04912 |
| Moving elliptical shadow | .07530 | .05126 | .01485 | .01656 |
| One moving plane at rail height | .01778 | .01334 | .01036 | .02134 |
| Two heights, take the minimum | .02477 | .01530 | .01555 | .03612 |
| Two heights, multiply | .00701 | .00624 | .00481 | .00706 |
| Multiply two separate ray estimates | .00311 | .00158 | .00204 | .00763 |

The ellipse subtracts up to 0.48 from one, using a Gaussian with deviations of 26 and 10.75 mm along and across the vehicle. It is a simple untuned baseline. The moving plane bakes the isolated train at 0.29 radians of near-side wheel rotation, at a 0.5 mm texel pitch. Each 256 × 160 layer uses 256 rays per texel, 8-bit visibility and a 5 mm border fade. The lower layer is 4.5 mm below the rail. Read bilinearly in vehicle space and interpolate in height. Multiply by stand visibility unless specified. Two heights for one vehicle need 81,920 bytes before compression. The game packs one more pair for its shared wagon chassis.

A single plane beats the ellipse overall but **loses on exposed stone**. Sampling at rail height overstates the effect on lower receivers. The second plane helps there. Even with two independent ray estimates, a product cannot represent whether the same directions were already blocked. At some sites other errors compensate. The small win on stone over two separate ray estimates does not imply the texture contains more information.

## Where the shortcut fails

- On the vacated track the old bake has .35367 mean error over 2,565 samples. Its strongest dark patches remain after the train moves away.
- Raise the engine 13 mm at the third test pose. Reuse the unchanged field and mean error is .12171. Leaving the vehicle out gives .03804. A ground patch glued below a jump can be worse than no patch.
- This study measures an isolated vehicle over horizontal faces of a straight test stand. The game's static mesh uses per-vertex visibility with its own falloff. The game limits the moving contribution to upward receivers in a height band and uses a separate shadow map for direct light. The table measures a controlled geometric component. It does not score the entire rendered scene, a junction, contact with another wagon or human preference.

## Reproduce

Follow the [build instructions](README.md) for the model dependencies. From the repository root run the following commands. The first creates the quantized solids. A quick run uses fewer rays and leaves the table intact. The last command regenerates it.

```sh
python studies/line/patterns.py engine stand
python studies/line/under.py --quick
python studies/line/under.py --write
```
