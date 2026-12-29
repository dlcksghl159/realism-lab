# The pour that turned inside out

[Inspect the split view](https://dlcksghl159.github.io/realism-lab/teahouse/#stream) · [Download the animated GLB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.15.0/yuja-house.glb) · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/download/v0.15.0/yuja-house.glb.sha256) · [Use the fitting method on your mesh](../../skills/realism-lab/references/morphs.md)

Look between the spout and the mint. Same camera, material, light and animation time in Blender 4.5.11 LTS after importing the two exports. At frame 87 the surface on the left turns black near the cup.

| Original base | Revised base |
| --- | --- |
| [![A dark stream with a break in its highlight](../../docs/teahouse/inward.png)](../../docs/teahouse/inward.png) | [![A continuous pale reflection from spout to tea](../../docs/teahouse/outward.png)](../../docs/teahouse/outward.png) |

The first export passed a file validator. It also moved correctly. We took the evaluated vertices in Blender and measured the dot product of each normal with a unit vector pointing away from its ring center. For frames 81 through 111 we used 32 body rings with 18 vertices each. **13,609 of the 17,856 directions pointed inward.** At ring 28 in this frame the mean dot product was −0.99862.

## Keep the path and change the base

The game builds a fresh tube for each instant. A typical model viewer needs something it can read in a file. We fit eight additive position targets, with a separate weight on each. The zero-weight base could be a poor shape for a renderer to use as a reference. Changing the glass, exposure or absorption would have hidden the evidence.

For each target whose weight exceeds one half near the middle of emission, make this substitution.

```text
base'   = base + delta
delta'  = -delta
weight' = 1 - weight

base' + weight' × delta' = base + weight × delta
```

Apply each adjustment to the running base. This keeps weights in [0,1] and preserves interpolation between samples. The zero-weight mesh is now closer to a developed stream. The [expression in code](../../skills/realism-lab/scripts/morphs.mjs) yields a different basis for shading. It changed the evaluated positions by at most **0.000047 mm** across 181 samples. In the same Blender check, **zero directions pointed inward**. The smallest dot product was 0.999585. This test covers the central section while flowing, excluding inside overlaps and the compressed geometry at the start and end.

The file supplies normals on the base and position deltas on the stream. Engines can recompute normals, reuse the base normals or apply their own treatment. Other importers, tangents, reflections and transparent sorting need their own renders. Use a different solution for weights constrained to sum to one or a mesh with changing topology.

## Spend the same number of vertex arrays in four ways

[The fit](blend-shapes.mjs) sees 241 evenly spaced times plus samples 10 microseconds to either side of the first arrival and last release. Freeze the fit before measuring another 1,559 times on a shifted grid. All distances are in millimeters, relative to the game's tube at the same time. Report the peak on the two hidden end rings separately.

| Position representation | Body RMS | Body peak | End peak |
| --- | ---: | ---: | ---: |
| Nine equally spaced shapes | 6.98449 | 40.78061 | 43.02879 |
| Add the worst remaining pose until nine | 0.97822 | 2.84816 | 5.48330 |
| Select nine by minimizing weighted squared error over eight intervals | 0.33081 | 2.77743 | 5.58369 |
| Base and eight additive targets, densely sampled weights | 0.14776 | 0.35875 | 0.48023 |

The last row spends more weight samples and may require several active targets at once. Its vertex storage is comparable to the other rows. Runtime cost can be quite different. These are samples of [our authored motion](pouring.md), with no claim of agreement with a real fluid. [Raw scores and selected times](morphs.json).

## Use the model in your engine

1. Import the [28.2 MB self-contained GLB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.15.0/yuja-house.glb) at unit scale. It uses meters, Y up, one scene, 155,586 triangles, 98,854 vertices, 37 materials and 16 embedded PNG images. [Validator record](service.json) with zero errors, zero warnings and 13 informational notices about non-power-of-two textures.
2. Play **one** clip from its beginning. Choose `Pour Yuja`, `Pour Bloom` or `Pour Mint`. Each contains 15 channels. The variants share the kettle and jet. Step keys shrink the unused garnishes to 0.001 scale. Blending variant clips together can make two garnishes partially visible. Keep the shape keys and the original vertex order, and allow enough bounds for the fully extended stream.
3. In Blender, use 60 fps and select the same take on every animated object and on the Jet shape keys. The [readback script](readback.py) switches the action slots together. In Godot, keep blend shapes enabled and choose one clip in the imported animation player. Check the first frame and the same instant after seeking backwards.
4. Light the scene. The file includes metallic and roughness maps, normal maps and material extensions for transmission, volume and index of refraction. The reference rectangular lights in `extras.lightReference` are placement data. The browser's custom shader, shadows, steam, interface, audio and camera are separate. For a receiver without transmission support, try `node studies/tea/glaze.mjs --opaque` after the local build and tune the resulting `dist/yuja-opaque.glb` in that renderer.

For [the engine check](engines.json) we sampled a common clip 181 times at 60 Hz including both endpoints. Blender reads its actual evaluated mesh. Godot headless imports the file, seeks the player and combines the imported blend buffers with the sampled weights on the CPU. The largest disagreement between any corresponding stream vertices was **0.006056 mm**. Relative to the procedural web version, the two imports reached roughly **0.163 mm RMS** and **0.480 mm maximum** across all 612 vertices at the 78 flowing times. This includes the end rings and uses different times from the fitting test above.

We also check which garnishes are enabled in all three clips. The stored run used Blender 4.5.11 LTS and Godot 4.8 on Windows. The checks passed with Godot 4.4.1, 4.5.2, 4.6.3 and 4.7.2 too. On 4.4.1 the test reads the importer mesh before the dummy renderer. These checks exercise import and animation data. They do not measure Godot's final pixels or validate the model in Unity or Unreal.

## Rebuild from the source

Use a clean, disposable copy of the repository for this. The complete build replaces the **tracked** browser art, bundled game and `service.json`. It writes intermediate files under `.local/tea` and exports under `dist`. The downloadable skill runs independently of this study.

For the recorded run we used 64-bit CPython 3.10.10 in an isolated environment, Node 22, the locked npm packages, Playwright Chromium, Blender 4.5.11 LTS, Godot 4.8 and FFmpeg with libx264. Start at the repository root. Activate a fresh Python environment first. The pinned versions below are for reproducing a historical run with the specified inputs. Use maintained versions in your own project and expect image or codec changes.

```sh
python -m pip install --only-binary=:all: -r studies/tea/requirements.txt
npm ci
npx playwright install chromium
python studies/fetch.py tea --download
python studies/tea/produce.py --build --compare --film
```

The [source lock](../assets.lock.json) identifies four CC0 inputs, 47.3 MiB. [Credits](../../ATTRIBUTION.md) · [Build driver](produce.py). Supply `--blender`, `--godot` or `--ffmpeg` with an executable path if needed. The driver checks the local inputs before baking. It never runs the download command. The three operations also work separately.

- `--build` makes the motifs, citrus and mint maps, fits the supports in Blender, bakes visibility, compresses the browser geometry, assembles the GLB, renders three 384 px buttons on CPU and captures six 1600 × 900 stills with the in-game WebGL renderer. It rebuilds the site bundle and checks the spout against the playable geometry.
- `--compare` needs the local build intermediates. It makes the intentionally faulty export separately, samples both in Blender, imports the corrected one in Godot and runs [the checks](engines.mjs). To render the matched stills under Cycles, run the following two commands after the comparison. Add `--gpu` after `--render` on an OptiX system.

```sh
blender -b --factory-startup --python-exit-code 2 --python studies/tea/readback.py -- --render --before
blender -b --factory-startup --python-exit-code 2 --python studies/tea/readback.py -- --render
```

- `--film` works from the shipped browser art with npm dependencies, Chromium with WebGL 2 and FFmpeg. It captures 840 frames at explicitly chosen times. The [14-second film](https://dlcksghl159.github.io/realism-lab/teahouse/#film) is silent and encoded at 1920 × 1080 and 60 fps. The export rate does not measure real-time performance. Try `node studies/tea/reel.mjs` for a sparse preview.
With an empty intermediate directory and a separate Python environment, we fetched the four locked inputs, built the service and captured the film on the same Windows machine. The 25 browser art files, GLB and MP4 all matched the recorded hashes. The command uses existing camera and modeling code and the distributed movie as a hash reference. The movie bytes are never used to render frames.

`--exact` makes a difference from the **pre-run** hashes fatal. A changed disk file must be investigated in context. In repeated OptiX runs two lossy button images differed slightly. The CPU button run produced matching bytes here. Different renderers, drivers, encoders and Python libraries can change files. For an independent check, compare to the [release hashes](https://github.com/dlcksghl159/realism-lab/releases/tag/v0.15.0) from an unmodified checkout.

Credit the original scene and film as **Yuja House by Realism Lab** under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Include a link to [the work](https://github.com/dlcksghl159/realism-lab/tree/main/studies/tea), identify changes and keep the separate source credits. Original code is [MIT](../../LICENSE).
