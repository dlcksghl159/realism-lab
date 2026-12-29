# Engine No. 27

A working miniature railway for Godot. Look down the connecting rod, freeze a turn of the wheel and see how a smaller clip can pull a piston apart. Take the locomotive into your own project or replace it with a rig of your own.

[Download the kit](https://github.com/dlcksghl159/realism-lab/releases/download/v0.14.0/rolling-stock.zip) · [Just the engine](https://github.com/dlcksghl159/realism-lab/releases/download/v0.14.0/no27.glb) · [Interactive study](https://dlcksghl159.github.io/realism-lab/bench/) · [Methods and results](https://github.com/dlcksghl159/realism-lab/tree/main/studies/line/transfer)

![An in-engine view of the locomotive, flatbed and its load in the workshop](https://dlcksghl159.github.io/realism-lab/bench/workshop.webp)

## Try the failure in 30 seconds

Unzip the whole kit. Open `rolling-stock/project.godot` in **Godot 4.8** on desktop, let it import and press **F5**. We tested the scene in Forward+. The first import may take a moment. Keep the `.glb.import` files beside the models.

1. Press **G**. The camera moves in on the far piston at 47/60 of an engine revolution. The two markers are the shaft end and its socket. On our build they were about 1.25 mm apart.
2. Press **O** without moving the camera. Compare the offset with all the keys retained. These are distances between attachment points in the local XY plane. The drawing projects them onto the screen.
3. Press **K**. This additional clip retained the quarter turns of the constant-speed wheels and reduced the linear position tracks within 0.005 mm. Two marked event times stayed on each position track. That left 618 keys on the engine instead of 854. Press **K** again to restore the original.
4. Try **S** twice, then **Space**. Watch the piston in slow motion. Switch back with **O**. Press **R**, then **5** to see the whole train.

The example calls `Animation.optimize()` on a duplicate so you can compare both clips in one import. Your result may differ with engine version. The browser study also measures direct imports with different settings.

| Control | Action |
| --- | --- |
| Drag the scene, wheel | Orbit, zoom |
| 1 through 5 | Engine, running gear, piston, cargo, full train |
| Space, S | Run or pause, cycle speed |
| Slider, comma / period | Scrub the eight-second round trip, step by 1/120 s |
| G, O, K | Inspect the offset, toggle native optimization, toggle the pinned version |
| C, M | Cycle eight loads, switch model detail |
| H, Esc, R | Hide controls, pause and show controls, return to the opening view and time |

## Take it apart

- `models/engine.glb` is also distributed as `no27.glb`. The 13 rigid parts share a one-second wheel cycle. The 60 intervals include both ends. The track contains no forward travel.
- Local units are metres, +Y up, wheels spin about Z, forward is −X. The train in `assembly.gd` receives signed travel in millimetres. Each player seeks to the positive remainder of distance / circumference, with radii of 10.5 and 6 mm. Change direction and the running gear follows. The 100× scale in `workshop.gd` is a presentation choice on the common parent.
- The load shares the wagon origin. With the engine at zero, put the wagon 0.083 m along +X and the drawbar at (0.047, 0.01185, 0) m. Keep the `-small` suffix consistent when switching detail. Use `models.json` for per-file triangle counts and digests.
- The packed models store occlusion, roughness and metalness as **linear data**. Each strip represents a separate material. Keep ordinary linear filtering **without mipmaps** and lossless storage for these images. See `part()` in `assembly.gd`. If your importer combines rows or you want editable material factors, use `engine-materials.glb`. The stand's wood treatment is a separate shader. Keep mesh compression off for this long part to preserve its coordinates.
- On this rig, letting Godot reduce the keys can move the ends of two touching parts independently. Start with animation sampling at 60 FPS and the AnimationPlayer optimizer disabled. Verify in your runtime. This is a fixture-specific choice.

The `contacts.gd` trial assumes a one-second, 61-sample track for each moving component and specific part names. Its wheel edit only works for this known rotation. The reusable helper in `linear_track.gd` handles linear positions. It leaves rotations alone.

## Rebuild from a source checkout

The source directory on GitHub omits generated models. From the **repository root** with Node.js, npm, Python 3.10+ and optional Godot 4.8 on PATH, run

```sh
npm ci
node studies/line/transfer/kit.mjs
python -S tools/package_line.py --godot godot
```

Omit `--godot godot` to package without running the freshly extracted scene. The outputs are `dist/rolling-stock.zip` and `dist/no27.glb` plus SHA-256 files. The archive contains its own file manifest. From the extracted project directory you can run

```sh
godot --headless --import
godot --headless --quit-after 12 -- --check
godot --headless --script tests/corner.gd
```

The last command creates a three-key path in memory and prints what happens at its middle key. It needs no train, editor plugin or GPU.

## Measure your own markers

In the extracted project, the following commands create three local CSV files and compare the pinned clip with the intact clip. The exporter chooses a new folder if `captures` exists. Use the folder it prints.

```sh
godot --headless --script traces.gd
python -S marker_compare.py captures/all.csv captures/pinned.csv --pair Slide Shaft xy --pair Pin Main xy --max-mm 0.017
```

Change the second file to `captures/optimized.csv`. A result outside that budget exits with code 1. These five markers are expressed in the engine's local frame, with millimetre reports from metre inputs. Sample 720 is the wrapped start. Five later requests revisit earlier times. The study also checks the unwrapped endpoint and the full geometry separately. Each row records the transformed point, including its local offset from the part pivot.

## Credit

Code under MIT (see `LICENSE`). Original models, animations, writing and images by Realism Lab contributors, [Realism Lab](https://github.com/dlcksghl159/realism-lab), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit the contributors and indicate changes when adapting. No engine, fonts or third-party models are bundled.
