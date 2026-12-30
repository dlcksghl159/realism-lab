# Why the wing passes the density check

One painted cell on the back measures **10 × 10 mm**. On a wing it measures **5 × 20 mm**. Both regions report **100 texels per metre** by area. Before separating any mirrored feathers, measure how far a single texel goes **in each direction**.

![Saffron, an original low-poly turquoise bird banking over the water. Four gold-banded flight feathers on either side share one painting.](saffron.png)

*The repaired version of Saffron. The narrow panel along the back and all eight flight feathers have 10 mm steps. The other markings use their own scales.*

[FeitizoGames described stacking feather groups](https://feitizogames.itch.io/pack/devlog/87372/hand-painted-textures) to save painting work. The oversized wing pixels are an invented problem from [D02](../doors/probes.tsv). We built a new bird and kept the shared paint through every test.

## Try one patch before repacking

1. Mark the islands that **must stay together**. Save an asymmetric detail near one tip so you can check which way each copy faces. [Autodesk’s mapping guide](https://help.autodesk.com/cloudhelp/2023/ENU/Maya-Modeling/files/GUID-1CEF8A5B-1051-40F1-ACFE-F29AD066F56F.htm) gives examples of deliberate stacking and different levels of detail.
2. Choose a reference face on the body and one on the wing. Use the actual imported image width and height, the sampled UV set and the object’s final scale. Replace the color briefly with a checker or numbered cells. A brush mark may cover several texels.
3. Check the shortest and longest steps in the surface. Then check their projection at the gameplay camera. A fixed 2D sprite render can call for a different choice from a model seen through a moving camera.

The test uses an 8 × 24 cm rectangle with the tip trimmed. U runs across each feather. V runs toward the tip.

| Shared tile | Texels/m by area | Across × along | Edit for 10 mm steps |
| --- | ---: | ---: | --- |
| 4 × 12 | 50 | 20 × 20 mm | Double both dimensions |
| 16 × 12 | 100 | 5 × 20 mm | Halve the width and double the length |
| 8 × 24 | 100 | 10 × 10 mm | Keep this tile |

Apply the edit to the **whole stack** on a copy. Move or repaint the motif into its new bounds, then check the tip and padding. Here the last two tiles each occupy 192 cells in the atlas. The [surface table](surface.tsv) includes a harder case. Turn the 16 × 12 layout by 45° in texel space and both U and V steps read **14.58 mm**. The diagonal extremes are still **5 and 20 mm**.

## A camera can reverse the choice

![Two maps of the same feather seen from three angles. At the last angle the stretched surface cell projects to a 4 by 4 square while the uniform map projects to 8 by 2 pixels.](cells.svg)

Each grid shows actual [texel addresses from the software renderer](screen.tsv), recolored so neighbors stay distinct. At 60° both highlighted cells cover 32 screen pixels. Their long directions swap. At the last angle only the stretched map produces square pixels. Check a second angle before baking that compensation into a moving wing.

Even a front view can mislead. Roll the camera 45°. The stretched cell’s enclosing box was square in **14 of 16** [subpixel placements](roll.tsv). Inspect the occupied shape inside the box.

![Enlarged masks at one grid placement. A diagonal strip occupies 69 pixels inside a 14 by 14 box. A diamond occupies 66 pixels in an 11 by 11 box.](roll.svg)

## Check your own mesh

Export a triangulated OBJ for one paint image. From the repository root try the [read-only helper](texel.py) with the supplied mesh, then substitute your file and actual image dimensions.

```sh
python -B -S studies/paint-scale/texel.py studies/paint-scale/saffron.obj 128 64 --target 100
python -B -S studies/paint-scale/texel.py studies/paint-scale/saffron.obj 128 64 --group flight --faces
```

The `flight` row has 56 triangles, **28 of each UV sign**, sharing just seven UV triangles. The `back` row gives the reference. `trim` includes palette swatches. The helper reports an interval of uniform UV multipliers that meet a chosen step tolerance. An empty interval means one shared multiplier cannot meet the brief. [Read the columns and limits](method.md).

## Files and replay

Keep [saffron.obj](saffron.obj), [saffron.mtl](saffron.mtl) and [paint.png](paint.png) together. Use flat shading and nearest sampling. This is an original Z-up display mesh in metres with layered, single-sheet feathers, facing +Y. The poster adds lighting, an outline and a background. The artwork is available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with credit to Realism Lab.

Run `python -B -S studies/paint-scale/check.py` with Python 3.10 or later for the offline check. See the [plan and reserved cases](plan.md) and [perspective check](method.md#use-the-same-camera). These tests measure geometry and sampled addresses. They establish no player preference.
