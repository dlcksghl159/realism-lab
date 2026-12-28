# Farwater · How a crossing feels

[Play](https://dlcksghl159.github.io/realism-lab/harbor/) · [Watch both cameras](https://dlcksghl159.github.io/realism-lab/farwater.html#film) · [Compare six changes](https://dlcksghl159.github.io/realism-lab/farwater.html#compare) · [Open the Godot project](../../examples/harbor)

[![A worker carries a battery onto the yellow-rimmed turntable between the boat and the beacon pier.](../../docs/media/harbor/transfer.webp)](https://dlcksghl159.github.io/realism-lab/farwater.html#run)

A boat slides under you. Your boots hit the deck. The next objective appears across the water. Did the jump feel late? Look at one landing from several angles before adjusting gravity.

| What you notice | Check first | What we found here |
| --- | --- | --- |
| The jump changes with the boat | [Carry and departure](../landing/README.md) · [Level transfer](../landing/transfer.md) | The last ground ray lost contact while the capsule was still supported. |
| Use works after a rejection | [Press and landing order](input.md) · [Try all 288 timings](https://dlcksghl159.github.io/realism-lab/farwater.html?station=0&press=-3#timing) | Waiting for expiry removed 115 contradictions. Failed presses now wait 200 ms. |
| A planted boot drifts | [Stride and support space](gait.md) | Speed matching was accurate on straight walks. Turning changed the answer. |
| The next goal disappears | [Indicator bounds and direction](guide.md) | A bad projection reversed the cue near the camera. Large steps can still happen around obstacles. |
| Key labels look soft | [Font sampling](type.md) | Double sampling helped in 44 of 48 held-out comparisons. It lost four at high pixel density. |
| The water shows a dark strip | [Mirror visibility](water.md) · [GPU cost](budget.md) | Clip submerged fittings. Timing a whole browser callback hid most of the small change in draw time on one GPU. |
| Trees look better when paused | [Card depth and motion](canopy.md) | Three planes won on still coverage and lost on changes between views at 176 pixels. |
| More geometry leaves a wobbly ridge | [Distant terrain](ridge.md) | Spending triangles on the skyline hurt surface accuracy. The walking surfaces need their own geometry. |

Each report includes data and limits. The clips demonstrate the game. The measurements come from the separate experiments. A scripted crossing cannot tell us whether new players understand the objective or prefer these settings.

## Start with one change

Open [the project](../../examples/harbor/README.md) in Godot 4.8. In [the crossing script](../../examples/harbor/src/crossing.gd), find the lifetime of a pending Use press. Predict the last accepted tick before changing it. Run `python -S studies/docks/edges.py --policy game` to try the edited game. Compare `.local/docks/edges/game.jsonl` with the [original input grid](input.md#reproduce). Keep successes, contradictions and time spent waiting for failure separate. The archive check expects the original outcomes. For a different engine, start from [the small JavaScript model](../../skills/realism-lab/scripts/intent.mjs).

To check just the published observations, run these from the repository root. The scoring scripts use the Python 3.10+ standard library. The JavaScript checks use Node 22. Individual reports cover full recaptures and identify revisions that need a clone with history.

```sh
python -S studies/docks/payload.py
python -S studies/docks/edge_score.py
python -S studies/docks/gait.py
python -S studies/docks/markers.py
python -S studies/docks/guide_score.py
python -S studies/docks/bearing_score.py
python -S studies/docks/type_score.py
python -S studies/docks/water.py
python -S studies/docks/budget_score.py
python -S studies/docks/span_score.py
python -S studies/docks/cards.py
python -S studies/docks/horizon.py
node tests/intent.mjs
node tests/waypoint.mjs
```

## Build the art from source

The game already contains the outputs. Work in a **separate checkout** if you want to regenerate them. These commands overwrite art and audio under `examples/harbor`. [Source credits](../../examples/harbor/CREDITS.md) and [file manifest](../assets.lock.json) cover the inputs. The first two download steps populate `.local` and verify hashes. The survey step reads seven byte ranges from a USGS elevation tile.

Our Windows run used Python 3.10.10, NumPy 1.26.4, SciPy 1.15.3, Numba 0.65.0, OpenCV 4.10, Pillow 9.5, fontTools 4.63 with Brotli, tifffile 2025.5.10, imagecodecs 2024.12.30, embreex 4.4.0.post1, FFmpeg 7.1.1 and Node 22.17. Use an isolated environment for the Python packages. We set `OPENBLAS_NUM_THREADS=1`. Removing all 38 generated files and rebuilding on the same machine reproduced all 13 GLBs, 11 textures, one placement file and 13 WAVs byte for byte. Library versions, codec builds and machines can affect the bytes.

```sh
npm ci
python studies/fetch.py harbor grove --download
python studies/docks/survey.py --download
python studies/fetch.py harbor grove --check
node studies/docks/stones.mjs
python studies/docks/maps.py
python studies/docks/basin.py
python studies/docks/wind.py
python studies/docks/needles.py
python studies/docks/banks.py
python studies/docks/worker.py
python studies/docks/yard.py
python studies/docks/foley.py
python studies/docks/tide.py
```

- The [modelling tools](kit.py) use metres, +Y up and −Z forward. [GLB export](glb.py) preserves the rig and [occlusion](occlusion.py).
- The [worker](worker.py) shares [a skeleton and gait solver](../../examples/harbor/src/skipper.gd) with the contact test. The [yard](yard.py) assembles the [turntable](rotor.py), [piers](piers.py), [shore station](rescue.py) and [fittings](hardware.py).
- The [basin](basin.py) and [banks](banks.py) carry the skyline, rocks and 9,527 tree cards. [Tide](tide.py) encodes static shoreline distances. The [water shader](../../examples/harbor/shaders/lake.gdshader) accounts for moving objects separately.
- [Foley](foley.py) synthesizes the samples. [Sound](../../examples/harbor/src/sound.gd) chooses cues by event and surface.

## Recreate the footage

Install the **4.8 stable Web export templates**, run `npm ci` and install the Playwright Chromium browser with `npx playwright install chromium`. The commands assume `godot` and `ffmpeg` on the path. All capture projects and uncompressed images stay under `.local/docks`. Allow several GB. We used `LAB_GPU=1` on Windows for hardware WebGL. The camera and comparison scripts are outside the shipped game.

```sh
python -S studies/docks/stage.py --godot godot --web
node studies/docks/record.mjs --film
python studies/docks/mix.py --encode

python -S studies/docks/cinema.py --godot godot
node studies/docks/cinema.mjs --covers
node studies/docks/cinema.mjs --tall --full
node studies/docks/cinema.mjs --film
python studies/docks/mix.py --film --encode
python studies/docks/mix.py --film --encode --site

python -S studies/docks/plates.py --godot godot
node studies/docks/plates.mjs
node studies/docks/plates.mjs --high
```

1. **Player camera** · [Record](record.mjs) compares 666 simulation ticks against the headless run, including the cue list. The clip has 326 frames, HUD included, at 1920 × 1080 and 30 fps.
2. **Film camera** · [Ten shots](cinema.gd) cover 768 frames at the same size and rate. Both cameras use [the same input sequence](passage.gd) at 60 Hz. Input tick zero lands at simulation tick 792 in the film and 56 in gameplay. Switching views adds or subtracts 736 ticks, clamped at the ends. A different lead-in and camera can affect the scene. [Mix](mix.py) aligns the project's own sound effects to recorded events. The stereo mix is assembled offline.
3. **Still pairs** · [The capture script](plates.gd) changes one setting per pair and holds the shot. [The browser test](plates.mjs) checks the view and compares PNG hashes in A, B, B, A order. Sixteen angles at each of two sizes give 128 frames. The site uses selected pairs at 1600 pixels wide. Run `python -S studies/docks/posters.py` after both films and stills to overwrite the site's covers and comparison images.

A second run from a separate checkout on the same machine reproduced both event logs, both stereo mixes, the 326 player frames, all 49 cover candidates and all saved still pairs byte for byte. Two of the 768 film frames differed. Comparing decoded RGB at frames 525 and 633 (zero-based) found 3 and 16 changed pixels, respectively, with a maximum channel difference of 9 on a 0–255 scale. The higher-bitrate film file changed. The two site MP4 files matched. Treat the exact match as an observation on this build.

Rebuild the short README edit from the published videos with `python -S studies/docks/teaser.py` and FFmpeg with libwebp. It alternates cameras on the same timeline. Run `node web/identity.mjs` for the repository masthead.

## Share an editable copy

Run `python -S tools/package_farwater.py` from the repository root. Extract `dist/farwater-godot.zip` and open its `project.godot`. The [packager](../../tools/package_farwater.py) lists the project files explicitly. It includes the licenses, font notices, shaders, resource IDs and import settings. It leaves out local caches and credentials.

## Rebuild the browser game

The [builder](../../web/build-harbor.mjs) verifies the stock single-thread Web template, packages the game with the [launcher](../../web/harbor) and checks the engine notices. It adjusts the WebAssembly loader and the WebKit presentation path. Keep the original engine notices in `docs/harbor`. From the root of a scratch checkout, with the same templates as above, run the following in a POSIX shell.

```sh
mkdir -p .local/docks/public
godot --headless --path examples/harbor --import --quit
godot --headless --path examples/harbor --export-release Web "$PWD/.local/docks/public/far.html"
node web/build-harbor.mjs
node web/build-harbor.mjs --check
python -m http.server 4178 --bind 127.0.0.1 --directory docs
```

For a content comparison with the published pack, run `python studies/docks/payload.py --rebuilt .local/docks/public/far.pck` with the optional `zstandard` module installed. Do this before replacing `docs/harbor`. On a fresh import of the ZIP we found 121 identical entries. The remaining 14 scenes matched after decoding and excluding the values of 33 generated node IDs. The [check](payload.py) rejects other changes. Expect differences if you edit the project, use a different engine build or change import settings.

In a second terminal run `node tests/harbor_load.mjs --course` to check the interrupted-download path, `node tests/harbor.mjs` for the scripted course and `node tests/farwater.mjs` for the normal-speed launch, photo download, comparisons and films. They target the local server by default. Set `LAB_ENGINE` to `firefox` or `webkit` for another installed Playwright engine. Controller and touch input here are simulated. The tests do not cover physical mobile devices.

The launcher waits for Play before requesting the two large files. If a transfer stalls for 20 seconds without new data or ends early, it tries that file once more. For an incomplete gzip stream it requests the remaining bytes. A server can also return the entire file. The loader checks the length, signature and, where Web Crypto is available, the digest of the decoded bytes. Progress stays in the current tab. Reloading starts a new session. [The fixture](../../tests/harbor_load.mjs) covers ten simulated transfers and a real crossing after a cut at byte 3,500,117 of the game pack.
