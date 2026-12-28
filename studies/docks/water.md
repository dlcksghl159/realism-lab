# What belongs in the reflection?

Look under the boathouse. A camera below the lake can see the submerged side of a piling **before its ray reaches the surface**. That face gets in the way of the reflection. Darkening the reflection would leave the wrong object in it.

![Two enlarged samples from the actual masks. In a boathouse crop 364 submerged pixels disappear, revealing 356 above-water pixels. On the orbit some samples instead reveal the background.](water.svg)

**Clip the submerged hardware in the reflection pass.** Even on a matched grid, 11 of 12 orbit views contained submerged hardware. In all four orbit groups the clip removed every such sample and kept every previously visible sample of above-water hardware. It passed the [original rule](water-plan.md) and the [two extra size checks](water-note.md). This establishes a geometry error. It does not measure the strength of the artifact in a moving, shaded frame.

## Read the masks

A flat water shader samples the mirror at the corresponding screen position using nearest filtering. The mirror classifies hardware by height in world space. Directly viewed objects and all other samples are black. There is no distortion, MSAA, Fresnel term or lighting in this test. Each row has three frames per view, keeping the original, adding clipping and disabling the mirror. The main buffer is always 960 × 540.

| Views | Mirror | Views with red | Submerged before → after | Above before | Above lost | Red revealing green |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Photo subjects | 602 × 338 | 6 / 7 | 1,577 → 0 | 176,982 | 0 | 905 |
| Orbit, original | 602 × 338 | 12 / 12 | 1,984 → 0 | 543,417 | 0 | 1,596 |
| Orbit, oversized | 1280 × 720 | 12 / 12 | 549 → 0 | 544,754 | 0 | 380 |
| Orbit, matched | 960 × 540 | 11 / 12 | 165 → 0 | 545,729 | 0 | 38 |
| Orbit, scaled | 451 × 254 | 12 / 12 | 2,040 → 0 | 543,329 | 0 | 1,628 |

All 55 disabled frames were black. No black sample turned green with clipping. Uncovered rays can legitimately miss the classified hardware. For example, none of the 20 red samples at 195° in the matched orbit became green. The figure enlarges two crops selected after scoring. [Every pair](water.csv) and the [camera log](water-views.json) include the empty cases.

Only **165 out of 6,220,800** main pixels were red in the matched orbit. Grids with different sample centres can pick up a neighboring surface, especially near long silhouettes. It would be misleading to use all 2,040 red samples on the smaller grid as an estimate of physically occluding area. Warped coordinates, silhouettes above a swell, texture filtering and the distance fade introduce different errors in production.

## Put the test into a game

1. Reflect the eye and camera axes about a plane with a known world height. Check winding, vertical orientation, the near plane and one asymmetric object. Exclude the receiver from its mirror. Inspect [a production planar reflection setup](https://dev.epicgames.com/documentation/en-us/unreal-engine/planar-reflections-in-unreal-engine) for a renderer with clip plane support.
2. Give the reflected view an explicit pass identity when possible. In [this shader](../../examples/harbor/shaders/wharf.gdshader) the primary eye always stays above −1.10 m, so an eye below the surface identifies the mirror after excluding [shadow passes](https://docs.godotengine.org/en/stable/tutorials/shaders/shader_reference/spatial_shader.html). A diving camera would break this rule. Keep the primary underwater pass separate.
3. Verify the source grid. [Godot distinguishes content coordinates from physical window pixels](https://docs.godotengine.org/en/stable/classes/class_window.html#class-window-property-content-scale-size). Our original layout expanded from 1280 × 720. It produced a 602 × 1302 reflection for a 390 × 844 output. [The new world rig](../../examples/harbor/src/world.gd) uses the actual window with a 47% scale and an 810 pixel long-side cap. That gives 183 × 397 here, 367 × 793 for a 780 × 1688 buffer, and 810 × 456 at 1920 × 1080. For split views or dynamic resolution, measure the relevant render target.
4. Then restore the moving surface. The [water shader](../../examples/harbor/shaders/lake.gdshader) takes four wave displacements, smaller normal variations, a rough highlight and a fallback for rays outside the mirror. [GPU Gems on water simulation](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models) discusses separating scales and treating the shore.
5. Test foam and shade separately. [Our bake](tide.py) intersects the still water level with static triangles and measures distance to those intersections. It also casts rays toward the sun and straight up. A pier can block light without touching the surface. The 1536² linear RGB texture spans 232 m. Its channels are distance / 4 m, soft obstruction and near overhead coverage. Sample positions for the moving tender, crane and five buoys come from other terms. The moored rescue boat uses its rest pose. Small waves, moving shadows, the foam line and the later boat details are outside this diagnostic.

## Reproduce

From the repository root, check the [165 classified frames](water.bin.gz) using Python 3.10+ with the standard library. The gzip payload is 165 consecutive pairs of red and green bitmaps in row-major order, high bit first. The two commands check the table and the plotted paths.

```sh
python -S studies/docks/water.py
python -S studies/docks/water_figure.py
```

For the exact scene and presets use [the capture revision](https://github.com/dlcksghl159/realism-lab/tree/64711c7). The [subsequent update](https://github.com/dlcksghl159/realism-lab/tree/6dc28ce) changes the structure, mooring lines, material and a photo framing. Use Godot 4.8 with matching release Web templates, Playwright Chromium, NumPy and Pillow. Set `LAB_GPU=1` for the measured Windows ANGLE configuration. Files stay in `.local/docks/reflect/`. Compare new masks by the same criteria on other drivers.

```sh
npm ci
python studies/docks/reflect.py --godot godot
node studies/docks/reflect.mjs
python studies/docks/water.py --capture
```
