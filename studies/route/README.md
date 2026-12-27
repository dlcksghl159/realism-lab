# Last Dispatch

[Play](https://dlcksghl159.github.io/realism-lab/route/) · [Inspect the frames](https://dlcksghl159.github.io/realism-lab/dispatch.html) · [Watch 23 seconds](https://dlcksghl159.github.io/realism-lab/media/route/last-dispatch.mp4) · [Game source](../../web/route) · [Get the skill](../../README.md#install)

[![A courier takes two routes to dispatch.](../../docs/media/route/relay.webp)](https://dlcksghl159.github.io/realism-lab/dispatch.html)

Pick up the parcel at 01. Pass through A. Jump the moving belt or use the bridge to the right. Take C to bay 02. The clock starts on the first move. Race the ghost on the next run. The game keeps the previous path in memory and saves settings and best times in local storage when available.

| Task | Default keyboard and mouse | Touch or controller |
| --- | --- | --- |
| Drive | WASD or arrows, Shift for slow movement | Virtual stick or left stick |
| Pick up or deliver | E | Parcel action or X |
| Jump | Space | Jump or A |
| Look | Drag, or J/L and I/K | Drag or right stick |
| Face the target | C | Centre control or RB |
| Pause and change controls | P | Pause button |
| Compare lighting | B | Lighting control |

Other keys include G for the previous run, H for guidance, R to retry and F for fullscreen. The settings screen lets you change 18 primary physical keys, three standard gamepad actions, look directions and which stick drives. The example uses US key positions and standard gamepad labels. The phone interface and mock controller were tested in desktop browsers. That leaves physical reach, different hardware mappings, thermal limits and player comprehension to test on target devices.

## Pick the failure you see

| Symptom | Experiment | What to bring back |
| --- | --- | --- |
| A tap disappears or the wheel catches | [Clock, jumps and swept movement](handling.md) | Separate delivery from simulation, then test a glancing contact. |
| A sign fills the screen | [Chase camera](camera.md) | Check the near plane, decoded geometry, contraction speed and heading. |
| A label hides the parcel | [Waypoint, fixed HUD and text](wayfinding.md) | Separate overlap, disappearance, large returns and background contrast. |
| The clean floor leaks light | [Baked transport and cost](lighting.md) | Keep a contact sample, an independent reference and a frame budget. |

These tests exercise one original environment. The plans and input digests precede their respective challenge runs. Earlier experiments informed later designs. The final layout regression reuses the same camera paths. The results cover defined algorithmic failures. No human preference study was conducted.

## Run the game and saved checks

The built pages include the WebGL 2 game and all its runtime assets. From the repository root, use Python 3.10+ and Node 22. No graphics package or asset download is required to serve the site.

```sh
python -S tools/check.py
npm run test:controls
python -m http.server 4178 --bind 127.0.0.1 --directory docs
```

Open [the local game](http://127.0.0.1:4178/route/) or [the film and comparisons](http://127.0.0.1:4178/dispatch.html). The [asset manifest](../../docs/route/manifest.json) includes the poster and bundles, totalling 9,840,684 bytes before HTTP compression, excluding shared fonts, the inspector and film.

### Browser setup

In another terminal, leave that server running. On Windows with PowerShell use `npm.cmd` and `npx.cmd` if the script aliases are blocked.

```sh
npm ci --ignore-scripts --no-fund --no-audit
npx playwright install chromium
npm run test:route
node tests/route.mjs --software
node tests/front.mjs
```

The default checks play both routes with keyboard events, fall and recover, reload records, simulate a standard gamepad, test binding conflicts, check the small menus and exercise the frame inspector. Chromium also tests two touch contacts and cancellation. The software command checks the fallback rendering path. Set `LAB_URL` to a different base URL with a trailing slash if needed. With the matching browsers installed set `LAB_ENGINE` to `firefox` or `webkit` for the route, remap and dispatch tests. The [bundle check](../../web/build-route.mjs) rebuilds in memory. Use `npm run build:route` to write a new build with existing art.

### Research setup

Use a clean virtual environment for numerical runs. The reference used 64-bit Windows, Python 3.10.10, Node 22.17.0, NumPy 1.26.4, SciPy 1.15.3, Numba 0.65.0, embreex 4.4.0.post1, Pillow 9.5.0, OpenCV 4.10.0, fontTools 4.63.0 and Brotli 1.2.0. Use supported package versions for new work. Native wheels and pixel output differ by system. The renderer checks require working WebGL 2 and the GPU timing run requires disjoint timer queries. Offline scores and the independent reader remain available on systems without these dependencies.

```sh
python -m pip install numpy scipy numba embreex Pillow opencv-python-headless fonttools brotli
python studies/route/replicate.py
python -S studies/route/layout.py --acquire
python studies/route/contrast.py --capture
node studies/route/cost.mjs
python -S studies/route/cost_scores.py --local --raw
```

The first command after installation runs the independent camera test and decoded-geometry trials. The layout job starts an ephemeral loopback server. The contrast and cost jobs use the running site. See [handling](handling.md#reproduce) for the event tests and [lighting](lighting.md#reproduce-the-comparison) for the faster NumPy-only route to the raw samples.

## Rebuild the scene

Run these commands in order in a disposable checkout. The [asset fetcher](../fetch.py) requires explicit download and checks the locked source files. The seven CC0 material sets total about 61 MB. See [attribution](../../ATTRIBUTION.md). All intermediate scene and experiment files go under `.local/route`. The full lighting test allocates several GB of memory. For example its 512-sample hit and barycentric arrays alone use about 1.90 GB. Set `OPENBLAS_NUM_THREADS` to 1 to match the recorded numerical runs.

```sh
python studies/fetch.py route --download
python studies/fetch.py route --check
python studies/route/plates.py
python studies/route/tracks.py
node studies/route/make.mjs
python studies/route/transit.py --samples 128 --name standard
python studies/route/filter.py --export
python studies/route/panorama.py
node studies/route/pack.mjs
node web/build-route.mjs --assets
node web/build-route.mjs --check
```

[The mesh kit](forge.mjs) builds the [floor](ground.mjs), [hall](hall.mjs), [cargo and fittings](freight.mjs) and [courier](robot.mjs) with animation pivots. The shipped geometry has 418,162 vertices and 496,220 triangles in 39 batches. The last build step with `--assets` replaces the runtime hall files, using the committed title poster. On the reference machine a fresh download and build reproduced all 18 hall assets and their manifest byte for byte.

The export above uses the saved filter choice. To run all six additional bakes and compare the exact sample digests, continue with the following.

```sh
python studies/route/filter.py --run
python -S studies/route/archive.py
python studies/route/scatter.py
```

To resume an interrupted bake on unchanged inputs add `--resume`. The scorer checks [the frozen inputs](filter-lock.json), including the colour WebPs. A changed encoder can change these bytes. For a different art build start a separate experiment and keep the original manifest with its results. The [release archive](https://github.com/dlcksghl159/realism-lab/releases/download/v0.7.0/depot-samples.zip) contains the exact original buffers for a portable rescore.

## Capture the game

The [film driver](take.mjs) dispatches keyboard events, advances game time to each 30 Hz frame and records the same procedural motor, scanner, jump and delivery effects through an offline audio context. The first trip finishes after 955 simulation steps (7.958 s), the second after 1,145 (9.542 s rounded). The second trip shows the earlier trace. These are scripted inputs. The result demonstrates the game and says nothing about display performance.

[The inspector](exhibits.mjs) checks the captured poses against the camera and marker data. Each image file pairs two captures vertically so the player cannot combine different times while loading. The gallery contains 28 camera pairs, 32 waypoint pairs and six light pairs. Rebuild after the decoded camera, contrast and browser runs above. Use FFmpeg and ffprobe with H.264, AAC and animated WebP support. The final commands overwrite the film, exhibits and masthead.

```sh
node studies/route/take.mjs
python -S studies/route/video.py --encode
node studies/route/exhibits.mjs
python studies/route/gallery.py --write --preview
node web/identity.mjs
```

To check the shipped film and pairs independently use `python -S studies/route/video.py` and `python -S studies/route/gallery.py`. Browser, GPU, codec and font changes can affect the captures. See [the public source](../../web/route), [licences](../../ATTRIBUTION.md) and [the complete study index](../README.md).
