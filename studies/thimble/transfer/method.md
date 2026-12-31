# From studio to second visit

[Main finding](README.md) · [Plan for import](before.md) · [Plan for restarts](again.md) · [Three.js procedure](mixer/records.md) · [Pose illustration](poses/)

## Asset card

[**Thimble.glb**](https://dlcksghl159.github.io/realism-lab/thimble/Thimble.glb) · 4,530,708 bytes · SHA-256 `555db50ba734b669288590604cfdc19bc5ac1b5c43d97c70183f61fd79ea4fcb`

Credit **Thimble by Realism Lab**, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Include a link to [the project](https://github.com/dlcksghl159/realism-lab) and identify any changes. The original generator is [MIT](../../../LICENSE).

- One fixed root named Motion. 27 rigid meshes, 93 primitives, 100,464 vertices, 194,044 triangles and 26 materials. No skeleton. The high detail is for inspection. Count draw submissions on your own device before making a crowd.
- glTF metres, +Y up, +X toward the nose, +Z toward the side camera. To read studio millimetres use `1000 × (x, −z, y)`. In a front view, check the ears before assigning screen left.
- `Run` lasts 0.4 seconds. Supply 54 mm of forward travel per cycle yourself. `Rest` lasts 1.6 seconds. Set looping in the player. The [studio](../studio/) has 24 poses per action. The exporter evaluates 96 intervals and repeats the first value at the end. All glTF samplers use LINEAR.
- Keep vertex colors. The [exporter](export.py) bakes tint and short-range occlusion per rigid group using 64 rays per vertex. The [writer](toy.py) stores the result as normalized 16-bit linear RGBA. The studio’s separate strands, lighting, floor and shadows are absent. Use the [studio files](../studio/) to remake a wool close-up.
- The display pose differs from both clips. Evaluate the desired action before the first visible frame. There is no special binding pose for a skin here.

## What was held still?

The first six files use zero occlusion rays. The shaded version shares the pose and animation of **launch**. [check.py](check.py) compares mesh positions, normals, indices, every animation sampler’s input and output, display transforms and file digests. **both**, **cover-run** and **launch** have identical binary payloads. Our run of the [Khronos validator](https://github.com/KhronosGroup/glTF-Validator) 2.0.0-dev.3.10 on all seven files returned zero errors and warnings. The [animation specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#animations) leaves choices to the application about playback and property state. A valid file can still enter the wrong pose for our game.

| File | Rest tracks | Run tracks | Still |
| --- | ---: | ---: | --- |
| sparse | 14 | 25 | Rest 0 |
| feet | 18 | 25 | Rest 0 |
| upper | 21 | 25 | Rest 0 |
| both | 25 | 25 | Rest 0 |
| cover-run | 25 | 25 | Run 10 |
| launch | 25 | 25 | Run 10 with local chest X at 2.45 mm |
| Thimble | 25 | 25 | Same as launch |

## How to read the record

The [headless probe](probe.gd) duplicates an untouched scene for each visit. For each destination there are 24 first visits, then 24 × 24 switches from the other clip. Run index `i` is `i / 60` seconds and Rest index `i` is `4i / 60`. Play, seek with immediate update, then advance zero. In an extra series play and advance directly to the time instead. The two methods gave the same failure counts where both were tried. The import rate is independent of the frame rate of a running game.

We measured the global origins of hips and head, a point on the nose and three points per boot. We also measured chest translation relative to the hips. Compare the first nine with [poses.json](../studio/poses.json). The local chest should be at (0, 0, 4) for Rest and (3.75, 0, 4) for Run in studio millimetres. Measure two more lengths from each shin end to its boot attachment. Their intended length is zero. A small length cannot guarantee that the sole is on the floor.

- [markers.tsv](markers.tsv) has one row per destination. The twelve final columns give the largest Euclidean errors or gaps in mm. `max_mm` is the largest of those. `at_from` and `at_to` identify the first such peak. An outgoing index of −1 means a fresh visit.
- `bad_fresh` and `bad_after` count any of those twelve values above 0.05 mm. This level was [chosen in advance](before.md#how-to-try-to-disprove-the-fix) for the comparison. `diff_after` and `vs_fresh_mm` compare the ten points after a switch with the same incoming instant on a fresh copy. A zero here can coexist with every pose being wrong.
- [observations.json.gz](observations.json.gz) stores seven model inventories, 147 ordered batches and 3,019 distinct pose rows. Each batch contains the engine build, clip paths, types and key counts. The 1,200 indices select rows of 32 little-endian binary32 readings originally captured per visit. The first 600 are Rest and the next 600 Run. The destination index varies fastest. [records.py](records.py) packs duplicate rows by their exact bytes and rebuilds the table from the decoded values.

## Which reader?

**Runtime.** Official Godot 4.4.1, 4.5.2, 4.6.3, 4.7.2 and 4.8, Windows x64. [GLTFDocument.generate_scene](https://docs.godotengine.org/en/stable/classes/class_gltfdocument.html#class-gltfdocument-method-generate-scene) with trimming disabled and removal of immutable tracks varied independently. The first six files use 60 Hz. In every tested build at both removal settings the shaded file kept all its tracks. At **30 Hz** 12 of its 24 fresh Run poses missed with a peak of 0.786 mm. At **59 Hz** 19 missed with a smaller peak of 0.195 mm. At **60, 120 and 240 Hz** none missed at the 24 comparison instants. Rest passed throughout. At 60 Hz the run has more exported intervals than import intervals. These observations say little about times between our drawings.

**Editor.** Nine fresh Godot 4.8 projects. Reuse the default sidecar with controlled edits before the first import of each copy. In this version [the glTF editor reader](https://github.com/godotengine/godot/blob/4.8-stable/modules/gltf/editor/editor_scene_importer_gltf.cpp#L65-L81) hands the scene to [further processing](https://github.com/godotengine/godot/blob/4.8-stable/editor/import/3d/resource_importer_scene.cpp#L2811-L2949). Compare [the removal logic](https://github.com/godotengine/godot/blob/4.8-stable/editor/import/3d/resource_importer_scene.cpp#L1066-L1236) and [optimizer settings](https://docs.godotengine.org/en/4.8/tutorials/assets_pipeline/importing_3d_scenes/advanced_import_settings.html#optimizer). `partial` uses sparse with the default treatment of missing tracks. `given` sets position, rotation and scale **import_tracks** to 0. `given_all` also disables immutable removal. We measured the instantiated scenes. We have not assigned each missing pose to a particular line of optimizer code.

**Ownership.** On Godot 4.8 a position, rotation and scale can share a [transform cache](https://github.com/godotengine/godot/blob/4.8-stable/scene/animation/animation_mixer.h#L154-L164). See [initial values and RESET](https://github.com/godotengine/godot/blob/4.8-stable/scene/animation/animation_mixer.cpp#L1117-L1134). We tried the [old helper at the follow-up revision](https://github.com/dlcksghl159/realism-lab/blob/a69d223da5e599a9caf35b822d125d573f43711c/skills/realism-lab/scripts/rigid_player.gd), a chest key directly in Rest, a chest key in RESET and deterministic mixing. `fill` makes [private copies](../../../skills/realism-lab/scripts/rigid_tracks.gd) for 20 animated paths, then installs only those copies on the test model. `late` captures the wrong still on purpose. [34 small tests](guard.gd) also exercise support for a named library, independence of edits and rejection of unsuitable input.

**Earlier asset.** The [Moonwinder test](beetle.gd) kept the old actions and added the copies as a second library. Start from each of four actions at 37% or 100%, then visit every action, including itself. For three meshes, 31 marks and 25 equally spaced instants including the endpoint, the largest difference from the old **fresh playback** was 0.000172 mm rounded up. The translated, rotated owner was unchanged in all [96 combinations](beetle.tsv). This is a compatibility check against the previous reader. It would preserve a mistake common to both.

## Repeat

From the repository root, Python 3.10 or newer with no packages, game engine or network required.

~~~sh
python -B -S studies/thimble/transfer/check.py
python -B -S studies/thimble/transfer/poses/check.py
python -B -S studies/thimble/transfer/mixer/check.py
~~~

To make the seven local exports, choose a **new** folder and replace the executable paths. We used Blender 4.5.11. The [mixer instructions](mixer/records.md) can use the resulting directory.

~~~sh
python -B -S studies/thimble/transfer/collect.py .local/seven --blender /path/to/blender
python -B -S studies/thimble/transfer/collect.py .local/one --models .local/seven --single --godot /path/to/godot
~~~

The short run writes the raw runtime records to `single.bin`. To rebuild all the tables, supply the Character folder from the [Moonwinder kit](../../moon/kit.md) and all five programs in version order. The 4.8 executable runs the editor comparisons and follow-ups. To rebuild the exports in this same operation, replace `--models .local/seven` with `--blender /path/to/blender`.

~~~sh
python -B -S studies/thimble/transfer/collect.py .local/repeat --models .local/seven --beetles /path/to/Character --godot /path/to/4.4.1 /path/to/4.5.2 /path/to/4.6.3 /path/to/4.7.2 /path/to/4.8
python -B -S studies/thimble/transfer/check.py --data .local/repeat/tables
~~~

On our second local build, the seven GLBs and all seventeen raw probe files matched byte for byte. Different versions or platforms can change the bytes. Compare the underlying transforms before attributing a changed digest to the animation. [The illustration](poses/) has its own image repeat check.
