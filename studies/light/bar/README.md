# Morning Shift · building Bar 05

[Watch the 21-second film](../../../docs/media/light/morning-shift.mp4) · [Inspect the counter](https://dlcksghl159.github.io/realism-lab/light.html) · [Experiments](../README.md)

![Bar 05 with the lights and finishes in place](../../../docs/media/light/reveal/morning.webp)

A pressure dial rises, a thin jet reaches the cup and the camera moves away to the breakfast service. Six views share a single clock. This is a silent 1920 × 1080 **offline Cycles render** at 30 fps. The machine, gauge, vessels, decoration, kitchen, tableware, linen, milk design, camera motion and pour are built in Python. The baked dye and individual movie frames can be regenerated. The project does not require a saved blend file.

## Where to look

| Shot | Frames inclusive | Lens / aperture | Inspect |
|---|---:|---|---|
| Pressure | 0–89 | 90 mm / f6.3 | Moving hand, shadow, reflections, raised lettering |
| Counter | 90–209 | 51 mm / f2.95 | Contact with the counter, depth cues, scale |
| Pour | 210–314 | 77 mm / f7.5 | Narrowing jet, transition from spout to surface |
| Crema | 315–404 | 93 mm / f11.6 | Moving dye, meniscus, ripples, rising level |
| Table | 405–524 | 53 mm / f5.3 | Creases, pastry, cup ear and nested milk pattern |
| Morning | 525–629 | 52 mm / f2.74 | Whole room, highlights on the body, sunlight through the frame |

The shutter spans 0.364 frame for camera and animated hand transforms. The jet, dye and procedural volume update once per output frame. Six separate camera paths avoid interpolating a camera through objects at a cut. AgX, Medium High Contrast, exposure −0.83. Adaptive sampling at 24–160 samples per pixel, threshold 0.016, with denoising. The plate under the glass uses the [thin shadow treatment](../dial.md). The movie uses the [seated marks](mount.py) and the [original bounded BFECC field](../dye.md).

## Build a frame first

Run at the repository root. The tested environment used Blender 4.5.11 LTS, Python 3.10 with NumPy 1.26.4 outside Blender, FFmpeg and ffprobe 7, and an RTX 4060 with OptiX. Blender uses its bundled Python. `--device CPU` is available. Render cost, noise and denoising vary by device. Allow several GB of scratch space for a full sequence.

```sh
python studies/fetch.py bar
python studies/fetch.py bar --check
python studies/light/bar/foam.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/light/bar/film.py -- --device OPTIX --name preview --seat --frames 49 151 330 --width 960 --samples 24 --minimum 8
```

Look in `.local/illumination/film/preview`. The numeric sidecars record the camera, angle, dye index and main settings. The preview uses lower settings. To build the master and web assets, use a disposable checkout. The following commands replace generated outputs.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/light/bar/film.py -- --device OPTIX --name master --range 0 630 --resume
python studies/light/movie.py
python studies/light/movie_check.py --live-cache
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/light/bar/reveals.py -- --device OPTIX
```

`--range` excludes the endpoint. `--resume` compares sidecar settings and checks the PNG end marker. It cannot detect arbitrary code or dependency changes. Start in a fresh folder after material or modeling changes. Use `--frames` to render specific frame numbers. `shoot.py` gives static layout probes with `--views wide dial brew drop latte plate`. The delivery encoder checks the entire 630-frame ledger, writes H.264 4:2:0 in BT.709 with fast start, and checks frame rate and size. The [decode check](../movie_check.py) also inspects frame order and conversion error.

## Delivery check

We decoded the [21-second delivery file](https://dlcksghl159.github.io/realism-lab/media/light/morning-shift.mp4) to RGB and compared every frame with its source. All 630 decoded frames had distinct hashes. Frame-wise mean absolute error averaged 1.882 on a 0–255 scale and peaked at 2.282. This includes color conversion, chroma subsampling and H.264 compression.

For order, average 6 × 6 blocks down to 320 × 180 and compare each decoded frame with its own source and the adjacent source frames. The corresponding frame was closer in all 630 cases. For motion, compare consecutive RGB differences at the same reduced size, excluding transitions between shots. [All frames, source hashes and shot statistics](../snapshot/film.json).

| Shot | Mean RGB error | Mean error in change | Largest source step at frame |
|---|---:|---:|---:|
| Pressure | 1.592 | 0.601 | 47 |
| Counter | 2.050 | 0.641 | 152 |
| Pour | 2.045 | 0.829 | 274 |
| Crema | 1.550 | 0.820 | 358 |
| Table | 1.896 | 0.873 | 461 |
| Morning | 2.043 | 0.666 | 582 |

## Construction choices

**Scale and manufacture.** The [chassis](chassis.py) and [hardware](machine.py) use millimetres, converted to metres in Blender. A folded shell, rolled transitions and a strip of polished metal catch narrow highlights as the camera moves. The crystal, index ring, hand and center pin are distinct objects. The cup rim, foot and handle define scale without a human figure. The [cutlery and linen](counter.py) use different geometries for the shallow spoon bowl, pressed handle and layers of cloth.

**Material and light.** The [palette](finish.py) layers roughness variation, low-frequency tint, small relief and coat. Longitudinal grain on the handle and a radial direction on turned hardware need different frames. The [room](room.py) has actual window bars and a 1.48° key. A café environment, four area lights and a bright exterior provide fill and visible reflections. The clay comparison keeps the glass, translucent leaf cutouts and exterior exceptions. It is a construction view. The pinhole pair isolates depth of field. [1,536-pixel controls](../../../docs/media/light/reveal).

**Flow.** For the falling stream use `v(h) = √(v₀² + 2gh)` with initial speed 137 mm/s and gravity 9,810 mm/s². Flux averages 1.62 mL/s, with three oscillations. Area is the emission-time flux divided by the local speed. The [free-jet argument](https://thales.mit.edu/bush/wp-content/uploads/2021/03/Lec11-slides.pdf) motivates the dependence of radius on speed. Nominal drop is 52.1516 mm and travel time 90.09 ms. We use that fixed delay for the level calculation. For a tapered vessel integrate the circular cross-section and invert the volume numerically. Relative to the nominal surface, the first and last displayed pour fields sit near −4.76 and +5.77 mm, a modeled increase of about 29.11 mL. The cup starts partly filled. The analytic stream and surface height are in [flow.py](flow.py).

**Visible departures.** The [jet mesh](brew.py) adds a cosmetic flare and irregular cross-section. Impact ripples, bubbles, [steam](vapor.py), the [milk motif](pottery.py) and [swirl velocities](foam.py) are art-directed. The jet starts in progress at the cut. The dial trajectory is animated independently of a pump. No pressure solve, aerodynamic breakup, bubble dynamics or thermal simulation is claimed. The 512² periodic dye includes a warm-up. Running `foam.py --method inverse` writes a separate experiment cache. The movie reader deliberately stays on the original method.

## Provenance

The [bar group](../../assets.lock.json) locks 58 input files from 12 [Poly Haven](https://polyhaven.com/license) CC0 entries. These cover the café environment, counter wood, walnut, plaster, croissant, jug, bowl, lemon, kettle and three plants. The downloader verifies every digest. Imported leaf cards bind separate opacity where the base image lacks alpha. [Source pages and authors](../../../ATTRIBUTION.md). All other scene construction is in these modules and their shared [Cycles](../../cycles) and [hardware](../../motion/hardware.py) helpers. The film and original stills use the repository's stated media license.
