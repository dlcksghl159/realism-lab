# The Orchard Line

[Take apart the locomotive](https://dlcksghl159.github.io/realism-lab/bench/) · [Use the Godot kit](../../examples/line/) · [Read the import study](transfer/)

[Play in your browser](https://dlcksghl159.github.io/realism-lab/line/) · [Take a ride](https://dlcksghl159.github.io/realism-lab/line/?tour) · [Play without 3D](https://dlcksghl159.github.io/realism-lab/line/?map) · [Compare six frames](https://dlcksghl159.github.io/realism-lab/orchard/) · [Watch the film](https://dlcksghl159.github.io/realism-lab/orchard/#film) · [Start a playtest](handoff.md)

A miniature railway puzzle with one state machine and two ways to play. Pick a decision, change the presentation and check the result from a second point of view.

| Question | Record | Portable guide |
| --- | --- | --- |
| How do the game and the short film differ? | [Exposure, capture and stills](film.md) | [Camera](../../skills/realism-lab/references/camera.md) |
| Why does the steam jump? | [Loops and playback speed](cycle.md) | [Periodic effects](../../skills/realism-lab/references/temporal.md#close-a-loop) |
| How much of a track should I be able to tap? | [1,150,954 requests followed by 288 new moves](controls.md) | [Target selection](../../skills/realism-lab/references/selection.md) |
| Does an opening teach the intended move? | [Level audit](puzzles.md) · [Design plan](plan.md) | [Level design](../../skills/realism-lab/references/levels.md) |
| Why did a sound disappear at high speed? | [Skipped phases](events.md) | [Crossing markers](../../skills/realism-lab/references/markers.md) |
| Can a transfer be undone when the coupler is already moving? | [Turn tests](../../tests/jobs.mjs) · [Storage tests](../../tests/checkpoint.mjs) | [Undo and saves](../../skills/realism-lab/references/history.md) |
| I selected job 6. Why did I return to job 2? | [Hold a save and reload](save.md) · [Browser check](../../tests/line-saving.mjs) | [Pending saves](../../skills/realism-lab/references/history.md#reload-while-the-save-is-pending) |
| Do both axles stay on a curve? | [Sweep and limitations](rail.md) | [Linked motion](../../skills/realism-lab/references/miniatures.md) |
| Does a moving shadow stick to the wrong object? | [Receiver test](occlusion.md) | [Materials and visibility](../../skills/realism-lab/references/surface.md#when-contact-disappears-in-shade) |
| Is the tractor sitting on real ground? Does the camera lose the train? | [Grounding, light and camera](earth.md) | [Miniatures](../../skills/realism-lab/references/miniatures.md#four-wheels-on-uneven-ground) |
| Does a tree hold together in motion? | [Foliage](foliage.md) | [Temporal artifacts](../../skills/realism-lab/references/temporal.md) |
| Can a stream cost as much as the full view? | [Mill and mirror](reflection.md) | [Reflections](../../skills/realism-lab/references/mirror.md) |
| Does the metal reflect the workshop? | [Probe and integration test](probe.md) | [Room lighting](../../skills/realism-lab/references/surface.md#does-the-reflection-belong-to-the-room) |

## Play and test locally

The repository includes both detail levels, the map, the film and the comparison frames. Run `python tools/serve.py` from the root, then [open the yard](http://127.0.0.1:4178/line/). In job one pick **B**, then **A**. Watch the coupling, undo the move and try it on [the map](http://127.0.0.1:4178/line/?map). Use [practice mode](http://127.0.0.1:4178/line/?practice&play) to leave saved progress alone.

Leave the server running. In a second terminal run these from the root.

```sh
npm ci
npx playwright install chromium
npm run test:line
npm run test:turns
npm run test:rail
npm run test:scenery
```

Change [the game source](../../web/line/) and run `npm run build:line` to rebuild its scripts, styles and manifest. `node web/build-line.mjs --check` compares the generated files and checks the packed resources without writing. Only use `node web/build-line.mjs --assets` after a complete model build. It replaces both published sets of geometry from `.local/line/site/gear`. The [film and frame viewer](film.md) has its own build.

Both the yard and the [locomotive bench](../../docs/bench/) read the same engine meshes. [Check the 62 packed meshes](pack.md) against the originals with `node tests/line-pack.mjs`. Rebuild both viewers after changing the reader.

For the project introduction, `node studies/line/gallery.mjs` makes small WebP previews. `node studies/line/banner.mjs` makes the still. Add `--motion` with FFmpeg and the title sequence from the film render for the four-second animation. Use the [full frames](https://dlcksghl159.github.io/realism-lab/orchard/) for visual comparisons.

## Rebuild the locomotive

The skill and the browser game do not need the model toolchain. To change the geometry, use an isolated Python environment and run the following from the repository root. The reference machine used Python 3.10 and Node.js 22. The [shop](parts.py) extends the [court generator](../court/loom.py) and uses its 24-byte vertex record, explicit colour and surface channels, and meshoptimizer packing. The shapes, dimensions, markings and running gear are original.

```sh
npm ci
python -m pip install -r studies/line/requirements.txt
python studies/line/patterns.py engine engine-s stand
python studies/line/under.py --atlas
node studies/line/mechanism.mjs --local
node studies/line/mechanism.mjs --local --small
```

The build writes raw meshes under `.local/line` and packed meshes under `.local/line/site/gear`. The isolated stand needs only the engine half of the visibility atlas. Keep the full game atlas for the game. The application loads the packed streams. Both the source quantization and the packing check preserve triangle winding, although the codec can rotate a triangle's starting index.

To inspect a single engine with the game shader, bundle the bench and serve the local directory. Open `/bench.html` on the loopback address printed by the server. Drag to orbit, scroll to zoom, press Home to reset and Space to toggle the moving contact layer. Use `?small` for the simpler model.

```sh
npx --no-install esbuild studies/line/bench.js --bundle --target=es2022 --loader:.glsl=text --outfile=.local/line/site/bench.js
node -e "require('node:fs').copyFileSync('studies/line/bench.html','.local/line/site/bench.html')"
python -m http.server 4193 --bind 127.0.0.1 --directory .local/line/site
```

Use `python studies/line/patterns.py freight` for the common chassis, eight loads, their low-detail alternatives and the coupling. Then use `python studies/line/under.py --atlas --wagon` to include both engine and wagon in the contact atlas. Open `/bench.html?car=a` for an individual load. The keys are `a` apples, `m` milk, `p` mail, `l` logs, `b` cider, `c` coal, `h` hay and `f` flowers.

[The payload check](cargo.mjs) uses the same packed data. Run `node studies/line/cargo.mjs --local`. All sixteen payloads meet the deck. Across 720 sampled axle angles per quality, the only crossings of axle groups with the underframe were inside the four bearing sockets. The largest sampled tread gaps above a flat plane were 0.01264 and 0.04392 mm. The complete loaded wagons, including buffers and wheel flanges, fit inside the same plan envelope. A separate check rotates the 14 mm link through 360 headings and measures both pin centres.

## Check what actually turns

[No. 27](engine.py) has two drivers per side, counterweights, a quarter turn between sides, a side rod, crosshead, moving piston shaft and a connecting rod to the rear driving pin. The wheels are circular in the kinematic model. Their visible tyres are polygons. Evaluate [the browser transforms](../../web/line/pose.mjs) on [decoded triangles](solids.mjs).

An early sweep caught intersections between the rear driver and sand pipe, between rods and steps, and near the end of the piston stroke. The centre trajectories were valid. The surfaces around them had insufficient clearance. Adjust the pipe, set the steps farther back and give the guide, joint and connecting rod distinct depths. Carry only the extending part of the shaft through the cylinder mouth.

[The check](mechanism.mjs) samples 720 angles per model. It tests triangle intersections across the 13 rigid parts. Constrain intentional intersections to a list of 16 attachment pairs and their actual socket locations at each pose. Also verify the overhang of **transformed vertices** against the vehicle envelope. Rotating a loose bounding box around a wheel exaggerates its size. The lowest flange extends about 0.55 mm below the tread, inside the track.

| Model | Packed triangles | Largest sampled gap under outer tread |
| --- | ---: | ---: |
| Close view | 140,883 | 0.01034 mm |
| Reduced | 46,703 | 0.03394 mm |

The tread test uses the horizontal plane at rail height. It measures faceting and quantization separately from [lateral error](rail.md). The intersection pass checks different rigid groups at discrete angles. It can miss full containment or contact between samples. It does not check internal joins of a single cast assembly, the strength of a model, a person's ability to see a gap, or suitability for manufacturing.

## Landscape and small silhouettes

After `track` and `freight`, run `python studies/line/patterns.py` once per group in this order, `field`, `scatter` and `grove`. Terrain, two bridges, grit, undergrowth and fruit trees share a coordinate system. The small scatter projects onto the actual coarser triangle grid. Views of the canopy use the same procedural mask on all branches. See [the shrinking-mask and moving-tree comparison](foliage.md).

Bundle `studies/line/layout.js` like the bench entry and copy [its HTML](layout.html) into the same local site. Open `layout.html?ride` for a reversible loop or add `&near`. Open `layout.html?foliage` for a moving close-up. Pause it and use the last button to switch between normal fields. The label shows the current field. Keep `&small` for the reduced geometry and single-sample colour path.

## Build the layout

For a complete build, start from the dependencies above. Run the following in order. Keep each named pattern group in its own invocation. `market` reads the quantized terrain grid and the assembly bake reads both the raw geometry and the packed placements.

```sh
python studies/line/patterns.py engine engine-s
python studies/line/patterns.py freight
python studies/line/patterns.py track
python studies/line/patterns.py field
python studies/line/patterns.py scatter
python studies/line/patterns.py grove
python studies/line/patterns.py village
python studies/line/under.py --atlas --wagon
python studies/line/together.py
python studies/line/together.py --small
python studies/line/grounding.py
node studies/line/grounding.mjs --local
node studies/line/race.mjs --local
npx --no-install esbuild studies/line/layout.js --bundle --target=es2022 --loader:.glsl=text --outfile=.local/line/site/layout.js
node -e "require('node:fs').copyFileSync('studies/line/layout.html','.local/line/site/layout.html')"
```

Use the local server from the bench instructions. At `layout.html?mill` switch to the wheel or scrub through its cycle. Use `?water` and `?water&span` to compare the planar mirror at fixed times. At `?depot` and `?market` the rightmost button cycles through detail views. At rest the viewer takes several aperture samples. The viewport can look sharper while moving. These studies are separate from the playable page.
