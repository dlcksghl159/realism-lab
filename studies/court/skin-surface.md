# The coat the markers missed

[Try the demonstration](https://dlcksghl159.github.io/realism-lab/studio/) · [Animation study](skin.md) · [Portable helper](../../skills/realism-lab/references/skin.md) · [First plan](skin-surface-plan.md)

The 42 selected vertices passed in three applications. Then we checked the rest of the mesh. At tick 13.375 on Ember's left rear coat, one point was **7.204 mm** from its intended position. The budget there was 2 mm.

## Same 6,353 poses, same mesh

Both files play the same 794-tick exchange. Keep an absolute grid every eighth of a tick. Check each of 125,733 original vertices on both characters at every instant, including the two endpoints. The comparison covers 1,597,563,498 positions in each file.

| Three.js r180 | Selected markers | Joint boxes |
| --- | ---: | ---: |
| Maximum distance, mm | 7.204 | 1.009 |
| Times with a failure | 26 | 0 |
| Positions outside the limit | 36,864 | 0 |
| Animation bytes | 956,032 | 969,584 |
| Total GLB bytes | 13,020,796 | 13,034,384 |

On the first candidate's original, denser test schedule, 2,095 distinct vertices exceeded the limit. All belonged to two groups on the same panel. The 21 markers per person included a skirt point on the front, leaving this part of the back unobserved. The new animation costs 13,552 extra bytes. Its largest sampled error on the offending end group, including fresh times, is 0.5102 mm.

[First file](skin-markers.json) · [First surface](skin-surface-pair.json) · [New file](skin-imports.json) · [New surface](skin-surface-pair-more.json) · [Single guard](skin-surface-single-more.json)

## A small test for a large surface

For each vertex, take the bind point into the local space of each influencing joint. Include every nonzero influence, even a very light one. Grow a box around those points per joint. Use the smallest relevant tolerance. Put full weight on that one joint at each virtual corner. A guard has 35 joints and the test has 280 corners.

At any one instant, let D be the difference of two affine transforms for a joint. A local point p in its box can be written as an average of the corners c with nonnegative coefficients adding to one. D(p) is the same average of D(c). Its length cannot exceed the largest corner error. The weighted skin takes another such average over joints. That gives a conservative spatial bound for linear blend skinning with fixed normalized weights, identical bind coordinates and identical inverse binds. Quantization, differing matrices after import, morphs and other deformation require separate verification. The bound does not cover the time between sample instants.

[Selection rule](skin-box-plan.md) · [Implementation](skin-box.mjs) · [16-step test](skin-coverage-55.json) · [32-step test](skin-coverage-fine-55.json) · [Decision](skin-box-pick.md)

| First five seconds | Probes per actor | Poses across both actors | Largest halfway corner error divided by its limit |
| --- | ---: | ---: | ---: |
| Original landmarks | 21 | 1,169 | 4.442 |
| Add the furthest influenced vertex of each joint | 54 | 1,177 | 1.072 |
| Use the corners | 280 | 1,189 | 1.072 |
| Corners with twice the time resolution | 280 | 1,186 | 0.553 |

The first three searches use 16 intervals per game tick. The right shoulder warning came halfway between two candidates at tick 194.96875. A virtual corner can be in empty space. The warning by itself does not establish a mesh failure. We doubled the candidate resolution and repeated the check halfway between those samples. The final search has a different set of possible times, which can change the split order and key count. We kept that choice for the full round and the nine solo motions.

## Check after import

The exporter splits the surface into 23 materials, preserves source triangle order within each group and duplicates four vertices to accommodate tangents. The two palettes share geometry. [Read back](skin-witness.mjs) the index and seven attribute arrays of each primitive from the browser. Check byte digests, names and joint order against the GLB. [Map back](skin-surface.mjs) to the original vertex order with the source indices, rechecking triangle indices, the positions after float conversion and the two normalized joint weights. Count each original vertex once per character per time.

For every seek read the animation player's bone transforms and inverse binds after Three.js import. Reconstruct the weighted position on the CPU. Independently evaluate the game's direct skin matrices. Group vertices with common weights to avoid repeating matrix work. The reconstruction at shared marker times agrees with the independent mesh reader and game reference within 0.00012 mm per coordinate. These are positions from a CPU skin reconstruction. They do not measure rasterization, shader arithmetic, normals, silhouettes, motion blur, response latency or player perception.

| Final schedule | Paired exchange | Nine in-place clips on Heron |
| --- | ---: | ---: |
| Sample times across clips | 17,308 | 26,095 |
| Vertex positions tested | 4,352,373,528 | 3,281,002,635 |
| Maximum on blades or boots, mm | 0.544 | 0.562 |
| Maximum elsewhere, mm | 1.013 | 0.996 |
| Failures | 0 | 0 |

The base schedule includes the absolute eighth-tick grid, retained times and fractions 0.173, 0.491 and 0.817 between retained keys. The surface test removes duplicate times per motion and adds fractions 0.021, 0.139, 0.299, 0.433, 0.559, 0.683, 0.811 and 0.971 of every tick. Both single-character palettes have the same rig, geometry and motion. The nine-clip full-surface test used one of them. The [marker test](skin.md) read both, including interruptions, and repeated the exchange with Godot and Blender.

## Reproduce

From a checkout, `python -S studies/court/skin_score.py` checks the published results without dependencies. For the interactive test follow the [repository setup](../../README.md) and run `npm run test:booth` with the local Pages server running. The sample kit itself needs only `python tools/package_court.py`.

For a fresh measurement, start from the committed game assets. Use the pinned Node dependencies, Chromium for Playwright, Python with NumPy and Pillow, Godot 4.8 and Blender 4.5.11. The following commands write large intermediate files under `.local/court/kit`. Use a disposable checkout if regenerating tracked JSON. PNG compression and floating-point results can vary with tool versions.

```sh
npm ci
npx playwright install chromium
python studies/court/detail.py
node --max-old-space-size=8192 studies/court/skin-coverage.mjs
node --max-old-space-size=8192 studies/court/skin-coverage.mjs --finer
node --max-old-space-size=8192 studies/court/skin-asset.mjs --controls
node --max-old-space-size=8192 studies/court/skin-solo.mjs
node studies/court/skin-poses.mjs
node studies/court/skin-three.mjs --controls
node studies/court/skin-solo-test.mjs
node studies/court/skin-light.mjs
node studies/court/skin-witness.mjs --fresh
node studies/court/skin-surface.mjs --fresh
node studies/court/skin-witness.mjs --fresh --solo
node studies/court/skin-surface.mjs --fresh --solo
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python studies/court/skin-blender.py
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python studies/court/skin-blender.py -- --solo
```

The Godot test uses an empty temporary project. The command below uses a POSIX shell and executables on the path. In PowerShell give the three file or folder arguments as absolute paths. The Godot flag separator must precede the kit directory.

```sh
kit="$PWD/.local/court/kit"
mkdir -p "$kit/empty"
printf 'config_version=5\n' > "$kit/empty/project.godot"
read_scene="$PWD/studies/court/skin-read.gd"
helper="$PWD/skills/realism-lab/scripts/skin_tracks.gd"
godot --headless --path "$kit/empty" --script "$read_scene" -- "$kit" "$helper"
godot --headless --path "$kit/empty" --script "$read_scene" -- "$kit" "$helper" --solo
```

To regenerate the published summaries, add `--write` to both `skin-surface.mjs` commands and run `python studies/court/skin_score.py --write` after the imports. The files record digests, errors, costs and the time and location of each reported maximum. The check compares the summaries to expected limits and file sizes from this build.

To reproduce the first counterexample separately, add `--markers` to the two asset generators, rebuild the playback and Three.js data, then run the witness and surface scripts without `--fresh` for the pair. Save this directory as `.local/court/seed-kit` before generating the new files if you want to use `skin-surface.mjs --archive`. The first pair has digest starting `91a52640`. The final one starts `56d3bd7c`. Verify the [original timelines](skin-pick.md) and [updated sampling decision](skin-box-pick.md) before reusing the comparison.
