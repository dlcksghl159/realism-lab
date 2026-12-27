# Morning Shift · browser game

[Play the game](https://dlcksghl159.github.io/realism-lab/play/) · [Watch the run](https://dlcksghl159.github.io/realism-lab/media/play/first-pour.mp4) · [Source](../../web/bar) · [Read the timing study](input.md)

Meter the extra coffee in a partially filled cup. At the counter, click the machine switch or the action button. Space starts and stops extraction. The stream in the air keeps falling. The three targets are 12 ± 0.4, 16 ± 0.3 and 20 ± 0.2 mL. Retry a miss or collect the next cup after a success. Nothing is sent to a score server.

| Action | Keyboard | Pointer or touch |
| --- | --- | --- |
| Pick a camera | 1 through 5 | Choose a name on the top bar |
| Inspect a surface | Arrow keys | Drag. Pinch or scroll to zoom |
| Restore the shot | R | Reset arrow |
| Switch the lights | B | Split circle |
| Declutter | H | Eye control |
| Pause to read controls | ? then Escape | Help and Close |
| Fullscreen on supported browsers | F | Four corners |

Try [the spout](https://dlcksghl159.github.io/realism-lab/play/?view=pour), [the liquid surface](https://dlcksghl159.github.io/realism-lab/play/?view=cup) and [the gauge](https://dlcksghl159.github.io/realism-lab/play/?view=dial). The basic lighting control removes local diffuse fill, specular occlusion and reflection localization together. The sun, geometry, eye position and exposure stay fixed. That comparison alone cannot say which component helps. The web game has no soundtrack.

## Take it apart

| Part | Entry point | Why it is separate |
| --- | --- | --- |
| Input | [Action clock](../../skills/realism-lab/scripts/input.mjs) | Separate local event time from delivery and pause duration |
| Simulation | [Shot and meter](../../web/bar/shot.js) | Evaluate elapsed time, volume in transit and score without a renderer |
| Rules and UI | [Player](../../web/bar/player.js) | Camera presets, pointer capture, touch and keyboard replay |
| Geometry and surface | [Pour](../../web/bar/pour.js) · [dye](../../web/bar/dye.js) | Deform the liquid and transport a scalar pattern without reading it back for the score |
| Rendering | [Studio](../../web/bar/studio.js) · [lens](../../web/bar/optics.js) | Illuminate one asset at interactive resolution and refine a still after motion |

The scene requires WebGL 2 and floating-point color attachments. It uses an original machine, a fixed lighting bake, local reflection captures, a dynamically lit stream and a small fluid texture. Desktop stills can accumulate 16 extra samples. Moving views use one render. Reduced settings keep the same rules. Changing the room layout or light direction requires revisiting the baked data. The model is not a calibrated simulation of a real coffee machine.

## Rebuild and test

All assets needed for the demo are already in [docs/play](../../docs/play). The [manifest](../../docs/play/manifest.json) covers the runtime files before HTTP compression, excluding the shared font and the optional film. The two browser GLBs contain embedded textures and require meshopt decoding. The checked-in interface loads the decoder from its own JavaScript bundle.

With Node.js 22 and Python 3.10 or later, run these commands at the repository root. The browser install is needed only for Playwright checks.

```sh
npm ci
node web/build-play.mjs --check
node tests/shot.mjs
node studies/play/input.mjs
npx playwright install chromium
npm run serve
```

From a second terminal, on a machine with hardware WebGL 2, run the following.

```sh
node tests/front.mjs
node tests/player.mjs
npm run test:studio
```

Use `node web/build-play.mjs` after editing [the game source](../../web/bar). This rebuilds the HTML, CSS and JS using the existing meshes and lighting. The optional `--assets` switch is for a new local bake only. The WebGL code uses the shader chunks of the pinned Three.js build. Check every insertion on upgrades.

## Replay media

The footage is recorded from the WebGL build at fixed playback times. It is independent of machine performance. The test harness drives the same actions as the interface. It does not simulate hand movement or network delay. Camera changes are directed cuts. The separate stills use a settled camera.

```sh
node studies/play/cover.mjs
node web/build-play.mjs
node web/identity.mjs
node studies/play/take.mjs
python studies/play/video.py --encode
node studies/play/take.mjs --clean
```

FFmpeg and ffprobe are required for encoding and video verification. The script checks the frame hashes, browser state, stream metadata and decoded frames. The short README animation is an excerpt of the clean pass. To generate it, use the following from the repository root.

```sh
ffmpeg -framerate 30 -start_number 37 -i .local/bar-play/takes/room/%04d.jpg -vf "trim=end_frame=266,setpts=PTS-STARTPTS,scale=768:-2:flags=lanczos,fps=12,format=yuv420p" -frames:v 107 -c:v libwebp_anim -compression_level 4 -quality 76 -loop 1 docs/media/play/preview.webp
```

## Research record

- [Why can two identical inputs get different scores?](input.md) Move the same press across a delayed handler, a pause and a scoring boundary.
- [Where should the triangles go?](geometry.md) Try the [interactive inspector](https://dlcksghl159.github.io/realism-lab/mesh.html), find the failure on the plate and test an allocation.
- [Which light matters?](rendering.md) Inspect [ten views](https://dlcksghl159.github.io/realism-lab/lens.html), switch off a single input and compare the cost of a still with a moving frame.
- [When does a better still make a worse highlight?](highlights.md) Scrub [the moving crops](https://dlcksghl159.github.io/realism-lab/lens.html#motion) before adopting a filter.
- [How to rebuild](rebuild.md) covers hardware, image archives and the source-to-game pipeline.

[Asset credits and licenses](../../ATTRIBUTION.md) · [Report a problem](../../CONTRIBUTING.md)
