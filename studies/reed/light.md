# What survives a moving light?

[Move the light yourself](https://dlcksghl159.github.io/realism-lab/reed/bench.html) · [Planned comparison](plan.md#what-changes-in-the-feather-shader) · [Shader](../../web/reed/bird.frag.glsl) · [Angular sweep](soft.csv) · [Without the highlight shoulder](hard.csv)

A kingfisher's back can look green-blue in one view and deeper blue in another. A single blue swatch misses a useful cue. A stronger reflection can also push channels into the top two codes of an 8-bit image.

[Stavenga and colleagues](https://pure.rug.nl/ws/files/6770003/2011JExpBiolStavenga.pdf) measured a broad colored response and a narrow reflection at a feather barb. We give the shader an axis along the feather and another across it. A local combination approximates the directions of individual barbs on either side of the shaft. The blue response changes more gradually with angle than the green one. A narrow light-colored reflection sits on top. This is an RGB approximation. The relative widths, color and strength are art controls.

## Keep the ordinary lighting in the control

We kept the same geometry, visibility, shadow map, base highlight, eye reflection and diffuse lighting. In each pair the material switch adds both the angular color term and the reflection along the barbs. Both images receive the same final color grade. We sampled an eroded mask on the visible wing, repeating the first arm after the second. All repeated channels in the mask were identical. Angles run from −80° to 130° in 15° increments. The normalized sun vector is proportional to `[sin(angle), 0.72, cos(angle)]`.

| Result in the final treatment | Play size | Close view |
| --- | ---: | ---: |
| Vertical FOV at 1,200 × 750 | 5.84° | 2.95° |
| Interior pixels per pose | 19,838 | 80,874 |
| Mean absolute difference between arms, 8-bit codes | 9.84–15.45 | 9.65–14.90 |
| Mean blue minus green, effect off | 6.56 to 11.06 | 6.58 to 10.93 |
| Mean blue minus green, effect on | −8.47 to 39.98 | −7.89 to 39.40 |
| Largest highlight displacement, off | 96.9 px | 175.9 px |
| Largest highlight displacement, on | 120.2 px | 226.5 px |

The highlight location is the average position of the brightest tenth of wing pixels, ranked by a weighted sum of display codes. Displacement is relative to the first direction at each FOV. Ordinary lighting already moved this point considerably. A large displacement alone would have given poor evidence for this material change. The color difference also survived the wider framing.

## Check the high end

After seeing the first sweep, we added a soft shoulder to bright blue regions. It acts on the peak component before the 8-bit target and scales all three channels by the same factor. Each arm was rendered again with this extra step. The largest affected fraction over the 15 angles changed as follows with the angular material enabled.

| Pixels with any channel ≥ 254 | Play size | Close view |
| --- | ---: | ---: |
| Direct output | 445 / 19,838 | 1,842 / 80,874 |
| With shoulder | 6 / 19,838 | 69 / 80,874 |
| Angle at peak, direct → shoulder | 10° → 25° | 10° → 25° |

At a fixed 10°, close view, the count fell from 1,842 to 63. The shoulder is a follow-up adjustment selected using these images. The two highest code values indicate little remaining range. They are not a direct measure of lost detail, physical accuracy or appeal. Inspect shadows, the crown, the painted color direction and motion on another display before adopting the curve.

For the [new game lens](layers.md#other-checks), we repeated both sweeps using `--layered`. At the same 10° setting the counts became 1,627 and 60. The comparison above keeps the original edge filter throughout.

## Reproduce

```sh
node studies/reed/light.mjs --hard first.csv
node studies/reed/light.mjs second.csv
```

Use the setup for [the wingbeat experiment](cadence.md#reproduce). Add `--d3d11` to request the Windows backend used here, on an RTX 4060 in Chromium 145. A different rasterizer can shift the coverage of fine feathers. [Mask, draw order and calculations](angular.mjs)
