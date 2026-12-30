# Read the scale report

[texel.py](texel.py) reads triangulated OBJ positions and two-component UVs. It opens only the named OBJ. Bake transforms and any texture-coordinate transform first. Export one image and UV set at a time. Use `--meters-per-unit 0.01` when one position unit means one centimetre. The most recent `o` or `g` names the group. Normals, material references and external images are ignored.

- `uv+` and `uv-` count the signed UV corner order relative to the supplied triangle order. Check geometry winding and the texture origin first. This [OBJ](saffron.obj) uses the bottom left. [glTF](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.pdf#page=53) uses the top left. A consistent V flip changes the signs and leaves the lengths alone.
- `triples` counts unique unordered sets of three exact UV corners within the group. It can expose identical stacked triangles. Different triangulation, rounding and partial overlaps need a separate inspection. Only the artist can confirm intended sharing.
- `min_tex/m` and `max_tex/m` cover individual triangle densities. `short_mm` and `long_mm` cover all directions across all faces in the group. Add `--faces` for the OBJ line, U and V step lengths and the longest direction in degrees from texture U, modulo 180°. An isotropic map has no unique longest direction.
- `--target 100` means 10 mm per texel. With the default `--tolerance 0.10`, divide the longest step by 11 mm and the shortest by 9 mm. These are the lower and upper bounds of `common_multiplier`, the uniform multiplier on UV offsets about a common anchor. Enlarging one mirrored pair by 25% on the matched stack requires at least **1.1364×** and at most **1.1111×**. Keep the sharing decision explicit. Check whether the brief allows a different scale on that pair.

For a planar patch with a consistent stretch direction, try a 10 mm target by scaling UV offsets along `axis_deg` by `long_mm / 10` and across it by `short_mm / 10`. Work in texels, then convert back to normalized UV. If the axes vary across a connected patch, inspect the unwrap first. Independent edits to each triangle can open seams.

## Count each instance consistently

For an image of width W and height H, convert UV differences to texel differences by multiplying by `(W,H)`. The derivative from image to surface is

```text
J = [P1 − P0, P2 − P0] inverse([T1 − T0, T2 − T0])
```

P is position in metres and T is position in texels. Following [Sander and colleagues, section 3](https://hhoppe.com/tmpm.pdf#page=2), take the two singular values of J. They give the extremes of `length(J d)` for all unit texture directions d. We retain the UV sign separately. Collapsed triangles and severely ill-conditioned maps raise an error.

[The table](surface.tsv) summarizes area as `sqrt(sum of absolute texel areas / sum of surface areas)`. A matched feather covers 167.35 square texels after clipping. Eight copies cover eight times the surface. Counting their UV footprint just once against all eight surfaces gives **35.36 texels/m** in `dedup_bug_per_m`. Count both areas for each instance to get 100. [Autodesk’s Japanese guide](https://help.autodesk.com/cloudhelp/2023/JPN/Maya-Modeling/files/GUID-1CEF8A5B-1051-40F1-ACFE-F29AD066F56F.htm) explains why mirrored shells may intentionally occupy one place.

## Use the same camera

`projected(xyw, uv, size, weights)` takes three corners as `(pixel x, pixel y, clip w)`, the three normalized UVs and `(W,H)`. Give barycentric weights **on the surface**. The default samples the centroid. This differentiates the perspective divide at that point. Use positive w and clip first. It predicts local lengths in pixels per texel before sampling. It has no depth or visibility test.

In the [perspective case](tilt.tsv) the matched tile’s lengthwise step falls from 5.85 to 3.39 pixels along the centerline. We compared the [rasterizer](render.py) with an inverse camera calculation. For vertical displacement `q` above the image center, the physical displacement from mid-feather is `0.40 q / (160 − q sin 60°)` metres. For displacement `y`, depth is `0.40 + y sin 60°`. Multiply the horizontal pixel displacement by this depth and divide by 320 to recover the crosswise position. [Perspective interpolation](https://docs.vulkan.org/spec/latest/chapters/primsrast.html) matched all 19,476 interior samples across both sides and three layouts. Affine UV interpolation missed 3,064 of 3,246 on one matched feather. Two addresses can still have identical paint.

The [illustration](saffron.png) uses an oblique camera. The measurements isolate a feather, use a single nearest lookup per pixel center and omit mip selection, filtering, compression and motion blur. All web sources were consulted on 30 December 2026. Run `python -B -S studies/paint-scale/rebuild.py --write` to replace only the generated files beside the scripts.
