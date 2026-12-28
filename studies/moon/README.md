# Moonwinder

A wind-up beetle crosses a clockmaker’s bench after closing time. Wake the sleeping sky without drawing the watcher's eye. Which details still help once the player has to steer?

[**Play Moonwinder**](https://dlcksghl159.github.io/realism-lab/moon/) · [Watch the short film](https://dlcksghl159.github.io/realism-lab/moonwinder.html#film) · [Follow the same inputs in play](https://dlcksghl159.github.io/realism-lab/moonwinder.html#run) · [Rebuild the game](workshop.md) · [Open the skill](../../skills/realism-lab)

## One tick, two outcomes

[Place the bell at tick 83](https://dlcksghl159.github.io/realism-lab/moonwinder.html?drop=83#bell). Before moving to 84, guess which owl will turn and whether you will get home. Then try the same run without a bell. The [timing study](timing.md) separates the location of the sound from the time it rings.

| If you are working on… | Start with | Change one condition |
| --- | --- | --- |
| Input | [A press between frames](pulse.md) | Delay delivery while keeping the physical press fixed. |
| UI | [Returning through a menu](navigation.md) | Reverse direction at a slider. Put a caption on the same side as the next target. |
| Camera | [The view around a corner](framing.md) | Turn a wide screen upright. Keep the player and owl in sight. |
| Art | [Lighting the bench](workshop.md) | [Close the aperture](https://dlcksghl159.github.io/realism-lab/moonwinder.html?pair=focus#compare) and try to read the gaze. |
| Performance | [Frame intervals](pace.md) and [cold starts](start.md) | Start the clock before the first frame. Check the first position as well as the wait. |

## Inside the case

| [![Closed wind-up beetle with a watch and six sprung feet.](../../docs/media/moon/beetle.webp)](fit.md) | [![The covers rise above the knees to expose a train of wheels.](../../docs/media/moon/opened.webp)](fit.md) |
| --- | --- |
| [The missing middle frame](fit.md) · The lid clears the leg at both ends. | [Probe your own joint](../../skills/realism-lab/references/clearance.md) · Check what happens in between. |

[Watch the lid test](https://dlcksghl159.github.io/realism-lab/media/moon/hinge.mp4) · [Text track](../../docs/media/moon/hinge.vtt) · Blender Cycles inspection renders. The model has three mesh budgets and separately posed parts. It comes from [small parametric tools](bench.py), a [new inlay pattern](casework.py), [six mechanical legs](limbs.py) and a [watch movement](hero.py).

[Room for the next turn](framing.md) · [A reflection at the foot of a machine](polish.md) · [Turning a baked shadow](turn.md) · [One extra vertex on each flank](mesh.md) · [A hole in the beam](seams.md) · [Leaving a chime](bell.md) · [A quiet crossing](hunt.md) · [The model kit](kit.md) · [Testing Godot and Three.js](ports.md) · [Inside the machine](inside.md) · [Between animation keys](keys.md) · [A clean footprint and a bad swing](gait.md) · [The first step away from a corner](slide.md) · [Use the movement code](../../skills/realism-lab/references/stride.md)

## What to borrow from a reference

Read a source for a relationship you can build and test. Decide early what to leave out.

| Reference | Keep | Change or omit |
| --- | --- | --- |
| [Korean astronomical clock](https://encykorea.aks.ac.kr/Article/E0063920) and [KASI reconstruction](https://www.kasi.re.kr/kor/publication/post/newsMaterial/29954) | A clock can make the movement of the sky visible. A small action low in the case should move a much larger part overhead. | Invent the train and the sky. No historical or astronomical accuracy claim. |
| [Lacquer box](https://www.metmuseum.org/art/collection/search/40526) and [case](https://www.metmuseum.org/art/collection/search/40499) | Set small bright pieces and fine wires against a dark ground. Reserve broad quiet areas so the eye can follow the edge at a distance. | Draw a new flower on a curved wing cover. Test the pattern both close and small. |
| [Planetary model](https://collection.sciencemuseumgroup.org.uk/objects/co56870/orrery-planetary-model) and [watch bridges](https://horopedia.org/bridges-en/) | Give a moving wheel a visible axis and a reason to stay in place. | Cheat clearances where the camera has to read a moving part. This is theatrical machinery. |
| [Beetle variety](https://www.nhm.ac.uk/discover/interesting-beetles.html) and [walking and galloping](https://pubmed.ncbi.nlm.nih.gov/24156806/) | A pair of hard wing covers and two alternating triangles of support. | Six articulated metal struts. An invented clockwork stride. No species model. |

These links are references for observation. No photographs, scans, textures or contours from these pages go into the geometry. Game measurements and visual preferences are separate questions.

## Rebuild the lid study

Run from the repository root. Rescore the archived observations with Python 3.10+ and its standard library.

```sh
python -S studies/moon/hinge_score.py
python -S studies/moon/yoke_score.py
python -S studies/moon/taper_score.py
python -S studies/moon/import_score.py
```

To rebuild the animation files only, install NumPy in a project environment and run `python studies/moon/clips.py`. The generator uses centimetres with Y up and −Z forward. [The writer](interchange.py) exports metres with a pivot for each part and linear vertex colors. The objects are siblings of each other. Attach any extra animation to the appropriate named nodes. Inspect the first pass of your engine's material import, especially color space, clear coat and the optional iridescence extension.

The following capture commands rewrite the archived observations. Use a disposable checkout. The reference environment used Python 3.10, NumPy 1.26.4, embreex 4.4.0.post1 and Blender 4.5.11. A different library build can change edge hits. Retain the original records and compare per-pose results before changing expected values.

```sh
python studies/moon/hinge.py
python studies/moon/yoke.py
python studies/moon/taper.py
python studies/moon/clips.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python studies/moon/imported.py
python -S studies/moon/import_score.py --models
```

Use Blender's active action in a separate background process. This example checks a single rear leg against the right cover in the wide, uncorrected control. The second command checks the same pair on the fitted model. Both write to new files.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python skills/realism-lab/scripts/clearance.py -- --asset .local/moon/Sweep0.glb --a WingR --b FemurR3 ShinR3 FootR3 --rigid --frames 0 60 --samples 61 --out .local/moon/first.json
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python skills/realism-lab/scripts/clearance.py -- --asset .local/moon/Open1.glb --a WingR --b FemurR3 ShinR3 FootR3 --rigid --frames 0 60 --samples 241 --out .local/moon/second.json
```

[The turntable](porch.py) sets up a neutral surface, five light cards and a macro lens. For example, with `Ease2.glb` in the local build folder, run the following for the front and back views. Append `--gpu OPTIX` on a suitable device.

```sh
blender -b --factory-startup --python-exit-code 1 --python studies/moon/porch.py -- .local/moon/Ease2.glb beetle,15,13.5,11 --height-at 1 --frame 0 --width 1640 --height 1120 --exposure -0.8 --samples 48 --fstop 51 --pull -1.36
blender -b --factory-startup --python-exit-code 1 --python studies/moon/porch.py -- .local/moon/Ease2.glb wings,12,-18,14 --height-at 1.22 --frame 60 --width 1640 --height 1120 --exposure -0.8 --samples 48 --fstop 51 --pull -1.36
```

Rebuild the two strips for the comparison, then assemble the 216-frame film with Pillow, FontTools with WOFF2 support and FFmpeg with x264. Text and timing come from the recorded observations. The render commands produce 122 PNGs in the local folder. `pair.py` replaces the generated film and poster under `docs/media/moon/`.

```sh
blender -b --factory-startup --python-exit-code 1 --python studies/moon/porch.py -- .local/moon/Sweep2.glb Sweep-pair,10,-6,4 --strip 0 60 --height-at 1.67 --x 1.47 --y -1.25 --width 960 --height 922 --lens 98 --samples 18 --exposure -0.75
blender -b --factory-startup --python-exit-code 1 --python studies/moon/porch.py -- .local/moon/Open2.glb Open-pair,10,-6,4 --strip 0 60 --height-at 1.67 --x 1.47 --y -1.25 --width 960 --height 922 --lens 98 --samples 18 --exposure -0.75
python studies/moon/pair.py
```

## Replay the walk

Use Python 3.10+ without site packages to rescore the archived rows. The tests cover reach, rate conversion, command phases and both the position and velocity left at a contact. The [walk](gait.md) and [wall](slide.md) reports explain the plans and units.

```sh
python -S studies/moon/tripod_score.py
python -S studies/moon/stride_score.py
python -S studies/moon/brake_score.py
python -S studies/moon/wall_score.py
python -S studies/moon/corner_score.py
python -S studies/moon/plane_score.py
python -S studies/moon/velocity_score.py
python -S studies/moon/exit_score.py
python -S studies/moon/actor_score.py
python -S tests/test_moon.py
```

The [support vertices](hulls.json.gz) used by the wall, room and full actor tests travel with the replay. Run `python studies/moon/silhouette.py` with NumPy 1.26.4 and SciPy 1.15.3 to check them against the detailed geometry. Convex hull output order can depend on the library build.

Run the movement and rig tests with Node 22. The commands below compare regenerated rows to the saved ones without changes to the repository. We used Node 22.17 on Windows x64. Tiny numeric differences in a math library may change a serialized row or the outcome of a grazing contact. If a comparison fails, examine the first difference. Only add `--write` to acquire a separate set of observations in a disposable copy.

```sh
node tests/stride.mjs
node studies/moon/tripod.mjs
node studies/moon/stride.mjs
node studies/moon/brake.mjs
node studies/moon/wall.mjs
node studies/moon/corner.mjs
node studies/moon/planes.mjs
node studies/moon/velocity.mjs
node studies/moon/velocity.mjs --exit
node studies/moon/actor.mjs
```

## Check the exported walk

Use the [plan](bake-plan.md), [ten result sets](bake.json) and [recorded poses](bake-runs.json.gz). The archive holds nine imported clips and the runtime solve. Each row starts with a turn flag and six leg records. The seven measurements are in millionths of a millimetre, listed in the order given in the results. A null reading is inapplicable. Sample number zero starts at time zero and the rate is 960 Hz.

```sh
python -S studies/moon/bake_score.py
```

To capture again, install the pinned npm packages with `npm ci --ignore-scripts` and use the NumPy setup above. The export creates local GLBs. The reader compares the loaded poses with the archived values. Pass `--write` to the reader only to make a separate capture. The scorer can also check the digest of each local model.

```sh
python studies/moon/bake.py
node studies/moon/bake.mjs
python -S studies/moon/bake_score.py --models
```

[Between the keys](keys.md) compares three export layouts and two approaches to removing keys. The two reduction studies keep a summary per leg in each clip, including the first sample where each maximum occurred. The metric order is marker discrepancy at any sample, the same at source ticks, change in local joint angle in degrees, horizontal pad slip and vertical pad error. Distances here are mm. Locations use zero-based sample and probe indices. The fixed-count archive contains 169 records and the tolerance archive contains 150. The scripts also compare the reloaded full-rate controls.

```sh
python -S studies/moon/keys_score.py
python -S studies/moon/limit_score.py
```

Optional recapture in a scratch checkout with the animation dependencies above. Allow 650 MB for models and intermediate tracks. No Blender installation is needed for these comparisons.

```sh
python studies/moon/strip.py
node studies/moon/keys.mjs
python -S studies/moon/keys_score.py --models
python studies/moon/strip.py --limit
node studies/moon/keys.mjs --limit
python -S studies/moon/limit_score.py --models
```

To recreate the illustrated instant, build the original nine walks, then run these commands. The [still exporter](still.py) keeps the mesh in the moving body's frame so the two views line up. The time and leg are the recorded peak knee error of World 30.

```sh
node studies/moon/still.mjs
python studies/moon/still.py
blender -b --factory-startup --python-exit-code 1 --python studies/moon/porch.py -- .local/moon/WorldPose.glb world,-0.8,-4.4,3.4 --x -1.49 --y 1.92 --height-at 1.42 --exposure -0.75 --lens 152 --width 1000 --height 740 --samples 42
blender -b --factory-startup --python-exit-code 1 --python studies/moon/porch.py -- .local/moon/ChainPose.glb chain,-0.8,-4.4,3.4 --x -1.49 --y 1.92 --height-at 1.42 --exposure -0.75 --lens 152 --width 1000 --height 740 --samples 42
```

## Check animated surfaces

[Inside the machine](inside.md) follows the same legs through a different test. Use the saved surface records directly with Python, then optionally recapture with the dependencies from the lid and walk sections. The second run uses four local worker threads and the same contact test in the body's frame. It checks that the original room cases have identical per-pose results including the part names.

```sh
python -S studies/moon/self_score.py
python -S studies/moon/fore_score.py
```

First run `python studies/moon/clips.py` if the original clips are absent. Install the pinned npm packages. Then run the following. These commands use the same three geometry budgets as the imported clip study. They can take several minutes.

```sh
node studies/moon/self.mjs
node studies/moon/fore.mjs
```

## The delivery files

[See the four actions](kit.md) and [the test in two engines](ports.md). The following use the standard library and the archived rows. Pose distances are in mm on disk except for `switch-runs.json.gz`, which uses integers in millionths of a mm. In that file each switch includes 31 world-space differences at three sample times. The order of markers is in `reader.json`.

```sh
python -S studies/moon/delivery_score.py
python -S studies/moon/reader_score.py
python -S studies/moon/switch_score.py
```

To recreate, start with `npm ci --ignore-scripts` and NumPy 1.26.4. Rebuild the original opening files if missing. Node 22 and Godot 4.8 stable were the two readers. Set `GODOT` to the absolute path to the Godot 4.8 executable if the command `godot` is unavailable. The engine runs headless in a temporary local project. Run from the repository root.

```sh
python studies/moon/clips.py
python studies/moon/kit.py
node studies/moon/delivery.mjs
python -S studies/moon/delivery_score.py --models
node studies/moon/ports.mjs --switch
python -S studies/moon/switch_score.py --models
python -S tools/package_moon.py
```

The packer only accepts files matching the verified model digests. Regenerated meshes or transforms may differ on another platform. Compare the actions before changing reference hashes. Keep models and test fixtures outside the skill installation. For contact checks import the intended clip on its own timeline. The [cross-reader](reader-plan.md) and [switch](switch-plan.md) protocols specify playback and sampling. The earlier reduced motion deliberately uses a different stance.
