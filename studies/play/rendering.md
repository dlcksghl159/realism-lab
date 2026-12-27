# What brings the browser closer to the offline shot?

[Slide between the renders](https://dlcksghl159.github.io/realism-lab/lens.html) · [Play the game](https://dlcksghl159.github.io/realism-lab/play/) · [Image protocol](image-plan.md) · [Recorded observations](snapshot/display.json) · [Rebuild](rebuild.md)

Look at the front of the tray. It sits under a metal roof, above a wooden counter and beside a cup. A single room map can put the same bright wall into all three reflections. In this room, **fixing the local light** reduced median paired RGB error against Cycles by **28.25%**. The largest individual gain came from changing the diffuse fill. Some attractive surface details hurt the match.

## A fair switch

We designed the renderer using the five home cameras. We fixed its [source, assets, controls and new views](renderer-lock.json) before measuring. We chose the [highlight filter](highlights.md) on separate camera tracks first. Then we moved twice around each home camera, preserving its target. No fitting, cropping, registration or exposure matching followed.

- **Reference.** Full Blender scene with 30 seated stamps, thin shadow glass, no running pump, foam pattern at frame 240. Cycles, 160 samples per pixel with denoising, horizontal 36 mm gate, exposure −0.83, AgX Medium High Contrast, 1280 × 720. Seed 113 on all shots and 239 again on each A shot.
- **Browser.** The [selected mesh](geometry.md), same pose, setting and display size. Each of ten treatments got one current render and a separate 16-sample still. The UI, steam and running jet stay out of this measurement. There are 200 browser images and 15 references.
- **Room map.** Keep the geometry, direct sun, lens, materials and display path. Replace the diffuse fill with room illumination, turn off local reflections and remove local occlusion. This is the joint control on **B** in the game.

For every matched pair, take the mean absolute difference across all RGB display codes from 0 to 255. Also measure differences after averaging non-overlapping 16 × 16 tiles. For edge error, subtract the horizontal and vertical first differences of luma, then take absolute values and average over all valid edges. Luma weights are 0.2126, 0.7152 and 0.0722 on display codes. These scores give no special weight to a player's objective.

| 16 samples | Counter A | B | Dial A | B | Pour A | B | Cup A | B | Table A | B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Room map | 21.16 | 21.83 | 11.78 | 11.89 | 25.49 | 24.18 | 15.08 | 15.21 | 12.74 | 12.76 |
| Full | 13.34 | 15.86 | 8.83 | 7.54 | 18.06 | 19.10 | 11.98 | 12.60 | 8.66 | 8.11 |

Compute `100 × (1 − full / control)` within each view and take the median. The rule required at least eight wins, a median RGB reduction of at least 15% and no rise in median tile error. All ten improved. The weakest gain was 17.16% at Cup B and the strongest was 36.99% at Counter A. The medians of the absolute RGB errors were 15.14 and 12.29. Dividing those two numbers would lose the pairing.

| How we looked | RGB reduction | Tile reduction | Edge reduction |
| --- | ---: | ---: | ---: |
| Settled camera | 28.25% | 32.74% | 6.41% |
| Single current frame | 28.01% | 32.26% | 5.74% |
| Five A poses, seed 113, settled | 29.14% | 32.99% | 7.55% |
| Same A poses, seed 239, settled | 29.15% | 32.95% | 7.63% |

Median disagreement between the two sets of references was 1.09 RGB levels. Both sets share geometry, sampling assumptions and a denoiser. The agreement checks sensitivity to one source of noise. Establishing photographic fidelity or a viewing preference would require independent evidence.

## Remove one piece

Positive values mean the full renderer was closer. The last column names all losses at 16 samples. These secondary comparisons share components and cannot be added.

| Removed or replaced | RGB gain, 16 | RGB gain, one | Wins, 16 | Where the change backfired |
| --- | ---: | ---: | ---: | --- |
| Baked diffuse fill | 23.21% | 22.97% | 10 | — |
| Local reflections | 13.23% | 12.88% | 9 | Dial B, 0.46% worse |
| Finite sun | 4.48% | 4.94% | 10 | — |
| Lens blur | 10.21% | 12.53% | 10 | — |
| Surface detail | 1.34% | 1.47% | 8 | Pour A and B, up to 5.05% worse |
| Local occlusion | 4.11% | 4.10% | 8 | Dial A and B, up to 1.81% worse |
| Original object coordinates | 5.04% | 5.37% | 10 | — |
| Shift through the crystal | 0.00% | 0.00% | 4 | Six ties |

Occlusion also lost at Table B in a single frame. Surface detail slightly increased median edge error at 16 samples. A whole-image median missed the glass entirely. Aiming directly at the instrument showed a much larger difference. Check **Dial A** and **Dial B**, then check the actual ability to read the needle. Two near-identical screenshots cannot settle that question.

## Inside the approximation

1. **Separate direct sun from fill.** [Gather](gather.py) uses small white triangle receivers, lifted 32 µm with a 40 µm footprint. Bake the direct diffuse pass with the sun off, then the indirect pass with the sun on. Hide moving parts for the static measurement. The selected mesh contributes 437,590 vertex records. [Planar patches](planes.py) provide 1,431,328 samples on 150 large surfaces. [Contact samples](contacts.py) add 164,368 around supports. Two [shadow maps](../../web/bar/shadow.js) cover 2.35 m and 0.467 m spans for the runtime sun. Rebuild the static term after changing the room or light.
2. **Localize bright reflections.** Three [panoramas](panorama.py) cover the room, counter board and recess. Intersect a reflected ray with a proxy box and look from the capture center toward the hit. Fade the correction near openings, at uncertain angles and on rough surfaces. [The ceramic proxy](../../web/bar/mirrors.js) is a shaded ellipsoid with no handle or interior. The real cup must never see itself through this shortcut. Check the grate and spoon as the camera moves.
3. **Keep surface coordinates through batching.** [Measure a 64³ lattice](pigment.py) in Blender. Pack two indices per byte from twelve gradient directions. The [browser shader](../../web/bar/surface.js) reconstructs a repeating field, reduces high frequencies with the footprint and looks up each part's original coordinate transform. Compare against a single coordinate system after merging. The finite volume repeats and cannot recover the whole source shader. See [Perlin's interpolation discussion](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-5-implementing-improved-perlin-noise) and the [Blender Noise Texture](https://docs.blender.org/manual/en/4.5/render/shader_nodes/textures/noise.html).
4. **Treat the glass as a local optical effect.** Trace a backwards ray through an approximate curved face and planar back with index 1.47. Apply the lateral displacement to the visible dial while keeping the original position for shading. The [code](../../web/bar/optics.js) fades at the rim and at grazing angles. This shortcut omits internal reflections and focused caustics.
5. **Move the lens, keep focus.** The single pass estimates near and far blur from depth. For a still, [sample the aperture and sensor](../../web/bar/still.js) using radical inverses in bases 2, 3, 5 and 7. Translate the camera and shift its projection to keep the focus plane fixed. Accumulate in scene-linear space before applying a [48³ display lookup](chart.py). An edit invalidates accumulation. Check a moving foreground at the edge of the background. A screen filter cannot see behind a solid silhouette.

## How much work fits in a frame?

The [timing plan](frame-plan.md) used three fresh Chromium 145.0.7632.6 sessions with ANGLE D3D11 on one RTX 4060. Five home views, 12 warm-up and 24 recorded rounds per view per session, six treatments and 2,160 retained WebGL GPU timer queries. We rotated order and kept slow results. Cells are median / nearest-rank p95 in milliseconds.

| Treatment | Session 1 | Session 2 | Session 3 | Pooled |
| --- | ---: | ---: | ---: | ---: |
| Room map, one | 4.28 / 5.40 | 4.28 / 5.22 | 4.30 / 5.21 | 4.28 / 5.25 |
| Full, one | 4.45 / 5.37 | 4.48 / 5.24 | 4.47 / 5.29 | 4.47 / 5.31 |
| Force local shadow redraw | 4.88 / 6.28 | 4.90 / 6.14 | 4.89 / 6.13 | 4.88 / 6.24 |
| Directional highlight candidate | 4.63 / 5.40 | 4.62 / 5.54 | 4.63 / 5.53 | 4.63 / 5.48 |
| Room map, 16 total | 58.61 / 79.45 | 58.06 / 79.63 | 58.34 / 79.08 | 58.24 / 79.31 |
| Full, 16 total | 62.09 / 79.80 | 61.60 / 79.78 | 61.94 / 79.45 | 61.68 / 79.78 |

The median paired time ratio for full vs room was 1.023 at one sample. Relative to full, a shadow refresh cost 1.135×, the directional filter 1.041× and a full still 14.54×. Refinement is spread across idle frames in the game. These queries exclude input, simulation, UI, startup and presentation. They may contain idle time on the GPU. Measure the full game on the target device before setting budgets. [All queries](snapshot/frames.csv) · [Order, draws and per-camera summaries](snapshot/frame-stats.json)

## Does a new bake agree?

We started again from [the frozen triangle inputs](geometry.md) in a separate checkout. Six of nine baked files differed in bytes. We captured all 200 browser images again and compared each with its original PNG and the **same** reference at seed 113. No browser image was identical. Median absolute drift across image means was 0.00293 display levels. The worst image mean was 0.00565 on Pour A with detail disabled at 16 samples. A single channel changed by up to four levels. The new full vs room reduction was 28.2478%, with ten wins. This is one repeat on the same computer. [Per-frame sums and hashes](snapshot/rebake.json) · [Compare another bake](rebake.py)

Run `python -S studies/play/displays.py`, `python -S studies/play/frame_scores.py` and `python -S studies/play/rebake.py` to recompute the summaries. The viewer uses compressed stills. For the original PNGs, save [light-frames.zip](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/light-frames.zip) in `dist/` and run `python studies/play/archives.py test --measure`. [Rebuild instructions](rebuild.md)
