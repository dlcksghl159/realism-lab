# Through the wires

[Play two synchronized views](https://dlcksghl159.github.io/realism-lab/#motion) · [Watch in English](https://dlcksghl159.github.io/realism-lab/media/through-the-wires.mp4) · [한국어 영상](https://dlcksghl159.github.io/realism-lab/media/through-the-wires.ko.mp4) · [Orbit the fan](https://dlcksghl159.github.io/realism-lab/?model=fan#motion) · [Scores](snapshot/summary.json)

[![The original Air 04 desk fan on the workbench](../../docs/media/motion/cover.webp)](https://dlcksghl159.github.io/realism-lab/?model=fan#motion)

A blade moves. A wire in front of it stands still. A single pixel can see either one depending on the subpixel offset. Should we use its previous color?

**Practical result.** Verify motion and history rejection separately. Check both the moving object and a fine stationary feature in front of it. Our speed rule passed both whole-image checks. On the stationary guard with only the rotor moving, its change error rose **22.73%**. [See that regression](https://dlcksghl159.github.io/realism-lab/?motion=spin&area=guard&methodA=object_both&methodB=joint#motion). Select **Show region** to see the scored pixels in each frame.

## Try the skill on real frames

Use Python 3.10+, Pillow and NumPy. From the repository root run the following commands. No Blender, video decoder or network access is needed.

```sh
python studies/motion/example.py
python skills/realism-lab/scripts/temporal.py .local/motion/example/reference .local/motion/example/joint --mask .local/motion/example/mask --meta .local/motion/example/reference.json .local/motion/example/joint.json --per-frame
```

The first command expands a [lossless RGB strip](example.png) into folders and prints three comparisons. It contains frames 009–026 of the combined path, starting phase 0. Each row holds five 144 × 108 tiles starting at (272, 48) of the corresponding view. The columns are the reference, camera reprojection, rigid reprojection with two checks, the joint rule and the rotor-transition mask. The first row initializes the difference. The remaining 17 pairs contribute 40,215 pixels.

| Estimate | Color MAE | Change MAE |
| --- | ---: | ---: |
| `camera` | 22.5490 | 29.7420 |
| `object_both` | 12.8679 | 18.6325 |
| `joint` | 11.3290 | 17.6383 |

This is a small exercise with rounded display values. The main study uses unrounded reconstructions, full frames, all 63 eligible times and three starts. Removing `--mask` evaluates the full crop. Use two aligned folders of your own to test a scene with the [same script](../../skills/realism-lab/scripts/temporal.py). Read the [input contract](../../skills/realism-lab/references/evidence.md#aligned-sequences) first.

## Decision record

- [First protocol](design.md) in [9d1a793](https://github.com/dlcksghl159/realism-lab/commit/9d1a793) preceded the comparisons. Its primary test asks whether adding rotor motion to camera motion, without validation, helps at rotor transitions in the combined path.
- [Follow-up](followup.md) in [0677e9d](https://github.com/dlcksghl159/realism-lab/commit/0677e9d) followed inspection of the still and combined results. The rotor-only and camera-only scores were still unseen. All four paths use the same geometry. This is an internal check with two reserved paths.
- The [published ledger](snapshot) contains 217 capture records and 36,288 score rows. Those rows include empty masks, controls and correlated settings. They do not represent independent scenes or trials.

## First comparison

Each cell below is **color error / change error**, in displayed RGB codes. Lower is closer to the reference on either measure. All rows in this table use the combined camera and rotor path.

| Previous color rule | Full frame | Guard | Rotor transitions |
| --- | ---: | ---: | ---: |
| Current sample alone | 5.277 / 8.292 | 15.708 / 22.746 | 11.387 / 18.276 |
| Fixed screen location | 15.481 / 9.753 | 22.808 / 20.797 | 23.758 / 29.657 |
| Camera | 8.913 / 7.133 | 16.463 / 17.319 | 20.650 / 26.367 |
| Camera and rotor | 8.836 / 7.014 | 16.742 / 17.469 | 19.502 / 25.334 |
| Camera, depth | 6.434 / 6.976 | 16.165 / 18.081 | 13.271 / 19.903 |
| Camera and rotor, depth | 5.963 / 6.876 | 16.263 / 18.131 | 13.502 / 19.623 |
| Camera, color | 5.984 / 6.638 | 15.424 / 16.764 | 16.345 / 21.872 |
| Camera and rotor, color | 5.925 / 6.494 | 15.799 / 16.947 | 14.953 / 20.866 |
| Camera, both checks | 5.302 / 6.404 | 15.432 / 17.539 | 11.983 / 18.059 |
| Camera and rotor, both checks | 5.225 / 6.326 | 15.698 / 17.702 | 12.139 / 18.054 |

The [primary test](https://dlcksghl159.github.io/realism-lab/?motion=both&area=transition&methodA=camera&methodB=object#motion) passed. Adding rigid rotor motion reduced transition errors by **5.56% / 3.92%**. Both errors fell at all three starts. On the guard, they rose **1.69% / 0.87%**. On the full frame, they fell **0.86% / 1.67%**. The unvalidated result still had much higher transition errors than the single current sample.

With depth and color validation active, adding rigid motion instead changed transition errors by **+1.30% / −0.03%**. In that setting, using both motions instead of just the current sample changed errors by **+6.60% / −1.22%**. At a 0.2%, 0.5% and 2% depth tolerance, the two-check rigid results there were 12.134 / 18.053, 12.139 / 18.054 and 12.190 / 18.095. The winning comparison depends on the history policy and on the metric.

The web player defaults to a conspicuous **bundle** of object motion and two checks. Select camera versus camera and rotor to isolate motion. Select both checks on each side to repeat the validated comparison. The 2× or 4× view does not change the measurement region.

### What failed when everything stopped?

The [coverage diagnostic](snapshot/static_check.json) divides the fixed 640 × 360 image by how many of its nine samples see the guard. Of 15,868 partially covered pixels, 29,953 of 142,812 history lookups failed the 0.5% depth test across one complete nine-step offset cycle. That is **20.97%**. The same figure is 1.46% in pixels with no guard coverage and 8.21% in pixels entirely on the guard. Guard geometry includes the badge, rings and struts.

On the partly covered pixels, ordinary camera accumulation scored 2.181 / 2.597. Turning on depth rejection raised that to 13.313 / 7.463. The geometry was stationary. The chosen sample could change surface or depth as the phase moved. This exploratory partition motivated the next test.

## Follow-up result

Our control is full rigid motion, a 0.5% relative depth cutoff and a 3 × 3 neighborhood color clamp. The [joint rule](weighted.py) keeps less history during motion and softens the two checks near rest. These are full-frame results at the specified speed scale of one output pixel per frame.

| Path | Current sample | Control | Weight only | Joint | Joint vs control |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rotor only, reserved | 5.302 / 8.428 | 2.859 / 2.216 | 2.799 / 2.717 | 1.989 / 2.194 | −30.43% / −1.00% |
| Camera only, reserved | 5.291 / 8.292 | 5.167 / 6.076 | 3.954 / 5.857 | 3.952 / 5.852 | −23.52% / −3.68% |
| Stopped, exploratory | 5.308 / 8.413 | 2.242 / 1.405 | 2.242 / 1.405 | 0.608 / 0.703 | −72.90% / −49.99% |
| Both, exploratory | 5.277 / 8.292 | 5.225 / 6.326 | 4.117 / 6.188 | 4.115 / 6.184 | −21.24% / −2.24% |

Both reserved paths improved on both full-frame measures, including every start separately. This meets the stated rule for a **candidate** in similar conditions. On the rotor-only path changing just the weight raised full-frame change error by 22.57%. Softening the checks matters. On the stopped path the joint rule reduces exactly to fixed accumulation. [Recompute from the full tables](analyze.py).

| Path | Joint vs control on the guard | Joint vs control on rotor transitions |
| --- | ---: | ---: |
| Rotor only | −20.35% / **+22.73%** | −14.39% / −6.74% |
| Camera only | −20.82% / −0.74% | −20.25% / −15.86% |
| Stopped | −79.93% / −60.81% | No turnover |
| Both | −17.14% / **+3.49%** | −12.41% / −6.46% |

The scale matters. Halving it raised full-frame change error on both reserved paths (+2.10% rotor, +7.46% camera). Doubling it reduced those errors (−5.53%, −13.13%) but still increased the rotor-only guard’s change error by 15.01%. The decision uses the original scale. A new choice from these results would need a fresh test.

## Measurement details

- [Scene](fan.py) and [capture](capture.py). Blender 4.5.11 LTS, Cycles OptiX, RTX 4060, 1920 × 1080, 32 sample limit, seed 113, fixed exposure −0.42, AgX Medium High Contrast, Open Image Denoise, box filter, zero dithering. No depth of field or shutter blur. The camera follows a reversing 57 mm path on a 36 mm horizontal gate. A rigid rotor turns once in 72 steps at 30 Hz, or 25 rpm. The stopped case repeats one source. The other cases each use 72 captures. The desk assets and environment are [credited](../../ATTRIBUTION.md).
- [Geometry check](inputs.py). The same render gives display RGB, object index, camera-space depth and world positions. We reprojected every source hit. The largest residuals were 0.001565 source pixel horizontally, 0.001099 vertically and 0.000000477 m in depth, rounded up. The initial pose is shared. Compared with the stopped image, 307, 301 and 321 of its 6,220,800 RGB components differed by one code in the camera, rotor and combined paths. Within a path all methods share the exact same source. The [audit CSV](snapshot/both/checks.csv) includes both file and decoded RGB hashes.
- **Input.** Average 3 × 3 already rendered display samples to get a 640 × 360 target. Select one changing location per block for the input. Cycle row-major indices `4,0,8,2,6,1,7,3,5`, with starts 0, 3 and 6. This decimates filtered, denoised, tone-mapped samples. Input and reference overlap. A linear-light supersample or native low-resolution render would be another experiment.
- [History](resolve.py). Start at the current sample. Keep 7/8 previous color at nominal pixel centers. Add previous minus current projected location, transforming only rotor hits through their previous pose as needed. Bilinear interpolation uses OpenCV’s 1/32-pixel coefficients. Discard off-screen lookups. Compare the expected old depth to the nearest old phase-adjusted depth. Clamp to the current per-channel 3 × 3 range when enabled. No identity test, sharpening or future samples.
- **Speed rule.** Expand the speed magnitude by a 3 × 3 maximum and take the larger of that value and the preceding expanded value at the nearest reprojected point. With speed s and scale k use `w = 0.875 / (1 + s/k)`. In the joint rule, interpolate the old color toward the validated value by `min(1, 2s/k)` before blending with the new sample using w as history weight. Failed validation substitutes the current color. The weight-only variant always validates.
- **Regions.** The guard includes any hit out of nine. For transitions the absolute change in rotor hit count at a screen pixel is at least three. This is a turnover indicator and can occur under camera motion alone. The regions can overlap. In the combined case, including three phase starts, the full image, guard and transitions contribute 43,545,600, 6,938,217 and 2,179,506 pixel observations respectively. [Exact masks](masks.py) encode two little-endian bit planes per time, guard first, concatenated and zlib-compressed. The offline checks verify all 504 areas.
- **Errors.** Drop times 0–8. Score times 9–71, keeping time 8 for the first difference. For each screen pixel and channel let `e(t) = estimate(t) − reference(t)`. Accumulate `abs(e(t))` and `abs(e(t) − e(t−1))` in the current mask. Divide each sum by three times the total included pixels. Percent changes use `100 × (new / old − 1)`. A constant error can give a perfect change score. Scores use float reconstruction before video encoding. The player shows the first start in one synchronized nine-view H.264 video per path. Compression can obscure small differences.
- **Controls.** With no rotor motion the camera and rigid outputs must agree for each rule. At rest, unvalidated reprojection must match fixed accumulation. The follow-up re-evaluates the original control and checks every saved row. Empty regions have no score.

These are numerical comparisons of a particular moving image. Neither temporal human perception nor a commercial reconstruction system was tested. No game frame budget, production readiness or preference rating follows. Moving lights, skinning, reflections, transparency, cuts, dynamic resolution and different frame times deserve further tests. The [protocol references](design.md#background) place the reconstruction choices in context.

## Rebuild

A standard-library replay uses only files in this repository.

```sh
python -S studies/motion/analyze.py
python -S studies/motion/masks.py
```

To regenerate from geometry use an isolated environment with NumPy, Pillow, OpenCV, [OpenEXR](https://openexr.com/en/latest/python.html), FFmpeg and ffprobe. We used Python 3.10, NumPy 1.26.4, Pillow 9.5, OpenCV 4.10 and OpenEXR 3.5.2. Run from the repository root. The captures alone require about 16 GB. Leave additional space for the image sequences. The following commands write under `.local/`.

```sh
python studies/fetch.py desk --download
python studies/fetch.py desk --check
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/motion/capture.py -- --device OPTIX
python studies/motion/evaluate.py
python studies/motion/static_check.py
python studies/motion/weighted.py
python studies/motion/analyze.py --live-cache
```

Use `CPU` instead of `OPTIX` if needed. Keep a fresh directory for a changed setup. The capture script can resume with `--resume` after an interruption with identical settings. Inspect new CSVs under `.local/motion/run/` before considering a change to the published snapshot. Exact hashes can vary across render and library builds. For the original snapshot write only `checks.csv`, `errors.csv`, `weights.csv` in each case folder and the top-level `summary.json` and `static_check.json`.

These optional commands rebuild the web assets and sample files in the working tree. The final film command reads the published scores for its captions, so check the score match first. It needs fontTools and Brotli. It renders the diagnostic frames at half speed with nearest-neighbor magnification. The separate opening and closing lens shots use 64 samples, focus, blur and different exposure. They never enter the experiment.

```sh
python studies/motion/example.py --pack
python studies/motion/masks.py --pack
python studies/motion/encode.py
python web/motion.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/motion/cinema.py -- --device OPTIX
python studies/motion/film.py
```

### Reuse the prop

[Download Air 04](https://dlcksghl159.github.io/realism-lab/media/motion/air-04.glb) or rebuild it locally without any external assets.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/motion/asset.py --
python skills/realism-lab/scripts/gltf_audit.py .local/motion/air-04.glb
```

The [exporter](asset.py) produces a self-contained [glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) binary. Separate base, guard and rotor nodes, Y up, meters, 0.263 m pivot height, 2.4 s looping turn. The web model has 95,742 vertices, 147,316 triangles, 18 primitives, 10 materials and one animation. [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator) 2.0.0-dev.3.10 reported zero issues. The real-time file uses simpler radial tessellation, a floor-constrained cable, vertex tint and metallic-roughness materials with optional clearcoat. It omits the Cycles microfinish. The [viewer](../../web/prop.js) adds a wood plane, a fixed radial contact patch, environment and two lights. Orbit, change the key light, hide the guard or pause the rotor. This is a detailed inspection mesh. Profile and build appropriate LODs before using many copies.

The mesh, animation, study and films are [CC BY 4.0](../../ATTRIBUTION.md). The code and portable agent instructions are [MIT](../../LICENSE).
