# Which arrow follows the thread?

On a 2D sleeve, a row of gold stitches runs up through the pale diamonds. On a 3D version, low horizontal ribs catch the light. At rest, an arrow pointing up can mark **the run of the thread** or **the rise across a rib**. Pull the top edge sideways and the thread leans. The horizontal ribs stay level.

![Three views of an original teal cuff at the same shear. At left the gold thread misses the diamonds. At center it runs through them but dark and light bars appear across the cloth. At right the thread follows the marks and the extra bars disappear.](cuff.png)

*Left to right at +8° and 4 pixels/mm. Square keeps both arrows upright. Follow tips both toward the displaced mark. Separate tips only the thread in this pose.*

## Try it on a sleeve

1. **2D** · Mark two points on one thread in the original art. Draw the stitch as a separate layer. Pull the top edge both ways and compare the line with the two moving marks. A stitch already painted into the warped image travels with it. Leave that one alone.
2. **3D** · Put shallow ribs across the same patch. Aim a low light along a crest. Track one point on a slope in material coordinates as the cloth moves. Try lighting straight down, then turn the ribs and the low light together by 90°. Keep the pull unchanged.
3. **Check the channel** · A yarn direction, a height derivative and the long axis of a highlight can all be different. [Sadeghi and colleagues](https://datarepo.eng.ucsd.edu/~henrik/papers/practical_microcylinder_appearance_model_for_cloth_rendering.pdf#page=1) measured cloth and individual threads and modeled thread tangents. The [glTF anisotropy extension](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_anisotropy/README.md#anisotropy) specifies the direction of increased roughness in tangent space. Preserve an existing map’s documented meaning and handedness.

## How much moves?

[Kato Tech’s Japanese shear tester specification](https://www.keskato.co.jp/contents/katotech-catalog-kesfb1a-jp-62.pdf#page=2) gives a 50 mm gauge and ±8° setting. We borrowed those dimensions for a synthetic slide. The top mark moves `50 tan(8°) = 7.027 mm` sideways. The upright [stitch](stitch.tsv) misses by **14.05 pixels** when a 50 mm cuff fills 100 pixels. The other two stitches meet the mark.

For the [ribs](relief.tsv), we displace a 3D surface with the height function and take the cross product of two short chords to get a reference normal. The plot follows one mark over 32 poses. Each lamp stays fixed throughout its run. Response is the positive part of the dot product of unit light direction and normal.

![Over the cycle, Follow adds a false swing of 0.0906 with horizontal ribs. When the ribs and lamp turn, both shortcuts lose a reference swing of 0.0914.](swing.svg)

Follow adds a 0.0906 swing where the reference stays steady. Turn the ribs and both shortcuts lose a 0.0914 swing.

A straight-down light hides the first error. Compare Follow with Separate in a strip clear of the gold thread in the picture above. Under the low lamp **4,390 of 4,390 pixels** change, averaging 3.15 levels per channel in 8-bit sRGB. Under the overhead lamp **none** change. At 2 pixels/mm the same tests change 872 of 1,074 pixels and zero respectively. [Pixel counts](pixels.tsv) measure this render only. They give no visibility threshold.

## Carry the stitch and recover the slope

Let `F` have two columns, the change in current position per millimeter along each original axis. A thread runs along `F d` for its authored direction `d`. A physical height map gives two derivatives `g`. Find an in-plane vector whose dot products with the two columns of `F` equal those derivatives. Keep its length.

```text
F      = [p1 − p0, p2 − p0] inverse([uv1 − uv0, uv2 − uv0])
thread = normalize(F d)
slope  = F solve(transpose(F) F, g)
normal = normalize(baseNormal − slope)
```

For relief, put current triangle positions `p`, **resting material coordinates** `uv` and height in matching length units. Undo atlas packing first. Split at seams and reject collapsed triangles. [Chart.triangle](cloth.py) and [the checks](check.py) include a mirrored island. This calculation assumes physical height on a flat base. A [rolled cuff](method.md#wrap-the-cuff) exposes its limit.

## When three marks all agree

A tangent describes a short stitch. On this bowed strip, extending the correct bottom tangent to the far edge misses by 7.03 mm. An upright line clears checks at both ends and the middle, yet misses the fabric guide by **2.24 pixels** in between at 2 pixels/mm.

![A bowed thread crosses a straight guide at both ends and the midpoint. At 2 pixels/mm, nine uniformly spaced marks reduce the largest error to 0.157 pixel.](bow.svg)

Map the line through each triangle it crosses. On a smooth warp, join more mapped marks and test between them. For a chosen quarter-pixel budget, nine marks worked here at 2 pixels/mm and failed at 4. Seventeen passed both, including a [shifted wave](bend.tsv). Use the scale and deformation of the actual shot.

## Replay

Run `python -B -S studies/drape/check.py` from the repository root with Python 3.10 or later. It recomputes five tables and three figures offline without writing. See the [selection and test plan](plan.md) and [numerical controls](method.md). All artwork and measurements are original to this study. The motion is prescribed. We made no garment measurements or audience tests.
