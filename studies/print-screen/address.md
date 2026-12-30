# Should the dots move with the moth?

[Back to the moth](README.md) · [Follow-up plan](address-plan.md) · [Address calculation](address.py)

Suppose the checker is ink printed on the moth’s wing. A painted spot should travel with it. If the checker only stands in for partial opacity, preserving its contribution through other layers may matter more. Try both interpretations before changing a camera.

## Shift the mask without changing its size

Keep two units per square. A material lookup uses texels. A screen lookup uses output pixels. Add zero or one to the horizontal address **before** dividing by two. In each space we changed only the phase. The sprite is drawn one to one, so changing space preserves the square size as well.

| Rear test | Missing poses in horizontal pan | Horizontal error | Vertical error | Votes changed on the artwork per horizontal step |
| --- | ---: | ---: | ---: | ---: |
| Material | 3 of 12 | 6.299 | 6.268 | 0% |
| Material shifted one texel | 3 of 12 | 6.250 | 0.062 | 0% |
| Screen | 12 of 12 | 12.500 | 12.500 | 50% |
| Screen shifted one pixel | 0 of 12 | 0.098 | 0.068 | 50% |

Errors are [mean absolute percentage points](address.tsv) from the 12.5% target. The last column compares the **same painted texel** through each of eleven steps, before either foreground mask. A rear test can change even when the entire layer stays hidden.

Changing the material phase helped across one direction only. Drawing after projection with a one-pixel shift stabilized the amount of ink. It changed which parts of the artwork supplied it.

## Move the camera toward a different set of distances

After seeing the initial distances, we chose 21 new depths from 251 to 711 in steps of 23. Keep the camera 3.5 texels right of center. Repeat for the same three orientations. These [63 views](poses.tsv) use the same half-coverage task. In perspective a fixed screen pitch also changes the apparent size of the pattern relative to the artwork.

| Rear test | Negative tilt | Straight | Positive tilt |
| --- | ---: | ---: | ---: |
| Material, 2 texels | 0.435 | 0.669 | 0.413 |
| Material, 3 texels | 0.493 | 0.567 | 0.386 |
| Screen, 2 pixels | 12.500 | 12.500 | 12.500 |
| Screen, 2 pixels shifted by 1 | 0.279 | 0.177 | 0.197 |
| Screen, 1 pixel | 0.285 | 0.149 | 0.268 |

Same error units. The one-pixel screen also flipped **every** material vote at each one-pixel sprite step. The unchanged two-pixel screen gave exactly zero rear share in every pose. Locking all three patterns to the screen can preserve the wrong alignment indefinitely.

## A one-pixel discrepancy across passes

[Offset just the rear screen origin](origins.tsv) after applying the one-pixel correction. On the complete test patch the visible rear count at offsets 0, 1, 2 and 3 was **18, 36, 18, 0** out of 144. Applying the same offsets to all three screen addresses kept it at 18. Check viewport origins, offscreen render targets, scaling and pixel-center conventions separately. Verify the real overlap again after a resize.

Time sampling matters too. For the original moving two-texel screen on the patch, taking every second position from zero alternated between **0% and 25%**. Starting one pixel later gave **12.5% throughout**. [Playdate’s design notes](https://sdk.play.date/1.12.2/Designing%20for%20Playdate.html#_dither_flashing) discuss a two-pixel step for a checker with a two-pixel repeat. Our two-texel squares repeat every **four** pixels. Test the actual period and starting position before quantizing an artist’s camera path.
