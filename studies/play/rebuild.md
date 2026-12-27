# Rebuild Morning Shift

Choose the smallest check that answers your question. Run commands from the repository root. The [game](https://dlcksghl159.github.io/realism-lab/play/), [mesh inspector](https://dlcksghl159.github.io/realism-lab/mesh.html) and [lighting viewer](https://dlcksghl159.github.io/realism-lab/lens.html) use checked-in files and need none of the offline tools.

| Goal | Start here | Extra inputs |
| --- | --- | --- |
| Replay the decisions | [Summary checks](#summary-checks) | Python standard library |
| Score the exact rendered images | [Read the original pixels](#read-the-original-pixels) | NumPy, Pillow and one release ZIP |
| Recompute the geometry choices | [Triangle study](geometry.md) | Node, Python, embreex and the geometry ZIP |
| Edit a machine in a DCC tool | [Download BAR 05](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/bar-05.glb) | glTF 2.0 importer |
| Change the game | [Build and controls](README.md) | Node, Python and WebGL 2 |
| Rebuild its assets | [Before opening Blender](#before-opening-blender) | Blender, credited materials and the geometry run |
| Recreate the image comparisons | [Acquire a new set](#acquire-a-new-set) | Blender and Chromium |

BAR 05 is the free-standing machine export, with 153,513 triangles and embedded images. It uses standard glTF materials and optional clearcoat, emissive strength and index of refraction. Bring your own light. The interactive scene adds custom shaders, a room, probes and controls. Credit [Realism Lab and the inputs](../../ATTRIBUTION.md) when adapting the original model.

## Summary checks

```sh
python -S studies/play/freeze.py
python -S studies/play/ray_scores.py
python -S studies/play/move_scores.py
python -S studies/play/integer.py
python -S studies/play/exchange.py
python -S studies/play/repeat.py
python -S studies/play/highlights.py
python -S studies/play/displays.py
python -S studies/play/rebake.py
python -S studies/play/frame_scores.py
python -S studies/play/triangles.py
python -S studies/play/overlay.py
python -S studies/play/present.py
```

The [locked inputs](renderer-lock.json) cover the source of the comparison, camera lists, JS dependency versions and nine runtime assets. Text is hashed with LF line endings. Keep Python assertions enabled. `python tools/check.py` also runs the other studies.

## Read the original pixels

Create `dist/` if needed. Save [glint-frames.zip](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/glint-frames.zip) or [light-frames.zip](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/light-frames.zip) there. Use the matching command.

```sh
python studies/play/archives.py glint --measure
python studies/play/archives.py test --measure
```

The script checks the list, every image digest and the embedded measurements before recalculating them. Omit `--measure` for a standard-library integrity pass. Use `--file path/to/download.zip` to read from another directory. The 441 motion frames include reference crops with a denoising border. The 215 stills are full images. The website's smaller WebP images are for viewing.

## Before opening Blender

Use a fresh, disposable checkout for each variant. Outputs and partial caches live in `.local/`. Some generation tools deliberately update tracked files when requested. Never mix blocks from two lighting setups. The work below used 64-bit Windows, Blender 4.5.11 LTS, an RTX 4060, OptiX, Python 3.10, Node 22.17, the locked npm dependencies and Playwright Chromium 145.0.7632.6. Other platforms and floating-point paths may differ. The Blender scripts use Blender's own Python. Use an isolated environment for the external Python packages.

```sh
npm ci
npx playwright install chromium
python -m pip install numpy==1.26.4 Pillow==9.5.0 scipy==1.15.3 embreex==4.4.0.post1 fonttools==4.63.0 brotli==1.2.0 opencv-python==4.10.0.84
python studies/fetch.py bar --download
python studies/fetch.py bar --check
python studies/play/prepare.py
python studies/light/bar/foam.py --count 241
```

The downloader checks twelve explicitly listed [CC0 inputs](../assets.lock.json). The font comes from the included OFL Barlow Condensed subset. Frame 240 supplies the resting surface. The optional raster follow-up in the geometry study also uses Numba. Set `OPENBLAS_NUM_THREADS=1` for the CPU passes if your math library oversubscribes workers.

Choose one source path.

- For a full lighting rebuild, put [bar-geometry.zip](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/bar-geometry.zip) in `dist/`. Follow the [geometry commands](geometry.md) from `source_cache.py --extract` through `move_scores.py --live-cache`. Keep this checkout for the bake.
- To evaluate original Blender objects again, use a different checkout with the same prerequisites and replace the extraction step with the command below. Run the simplification, distance and tier commands on that new stream. Compare with `repeat.py`. Blender can change polygon order. [We observed new counts in 13 groups](geometry.md#what-repeats-after-rebuilding-the-source). Code that assumes the release topology needs a fresh review before moving on.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/play/source.py
```

## Build the light

These commands assume `blender` is on your path. Pass `CPU` in place of `OPTIX` where needed. A complete run is substantial. The receiver chunks cache by sample counts and step size. The position digest catches changes in placement. A material or illumination change still requires a clean cache.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/play/objects.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/play/pigment.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/play/chart.py
python studies/play/maps.py
python studies/play/seed.py
python studies/play/planes.py
python studies/play/cavity.py
python studies/play/contacts.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/play/gather.py -- --device OPTIX --samples 112 320
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/play/gather.py -- --device OPTIX --planes --step 49152 --samples 32 96
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/play/gather.py -- --device OPTIX --contacts --step 32768 --samples 48 160
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/play/panorama.py -- --device OPTIX --probes room --size 512
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/play/panorama.py -- --device OPTIX --probes alcove board --size 384
python studies/play/pack_light.py
python studies/play/export_bar.py
node studies/play/compress.mjs
node studies/play/gltf_test.mjs
```

The browser payload is in `.local/bar-play/bake/`. The standalone `.local/bar-play/bar-05.glb` is separate. To evaluate the new payload against the original lighting archive, keep the published files intact and run the following **before** acquiring another set. The last step writes `.local/bar-play/rebake.json`. Changing shaders or poses would confound a bake comparison.

```sh
python studies/play/angles.py
node studies/play/replay.mjs test --bake
python studies/play/rebake.py --capture
```

Use `node web/build-play.mjs --assets` only in a branch or copy where you intend to replace the released assets. This invalidates the original hashes. A new bake can differ even with the same scene. See [what changed in a separate build](rendering.md#does-a-new-bake-agree).

## Acquire a new set

The reference requires the credited assets, font and foam steps above. The browser uses the **checked-in** assets by default. Acquire the following in a fresh copy. The harness routes the test page and assets locally, and requires hardware WebGL 2 with float attachments.

```sh
python studies/play/angles.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/play/truth.py -- --part test --device OPTIX
node studies/play/replay.mjs test
python studies/play/displays.py --capture
```

For the four tracks, all variants set their own smoothing. The initial development value was 2 and the scoring code checks that metadata. In the disposable copy only, reproduce it, then restore the selected 0. If interrupted, restore `web/bar/choice.js` before running any other check.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/play/truth.py -- --part glint --device OPTIX
python -c "from pathlib import Path; Path('web/bar/choice.js').write_bytes(b'export const selected = 2\n')"
node studies/play/replay.mjs glint
python studies/play/highlights.py --capture
python -c "from pathlib import Path; Path('web/bar/choice.js').write_bytes(b'export const selected = 0\n')"
python -S studies/play/freeze.py
```

These runs use `.local/bar-play/images/` and write new `.measurements` files there. They leave the original decisions in `snapshot/`. New results may differ with the driver, version, denoiser or device. The [lighting study](rendering.md) uses the [earlier track decision](highlights.md).

For a timing run, close competing GPU work first. The timer path additionally requires `EXT_disjoint_timer_query_webgl2`. Inspect the browser and adapter recorded beside the samples. Any simulated adapter invalidates this timing test.

```sh
node studies/play/frames.mjs
python studies/play/frame_scores.py --live-cache
```

This writes fresh data under `.local/bar-play/`. Never replace the release measurements to force agreement.
