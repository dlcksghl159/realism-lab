# Same pose, different light

[Play the source](https://dlcksghl159.github.io/realism-lab/reed/) · [Compare two files and two readers](README.md) · [Use the Blender tool](../../../skills/realism-lab/references/carrier.md#the-outline-matches-but-the-highlight-moves)

Look down both wings from the shoulder. Where the imported bird has a black stripe, the second has a blue highlight. The light, camera, texture maps, vertex positions and exposure stay put. Only the direction field used to shade the mesh changes. Open a frame at full size.

| Blender 4.5.11 import | Restore the normal deltas |
| :---: | :---: |
| [![Black leading edge, banking toward the camera](plates/turn-raw.webp)](plates/turn-raw.webp) | [![The same bank with light across both wings](plates/turn-fixed.webp)](plates/turn-fixed.webp) |
| [![A wing drops and the wrist darkens](plates/bank-raw.webp)](plates/bank-raw.webp) | [![Light reaches the wrist as the wing drops](plates/bank-fixed.webp)](plates/bank-fixed.webp) |

Top at 9.031 s. Bottom at 9.265 s. These are illustrative views chosen after a 30-pose inspection. The numerical check below uses [the same observation clock](samples.py) throughout. The smooth, tube-like front strip is still visible. [Compare 960 small feathers to a spare tile](coverts.md). Returning the light to that surface also reveals its lack of detail.

## Why a shape key alone wasn't enough

Blender evaluated the Solo wing positions very closely. Its corner directions differed from the ones the actor used. The source carries a separate direction change at each vertex for every shape. The original materials expect those directions when the shoulder rolls. A normal reconstructed solely from the final shape of a thin card can point somewhere else entirely.

[The adapter](blender_normals.py) checks the Solo file and converts positions, normal vectors and deltas from glTF into Blender local space. [The reusable helper](../../../skills/realism-lab/scripts/normal_field.py) stores those vectors in point attributes. In Geometry Nodes, a driver reads each shape key value. Sum the scaled deltas with the base normal, normalize once and feed a [Set Mesh Normal](https://docs.blender.org/manual/en/4.5/modeling/geometry_nodes/mesh/write/set_mesh_normal.html) node in Free mode. The raw comparison disables the modifier. The scene has no Python handler to enable at playback.

| Region | Native p95 | Reopened p95 | Peak position error against actor in both runs |
|---|---:|---:|---:|
| Left wing | 115.78° | 0.396° | 0.212 mm |
| Right wing | 114.64° | 0.399° | 0.223 mm |
| Feet | 59.23° | 0.009° | 0.0155 mm |
| Tail | 4.67° | 0.0007° | 0.0127 mm |
| Advancing eyelid | 130.51° | 1.21° | 0.0714 mm |

The [initial import](readers.csv) and [reopened scene](held.csv) each have 245 distinct times and 11 repeat seeks. There are 227 wing poses × 2,995 points per side. The table compares against the actor, including the original compression and interpolation error. On those same poses, the reopened left wing differs from the decoded GLB by 0.0024° at p95. The [denser time sweep](transfer.csv) catches a much larger angular outlier near a fold. A low percentile on a sparse view cannot rule out a flash.

## Check both sides of an attachment

[![Lower leg and curved claws touching a ridged willow](plates/toes.webp)](plates/toes.webp)

A first version of the set applied the inverse axis conversion to the perch. Every foot marker was in the right place. The wood was several millimeters away.

[Contact check](contact.py) reads the evaluated toes and actual branch triangles. At each of 34 cross sections per toe, take the closest signed normal offset among ten points around the pad. A near-zero minimum indicates contact somewhere on that section. A negative offset denotes some local overlap. At 0, 7.55, 9.74 and 11.2 s, all 1,088 section minima on eight toes lie within 0.1 mm of the wood. The deepest is −0.0275 mm rounded outward. Reversing the branch rotation again gives **zero of 1,088**, with a minimum gap of 2.49 mm. [All samples and transitions](contact.csv)

This is a local check against the mesh on one support. It does not prove global separation, solve contact forces or assess claws. Use a consistent surface orientation and a band appropriate for the intended contact, asset units and view.

## Rebuild the set

[![Portrait in a softly lit clearing](plates/portrait.webp)](plates/portrait.webp)

[Build Solo first](run.md). The Blender scene uses the original willow geometry, a procedural bark material, geometry at different distances behind the bird, four moving lights and seven cameras. It is a studio for inspecting the transfer. The river, reflections and game effects remain in [Reedlight](../). [Inspect the near eye](plates/eye.webp).

```sh
s=studies/reed/transfer
r="$PWD/.local/reed/rig"
node "$s/twig.mjs" "$r/twig.bin"
blender -b --factory-startup --python-exit-code 2 --python "$s/studio.py" -- \
  "$r/solo.glb" "$r/twig.bin" "$r" --save willow --samples 48 --poses \
  turn/9.031/raw turn/9.031/fixed bank/9.265/raw bank/9.265/fixed \
  portrait/0/fixed macro/0/fixed feet/0/fixed
blender -b --factory-startup --disable-autoexec "$r/willow.blend" --python-exit-code 2 \
  --python "$s/saved.py" -- "$r/times.txt" "$r/held-solo.bin"
blender -b --factory-startup --disable-autoexec "$r/willow.blend" --python-exit-code 2 \
  --python "$s/contact.py" -- "$r/contact.csv"
python "$s/samples.py" "$r" --variants solo --readers held --out "$r/held"
blender -b --factory-startup --disable-autoexec --python-exit-code 2 --python tests/blender_field.py
```

Use a fresh name for `--save`. Pass `--optix` to the first Blender script on a supported GPU to match the render device used here. Cycles renders 1,920 × 1,080, 48 samples per pixel with a fixed seed and denoising. The plates are WebP copies at quality 94. Minor differences in the background can come from sampling or encoding. The second Blender run reads the same time list generated by [samples.py](samples.py). The last command runs an independent two-key fin example with overlapping and negative weights.
