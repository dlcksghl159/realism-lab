# A lower triangle budget for the same duel

[Play](https://dlcksghl159.github.io/realism-lab/court/) · [Original plan](lod-plan.md) · [Choice before validation](lod-choice.md) · [Score the saved runs](lod_score.py) · [Use it in another game](../../skills/realism-lab/references/geometry.md)

Select **Options → Picture & motion → Scenery** before starting. Small keeps both visible guards intact. It trims the background, then borrows the guards' vertex buffers to draw simpler shapes into the sunlight depth map. Full keeps the original assets. Once a model is loaded, a change takes effect on page reload. This setting also applies to photos. Auto selects Small on a coarse primary pointer, a reported device memory below 4 GB or a detected software renderer. Graphics controls render scale, multisampling and reflections separately.

![The gilt lines of the shoulder and helmet disappear at two visible mesh budgets. They return when simplification only touches the actor’s shadow.](../../docs/court/frames/armour.png)

The four panels use the same camera, pose and 960 × 540 Light settings. The crops repeat pixels twice. The backgrounds in panels two through four also use reduced detail. Compare the blue plate under the plume, the scallops around the shoulder and the lines below the belt. The face counts describe **one** skinned guard per pass.

## What did the simplifier actually keep?

From the same [compressed gear](../../docs/court/gear), separate each material and primary joint. Fail on a triangle crossing the boundary. Leave both boots, both hands, the sword and material 8 intact. For each version, decode again and apply the same glove weights and sleeve correction. Hash the sorted multiset of protected triangles with all 24 bytes per vertex. Allow cyclic rotations of a triangle but retain winding and duplicates. **All seven reductions match 28,218 original triangles.** The [counts and digests](lod-stats.json) cover the indexed surfaces. They do not promise unchanged occlusion by the rest of the costume.

Try position alone (`shape`), then add normals, paint, surface channels, UV and blend weight (`paint`). Increase those budgets by 1.8× (`fine`). Try four versions with finer group boundaries for trim and no disconnected-component pruning on the actor (`cut`, `lines`, `bias` and `skin`). The [builder](lod-pack.mjs) contains the error limits, group checks and weights. These choices depend on these assets. See [meshoptimizer's simplifier](https://github.com/zeux/meshoptimizer#simplification) for its error model.

## Where the image changes

Names in the data are scenery / actor / shadow, with missing names repeating the previous one. Render the reference and each variant at the same tick, time, projection and size. Bake the static depth map with the wind clock at zero every time. Clear the full pass through the same test as a control. Colour is the displayed 8-bit RGB, after the [edge filter](sampling.md). A separate 4-sample mask pass records both actors and the exposed part of the blade. It tests self-occlusion and mutual occlusion. It excludes scenery and loose foreground leaves. Expand the union of reference coverage by one pixel for the regional comparisons, including all poses of a sequence. The guard region includes some background. Player inputs, movement and collision never use these meshes.

Here is the [first exchange](lod-fit.json) from tick 159 to 205 every second tick at 640 × 360. The error is mean absolute luma difference on a 0–255 display scale. Change compares the differences between successive images of each pair of sequences. Silhouette error sums lost and added fractional coverage divided by original coverage. The [second pass](lod-shadow.json) isolates who casts the shadow.

| Treatment | Faces per visible guard | Guard error | Change error | Outside error | Guard silhouette |
| --- | ---: | ---: | ---: | ---: | ---: |
| Shape | 46,310 | 10.70 | 10.09 | 1.56 | 3.20% |
| Paint | 46,291 | 9.77 | 9.87 | 1.47 | 3.21% |
| Fine | 83,300 | 5.09 | 5.96 | 0.46 | 1.43% |
| Skin | 102,577 | 4.15 | 4.96 | 0.46 | 0.90% |
| Fine / full / full | 187,306 | 0.55 | 0.43 | 0.46 | 0 |
| Full / full / paint | 187,306 | 0.03 | 0.04 | <0.01 | 0 |
| **Fine / full / shared** | **187,306** | **0.58** | **0.48** | **0.46** | **0** |

At the lateral terrace camera, Paint exposed an extra 127 units of the blade mask out of 54,915, about half a pixel, even with the whole sword intact. The shadow-only version uses the 46,291-face index list against the high-detail geometry. Repacking that same list into a dedicated mesh instead gave identical measurements across the 28 initial views.

## New views after selection

The [second set](lod-check.json) uses a 2048-wide static depth atlas and the shipping aspect-aware camera where applicable. Each pose resets the camera for deterministic comparison. The first set used a 4096-wide atlas. These results cover 41 additional poses, including a 20-frame answer to the last attack and an 18-frame sidestep. All stayed inside the [preselected limits](lod-choice.md), including zero change in both coverage masks. The first photo repeats the subject control's field of view, position, blur and rounded slider values. The second is an independent close view without blur.

| Sample | Guard error | Outside error | Blade region error |
| --- | ---: | ---: | ---: |
| Reverse | 0.455 | 0.366 | 0.482 |
| Last counter | 0.390 | 0.501 | 0.947 |
| Portrait | 0.254 | 0.455 | 0.439 |
| 1080p photo | 0.732 | 0.547 | 0.116 |
| 1080p clear | 0.606 | 0.751 | 0.184 |

Inspect the post cap behind the shoulder and the lantern's eaves in the clear view. Small loses grooves and little projections. Self-shading on the chest and mask shifts. There is no new break in the fingers, blade or crest in these inspections. Averages alone cannot show that. The more aggressive scenery reduction would score 2.565 outside in the clear view, above the chosen limit.

## Cost of a smaller download

Five source files totalling 6,150,650 bytes become 3,346,779 bytes. The extra index file adds 96,875 bytes. The 22 full gear files total 16,569,567 bytes. Small requests 23 files totalling 13,862,571 bytes, a **2,706,996-byte** saving before HTTP encoding. No concurrent second download, no per-frame LOD switch. The extra request has its own latency. The [browser test](../../tests/court.mjs) checks file selection and the same nine replay states and photo controls with both settings. File size, startup latency and device memory are different measurements.

At tick 161 Light, the moving shadow pass plus scene and final treatment submitted **1,716,248 → 958,777 triangles**, both in 15 draws. Hold the static shadow lookup at full to exclude rebaking. Run six variants in rotating order, reversing the order on alternate blocks. Read the [hardware timer queries](lod-gpu.json) on Chromium, Windows, RTX 4060, ANGLE D3D11. Also run [SwiftShader](lod-cpu.json) with a one-pixel read to force completion and measure elapsed wall time. Costs below are microseconds. P95 uses nearest rank.

| Width and timer | Pairs | Full median / P95 | Small median / P95 | Median paired change | Small faster |
| --- | ---: | ---: | ---: | ---: | ---: |
| 568 GPU | 96 | 562.5 / 3,187 | 411.5 / 2,610 | −141.5 | 72 |
| 1024 GPU | 96 | 869.5 / 1,518 | 751 / 1,480 | −117 | 74 |
| 568 software wall | 12 | 367,350 / 381,500 | 302,600 / 330,600 | −55,800 | 12 |

These repeated draws isolate one pose. Neither timer measures the complete game frame or latency to the display. There is substantial variation, including some much slower Small draws. Software rendering remains **too slow** for a timing game on this machine. A coarse pointer is a heuristic. Test a physical phone before choosing a default for another project.

## Reproduce

Run from the repository root after `npm ci` and a Chromium install. The build reads the public originals. The image runs need WebGL 2 and the GPU run needs the disjoint timer extension. Omit `--write` to inspect without replacing the saved results. The plate and compact asset commands explicitly write into `docs/court`.

```sh
python studies/court/lod_score.py
node studies/court/lod-pack.mjs --study
node studies/court/lod.mjs
node studies/court/lod.mjs --shadow
node studies/court/lod.mjs --check
node studies/court/lod-time.mjs
node studies/court/lod-time.mjs --software
node studies/court/lod-plate.mjs
node web/build-court.mjs --tiers
```

With the site served at `http://127.0.0.1:4178/`, run `node tests/court.mjs --scenery`. The [stream experiment](streams.md) addresses a separate memory issue in both paths.
