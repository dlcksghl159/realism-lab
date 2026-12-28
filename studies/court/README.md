# The Lacquer Court

[Play](https://dlcksghl159.github.io/realism-lab/court/) · [Watch 37 seconds](https://dlcksghl159.github.io/realism-lab/duel/#film) · [Judge a point](https://dlcksghl159.github.io/realism-lab/duel/) · [Turn the models](https://dlcksghl159.github.io/realism-lab/studio/) · [Godot kit](https://github.com/dlcksghl159/realism-lab/releases/download/v0.12.0/court-kit.zip)

[![Ember in red and Heron in blue face each other beneath a maple.](../../docs/media/court/courtyard.webp)](https://dlcksghl159.github.io/realism-lab/court/)

You play Heron in blue. Read Ember’s windup and win three touches. Start with **Learn** for four guided moves. **Practice** can repeat an attack. **Trial** asks for eight clean touches. To inspect a move, choose **Watch**, press **Esc**, then open **Review**. Step back, take control and try a different answer. The [film](film.md) includes a continuous player view as well as separate cinematic shots.

Move with **WASD** or the arrows, **K** to parry, **Space** to step and **J** to cut. Enter selects and Escape returns. Change bindings, picture quality and assists in Options. Touch and gamepad have their own prompts. The browser game uses WebGL 2. The [frame inspector](https://dlcksghl159.github.io/realism-lab/duel/) works without it.

## Choose a problem

Each link goes to a small experiment with its own controls and limits. Some early studies use a version of the motion or world we later discarded. Follow the sequence for related decisions. The scripted replays tell us how the game behaved. Questions of comfort, taste and learning need people.

| You see | Trace it in the game | Read the test |
| --- | --- | --- |
| A parry followed by a lost press | [Round and replay](../../web/court/round.js) | [Command age through hitstop](tempo.md) → [the first counter](trading.md) |
| A hint for a move that cannot work | [Coach](../../web/court/coach.js) | [Compare a press with waiting](prompts.md) |
| A sword missing its mark | [Arm and blade](../../web/court/rig.js) | [Reach](reach.md) → [turning blades](crossing.md) → [moving targets](armour.md) → [retraction](withdraw.md) |
| A folded glove or a wandering elbow | [Grip](../../web/court/grip.js) | [Turn before the catch](grip.md) → [retest scoring after the elbow changes](elbow.md) |
| A footstep before a landing | [Foot placement](../../web/court/foothold.js) | [Signals on separate clocks](foot-cues.md) → [leg reach](planted.md) |
| A prompt covering a fighter | [Camera](../../web/court/orbit.js) | [Frame two blades](framing.md) → [reserve room for controls](desk.md) |
| A convincing hit from just one side | [Replay a score](view.mjs) | [Compare 216 directions](view.md) → [apply the same tool to an arrow](../route/arrow.md) |
| A disappearing edge | [Stage](../../web/court/stage.js) | [Local visibility](edges.md) → [garden layers](garden.md) → [thin steel in motion](sampling.md) |
| Distant foliage thinning or shimmering | [Environment](../../web/court/world.js) | [Model a bell house and gate](pavilion.md) → [move the leaf mask](sprays.md) |
| Too much geometry or memory | [Mesh loader](../../web/court/mesh.js) | [GPU buffer storage](streams.md) → [alternate scenery and shadow meshes](lod.md) |
| A contact changing after export | [Animation viewer](../../web/studio) | [Key times](skin.md) → [whole-surface test](skin-surface.md) → [stale shadows](skin-light.md) |

## Play and test locally

Use Node 22 and Python 3.10 or later from the repository root. The [browser build](../../docs/court) is checked in. The games do not need a package install to play.

```sh
python tools/serve.py
```

Open [the court](http://127.0.0.1:4178/court/), [the two calls](http://127.0.0.1:4178/duel/) or [the export inspector](http://127.0.0.1:4178/studio/). In another terminal, install the locked dependencies and test your changes. The last three checks use the server. For a different port set `LAB_URL` to the server root with a trailing slash. Use hardware acceleration for real-time play. A software renderer ran too slowly on the test machine.

```sh
npm ci
npx playwright install chromium
npm run test:round
npm run test:angles
npm run test:court
npm run test:gallery
npm run test:booth
```

`npm run build:court` rebuilds the menu and game modules after an edit. `npm run build:booth` rebuilds the export inspector. The tests check both against the public files. For a change to gameplay run the corresponding longer suites. The prompt test in particular simulates thousands of branches.

| Change | Commands after installing dependencies |
| --- | --- |
| Input, scoring or advice | `npm run test:tempo`, `npm run test:duel`, `npm run test:armour`, `npm run test:prompts` |
| Joints, planting or effects | `npm run test:grip`, `npm run test:signals`, `npm run test:plant` |
| Camera and controls | `npm run test:composition`, `npm run test:desk` |
| Export and playback | [Reader tests and capture commands](skin-surface.md#reproduce), [movie build](film.md) |

## Rebuild the art

The [generator](make-art.py) is optional. Start with a clean checkout and `npm ci`. Use a separate Python environment for this step. The reference run used Python 3.10 on Windows x64, NumPy 1.26.4, OpenCV 4.10.0, Pillow 9.5.0, embreex 4.4.0.post1, fontTools 4.63.0 and Brotli 1.2.0. Exact byte comparisons can vary by math library, codec and platform. The scripts work from six [locked CC0 inputs](../../ATTRIBUTION.md), about 40 MiB. The first command previews the input set. Only the second downloads it.

```sh
python studies/fetch.py court
python studies/fetch.py court --download
python studies/court/make-art.py
```

The script verifies input hashes, generates all nine geometry streams and thirteen material and sky images, derives six compact files from the new geometry, then compares all 28 files with [the manifest](../../docs/court/manifest.json). It writes under `.local/court/`. Use `python -S studies/court/make-art.py --check` to compare a previous bake without running the generator.

- [Procedural geometry](loom.py) uses millimetres, Y up, with quantization per stream. The game uses metres. The [fighter](player.py) uses a shared rest mesh and a different finish for each side. [Skin weights and fittings](sleeve.py), [helmet](helmet.py), [sabre](sabre.py) and [boots](boots.py) can be edited separately.
- [Wear, silk and sky lighting](swatches.py) and [wet stone](yard.py) combine original procedural detail with the locked maps. The [courtyard](terrace.py), [bell house](pavilion.py), [trees](grove.py), [rock faces](outcrops.py), [cliff vegetation](meadow.py) and [far ridges](passes.py) use separate geometry streams. [Packing](press.mjs) checks a decode before saving.
- After an intentional art change the old hashes should fail. Inspect both outputs first. In a development branch, `node web/build-court.mjs --assets --tiers` updates the public models, images and manifest. Recheck contact, UI, performance and captures affected by the change. The generated GLBs, films and stills are separate outputs.

## Borrow the exchange

[Between the Keys](../../examples/court) is a Godot 4.8 viewer with a two-character clip and individual animated models. Build the archive with `python tools/package_court.py`. Append `--godot /path/to/godot` to import and test the package. The [portable helper](../../skills/realism-lab/references/skin.md) shows how to preserve the timing of a trusted compatible glTF animation. The kit omits the arena and game systems. For the playable logic see [the web source](../../web/court).

[License and input credits](../../ATTRIBUTION.md) · [Previous swing study](../impact) · [All studies](../README.md)
