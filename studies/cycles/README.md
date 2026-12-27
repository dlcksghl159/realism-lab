# Three controlled shots

[Drag the divider](https://dlcksghl159.github.io/realism-lab/#compare) • [Silent film](https://dlcksghl159.github.io/realism-lab/media/realism-lab.mp4) • [Capture records](../../docs/media/captures.json) • [Asset credits](../../ATTRIBUTION.md)

![Camera, fern and wet paving in three crops from the rendered controls](../../docs/media/cover.jpg)

All 15 stills were rendered in Blender 4.5.11 LTS, Cycles on OptiX, at 1920×1080 with a fixed seed of 113, adaptive sampling off and Open Image Denoise on. AgX, Medium High Contrast, exposure 0. The comparisons hold the camera, lights, placement and display transform fixed **within each shot**. The [export](export.py) checks matching capture records before compressing the PNGs to WebP. The camera and light records are a partial audit, not proof that every scene property matched. See the scene source for the complete treatments. Denoising and compression can affect the smallest details.

## Desk

**Look at the highlight on the top plate, then the grain below the viewfinder.** 52 mm, f/8, 88 samples. Five area lights and a workshop environment give warm and cool reflected shapes. The camera is approximately 147 mm wide. [Scene program](desk.py).

| Mode | Change from `mapped` |
| --- | --- |
| `flat` | Bundle of all three channel interventions below |
| `no-normal` | Disconnect the normal input |
| `no-metal` | Set metallic to zero |
| `no-rough` | Replace roughness with 0.5 |
| `srgb-data` | Deliberately decode the packed ARM texture as color |

These edits affect the textured materials of the camera model. The watch, spectacles, tabletop, optical depth of field and base-color maps stay in place. The intentionally broken version is a diagnostic control. It is not an alternate engine or a novice's submitted scene.

![Left, no normal input. Right, the original normal map reconnected.](../../docs/media/leather-pair.jpg)

If restoring normals brings the leather back but the brass stays wrong, inspect the metal and roughness channels separately. The [live Three.js view](https://dlcksghl159.github.io/realism-lab/#live) is an independent, reduced scene with a stationary occlusion texture. Lighting, display mapping, depth of field and assets differ from Cycles. Use it to turn the object relative to the view and inspect inputs, not to compare absolute pixel values across renderers.

## Grove

**Check the empty spaces between the leaflets and their shadows.** 50 mm, f/6.3, 96 samples. The placements are generated with seed 642 under one low sun, cool fill and a forest environment. [Scene program](grove.py).

- `raw` uses the selected glTF material paths as imported. These JPEG variants have separate PNG masks.
- `opaque` restores alpha from those separate maps with a strict `> 0.5` cut. The name means opaque **inside** the mask. Fern, dandelion, grass and moss are affected.
- `thin` mixes a translucent lobe into covered tissue at 0.43, scaled by 0.4 for moss. Empty card regions stay clear.
- `excess` raises that mix to 0.94 as a stress condition under the same light.

`raw` to `thin` is a bundle. Compare `raw` to `opaque` first for silhouette and shadow, then `opaque` to `thin` for backlighting. These weights are artistic controls with no measured plant transmittance. Separate tests cover [descriptor hints](../intake) and [distance filtering](../foliage).

## Street

**Follow the reflection of the two windows through the gaps between stones.** 36 mm, f/1.9, 96 samples. A 6 m patch of paving uses a dense grid, a relative height map, slight crown and settlement. Water intersects this geometry, which stays fixed across modes. The hydrant has the same surface treatment and droplets in every mode. The names describe the pavement. [Scene program](street.py).

| Mode | Pavement model |
| --- | --- |
| `dry` | Unmodified base-color and roughness maps |
| `uniform` | Darken linear color ×0.41 and assign roughness 0.06 |
| `damp` | Keep the darkening and multiply mapped roughness by 0.37 |
| `pools` | Add a flat transmitting interface at z = 0.6 mm, IOR 1.333, roughness 0.026 |
| `ripples` | Add a time-varying bump field to that same interface |

Compare `uniform` with `damp` to see the roughness policy. Compare `damp` with `pools` to see coverage determined by height. Compare `pools` with `ripples` to isolate the interface normals. The rings are damped procedural disturbances in surface space. There is no rain simulation, capillary wetting, volume absorption or drainage solver. The artistic coefficients are not material constants.

## Rebuild from the repository root

Use Blender 4.5 LTS on the command path, FFmpeg with libwebp and libx264, and Python 3.10+. Fetch the CC0 inputs once. The first command previews sizes. For one still, pick one scene group and one mode. OptiX needs a supported NVIDIA device. Substitute `CPU` for portability. Even the same settings can produce different hashes across devices or versions.

```sh
python studies/fetch.py desk grove street
python studies/fetch.py desk grove street --download
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/cycles/render.py -- --scene desk --device OPTIX --width 1920 --samples 88 --mode mapped flat no-normal no-metal no-rough srgb-data
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/cycles/render.py -- --scene grove --device OPTIX --width 1920 --samples 96 --mode raw opaque thin excess
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/cycles/render.py -- --scene street --device OPTIX --width 1920 --samples 96 --mode dry uniform damp pools ripples
python studies/cycles/export.py
```

`export.py` writes to `docs/media` by default. Pass `--out-dir .local/review` to keep experiments separate. Source PNGs and JSON sidecars live in `.local/renders`.

## Film

The silent film is three six-second dollies. Each pair shares a moving 3D camera and a focus path. For the desk only, light flags remain in the scene but are hidden from camera rays during the move. The surface rings advance with time on the treated street. At 24 fps each track contains 144 separate renders at 1600×900, 48 samples per pixel. The clip has **432 output frames from 864 source frames**. The wipe runs from second 1 to 5 in each shot. The right side is the second condition.

| Time | Baseline | Treatment |
| --- | --- | --- |
| 0–6 s | `desk-flat` | `desk-mapped` |
| 6–12 s | `grove-raw` | `grove-thin` |
| 12–18 s | `street-dry` | `street-ripples` |

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/cycles/film.py -- --scene desk --device OPTIX --mode mapped flat
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/cycles/film.py -- --scene grove --device OPTIX --mode thin raw
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/cycles/film.py -- --scene street --device OPTIX --mode ripples dry
python studies/cycles/encode.py
```

The [encoder](encode.py) checks dimensions and frame completeness, expects the stills for the cover and verifies the final stream with ffprobe. `--only desk` builds a single shot from existing frames. `--resume` on the renderer assumes identical settings. Offline rendering time says nothing about the frame rate of the live example.
