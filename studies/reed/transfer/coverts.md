# One smooth edge, 960 small feathers and a spare tile

[Direction check](studio.md) · [Experiment plan](coverts-plan.md) · [Attach details in another project](../../../skills/realism-lab/references/layers.md#fine-detail-slips-over-the-surface)

Look at the upper wing where it meets the cheek. Fixing its normals **revealed a smooth tube**. What would be enough detail for a game camera? Compare the full images from the same frame.

| [![Smooth leading edge](plates/turn-fixed.webp)](plates/turn-fixed.webp) | [![Individual feathers along the edge](plates/crossing-3d.webp)](plates/crossing-3d.webp) | [![The feather pattern in an existing texture](plates/crossing-tint.webp)](plates/crossing-tint.webp) |
| :---: | :---: | :---: |
| **Original surface** | **Overlap 960 cards** | **Bake a color map** |
| 171,403 triangles | +28,800 triangles | +0 triangles |

I would keep the cards for a shot that sweeps along the silhouette. For general playback, try the map first. The shaded version fits inside the existing feather atlas and preserves the motion channels. The two representations can look alike in a thumbnail, but switching between them can still cause a visible pop.

## Keep a detail on its own patch

The top of the wing has 384 triangles. Give each point on the new feathers **a triangle and three weights** on the existing strip. These weights never change. Interpolate the moving vertices, interpolate their unit shading directions, normalize the result, then lift the point along that direction. Each small vane gets a thin raised spine, an uneven tip and one of [16 cutouts](coverts.py). The [Blender node graph](fletch.py) reads the animated wing with Sample Index. The cards follow the deformation of the original strip. They have no independent dynamics.

| Attachment in the wing's moving frame | Left peak | Right peak |
|---|---:|---:|
| Follow the closest corner of the triangle at rest, keeping a fixed offset | 2.623 mm | 2.587 mm |
| Interpolate each position morph, zero lift, against the flat reference | < 10⁻¹² mm | < 10⁻¹² mm |
| Include a height times the raw normal in each morph | 0.402 mm | 0.404 mm |

[Attachment data](coverts.csv) · [Measurements](covers.py) · [A sample of the time course](folds.csv)

There are 11,520 new points per wing and 1,833 audit times. The [reference](../../../skills/realism-lab/scripts/surface_points.py) here uses the decoded Solo mesh. Rows one and three use the same raised reference, row two tests only the position identity. A fixed barycentric sum commutes with adding the morphs. Normalizing vectors does not. The cheap raised approximation missed the planned 0.10 mm target on both wings. There were no zero direction sums on this clock. The smallest unnormalized direction length was about 0.058.

## The fold between two good poses

For each lifted triangle take its doubled area vector and project it onto the corresponding flat vector. Divide by the squared length of that flat vector. A ratio of 1 preserves the projected area. A negative value indicates a turn past 90° relative to the flat sample. A squeezed flat triangle can be a difficult reference even if it has not collapsed completely.

| Test on the same 1,833 times | Left negative | Right negative |
|---|---:|---:|
| Unrestricted raised surface | 4,359 | 4,134 |
| [Limit height on stored poses](limits.csv) | 1 | 2 |
| [Include motion between keys](guard.csv) | 0 | 0 |

1. [First attempt](limit.py). At each stored pose the projected ratio along a linear lift ramp is a quadratic in height. Find the first crossing of 0.24. Use a common minimum over the 30 triangles of each card. Keep a 16% margin on affected cards. This lowered 220 of 960 cards. Three triangle observations still reversed between stored poses, near 7.664 and 9.822 s.
2. [Second attempt](guard.py). For each of the 4,396 intervals, bound the change in local edge vectors and the turn in each direction. Use the directions at the midpoint and endpoints to bound the chord traveled by a normalized vector. Enclose the interpolated direction in a ball before normalizing again. Subdivide intervals where a direction could vanish or a positive lower bound on the reference area is missing. Limit the change in the face vector relative to that lower bound. This is a conservative estimate in floating point for this linear local deformation.
3. [Recheck](guard.csv). This lowered 824 of 960 cards. Mean height multipliers were 0.517 and 0.522, with some cards nearly flat. Neither wing dropped below 0.20 on the first clock or on a new one with 2,067 observations at 795 Hz, offset by 0.719 of a sample. On the new clock the lowest ratio was 0.252 rounded. These are finite tests. They cannot certify arbitrary motions, precision, collision clearance, absence of z-fighting or the original strip.
4. [Reopen Blender](pinned.py). On [472 wing observations](pinned.csv) including repeated seeks, the evaluated attachments were within 0.000008 mm of the same calculation from Blender's evaluated guide. This isolates the node graph from differences in the underlying animation.

## What the map misses

| [![Raised blue shoulder and warmer underwing](plates/bank-3d.webp)](plates/bank-3d.webp) | [![Same moving wing with flat detail](plates/bank-tint.webp)](plates/bank-tint.webp) |
| :---: | :---: |
| Cards, 9.265 s | Color only, 9.265 s |

[The baker](tile.py) projects the left strip into a single shared [128 × 128 tile](plates/slot.png). Choose the highest surviving texel from the card layers and integrate 36 samples per output texel in linear RGB. Extend five texels of padding on each side. The control map copies the colors directly. Overlap and masking change the light reaching real cards. The first map looked lighter than the 3D layer. We tried a second map using **0.70 times the linear color** on those 450 vertices. This is a local visual adjustment for the set. Materials elsewhere keep their own values.

The file grows from 16,264,456 to 16,288,124 bytes. The number of textures, primitives, vertices and geometry targets stays fixed. [The exporter checks the other accessor data](tile.py). The full card version is a Blender scene with 23,040 more vertices and 28,800 extra triangles. For perspective, duplicating 16 position and normal morph targets as dense float32 XYZ data on those points alone would add 8,847,360 bytes. Geometry Nodes evaluates their attachments at playback. These are storage and count comparisons. Measure GPU time and overdraw on a target device before choosing a runtime threshold.

### Test a change of scale

The table gives mean absolute RGB difference on a 0–255 display scale in the projected leading strips. [Project the fixed set of source triangles](project.py) **before** inspecting any difference. Include hidden parts. Keep any output pixel containing at least one full-size sample in that region. Use [box averages](plates.py) on decoded display values to look at size. This tests a reduction of these renders. It cannot reproduce a console's texture filtering, internal resolution or antialiasing.

**Repeat** changes only the Cycles seed on the original surface, for a sense of sampling variation. **Map** compares cards to the [first bake](plates/crossing-map.webp). **Tint** compares cards to the [adjustment](plates/crossing-tint.webp). The first five poses informed the adjustment. We then checked three more without changing it.

| Camera and seconds | 1920 repeat | Map | Tint | 240 repeat | Map | Tint |
|---|---:|---:|---:|---:|---:|---:|
| Crossing 9.031 | 0.99 | 12.54 | 10.64 | 0.57 | 9.28 | 7.40 |
| Sweep 9.265 | 0.94 | 14.57 | 12.22 | 0.54 | 11.11 | 8.96 |
| Portrait 0 | 1.19 | 0.00 | 0.00 | 0.43 | 0.00 | 0.00 |
| Flight 7.610 | 1.74 | 14.41 | 11.48 | 0.77 | 9.71 | 6.86 |
| Sweep 7.661443 | 1.37 | 1.17 | 0.85 | 0.65 | 0.96 | 0.65 |
| Flight 8.666 | 2.20 | 10.91 | 9.51 | 0.98 | 6.79 | 5.47 |
| Crossing 9.045 | 1.66 | 12.78 | 11.18 | 0.81 | 9.40 | 7.77 |
| Crossing 9.710 | 2.13 | 13.87 | 10.37 | 0.85 | 10.33 | 7.41 |

[Full table, including 960 and 480 pixels wide](detail.csv). `down` is the card layer. `match` is the tinted map. `fixed` is the original surface with the normal fix. `over8` is a count of samples with mean channel distance above eight, for orientation only. These values are unsigned image distances. They do not rank player preference or guarantee that the change will go unnoticed.

The shape-sensitive moment at 7.661443 s barely exposes this detail, and the resting portrait hides it. The [last part of the approach](plates/grip-tint.webp) still shows a substantial shift at 240 pixels wide. Choose your switch by pose and contrast as well as radius. A single representation throughout an important motion avoids a transition.

### Repeat

Use the [original Solo build, audit and clock](run.md). Run the following in the same scratch folder. Keep the first result of `limit.py` separate from the stricter run. The extra layer uses the files produced by `guard.py`. The two map variants use the same atlas colors.

```sh
s=studies/reed/transfer
r="$PWD/.local/reed/rig"
node "$s/twig.mjs" "$r/twig.bin"
python "$s/covers.py" "$r" "$r/fitted"
python "$s/limit.py" "$r" "$r/fitted"
python "$s/guard.py" "$r" "$r/fitted"
python "$s/tile.py" "$r" "$r/plain.glb"
python "$s/tile.py" "$r" "$r/game.glb" --tint 0.70
```

For a single proof, render one `turn/9.031/down` frame after the original `turn/9.031/fixed` view. For the whole table, render these five passes. This assumes a POSIX shell with Blender on PATH. Add `--optix` to the studio invocations to use a matching GPU. The study used Blender 4.5.11, Cycles and 48 samples per pixel. Metrics use the PNGs before WebP conversion.

```sh
shots="turn/9.031 bank/9.265 portrait/0 flight/7.61 bank/7.661443 flight/8.666 turn/9.045 turn/9.71"
for pass in fixed down tile match repeat
do
  file=solo
  mode=fixed
  seed=216
  extra=""
  case "$pass" in
    down) mode=down; extra="--coverts --save feathers" ;;
    tile) file=plain ;;
    match) file=game ;;
    repeat) seed=391 ;;
  esac
  poses=""
  for shot in $shots
  do
    poses="$poses $shot/$mode"
  done
  blender -b --factory-startup --python-exit-code 2 --python "$s/studio.py" -- \
    "$r/$file.glb" "$r/twig.bin" "$r" --samples 48 --seed "$seed" --suffix "$pass" $extra --poses $poses
done
blender -b --disable-autoexec "$r/feathers.blend" --python-exit-code 2 \
  --python "$s/pinned.py" -- "$r/times.txt" "$r/fitted/pinned.csv"
blender -b --disable-autoexec "$r/feathers.blend" --python-exit-code 2 \
  --python "$s/project.py" -- "$r/locations.npz"
python "$s/plates.py" "$r" "$r/fitted/detail.csv"
```

The extra cameras here are inspection views. A wing can leave the picture. [Check full animation framing separately](take.md), keep the asset's license with it, and look at the result in the renderer you plan to ship.
