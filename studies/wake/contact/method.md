# How we checked the water mesh

[Findings and figures](README.md) · [Original test](../contact.md) · [Follow-up questions](audit.md) · [Readings](readings.tsv.gz)

## Which point did we measure?

At each time we put three vertical lines through the scene at world Z = 0. One passes through the center of the buoy. Its neighbors sit 34 cm to either side along world X. These positions stay fixed between views.

The [camera trial](../../../web/wake/motion.mjs) used follower B at 120 Hz. We requested times `(i + 0.371) × 8/96` seconds for `i = 0…95`. The displayed tick was always `10i + 4`. We tested 0%, 65% and 90% main-wave compression with a single wave and with 60° crossing waves. Two more runs used 72% at 37° and 90% at 82°. Those angles are outside the [player controls](../../../web/wake/deck.mjs). A 0% setting still leaves vertical motion and, with crossing waves, horizontal motion from the other two waves.

For each line, the [smooth sampler](../../../skills/realism-lab/scripts/swell.mjs) solved for the original horizontal coordinates `(u,v)` of the surface point. We call that pair its **label**. The query allowed 48 updates with a tolerance of 10⁻¹³ m. A [separate check](../chords.mjs) started at 1,647 known labels per wave setting. The largest [recovered height error](../forward.tsv) was 3.6 × 10⁻¹¹ mm. That checks inversion of the same wave formula.

## What came from the draw?

The [probe](../probe.mjs) uses Wake’s [grid, program builder and uniform uploads](../../../web/wake/renderer.mjs). It gathers seven by seven cells around the label, preserving each triangle’s indexed vertices, winding and diagonal. The larger neighborhood allows a displaced triangle to reach the line from a neighboring cell.

We ran these vertices as points with rasterization disabled. [Transform feedback](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/transformFeedbackVaryings) captured `pointV`, the [vertex shader’s](../../../web/wake/water.vert.glsl) world position before projection. We read the buffer into a float32 array. This [WebGL 2 readback](https://registry.khronos.org/webgl/specs/latest/2.0/) can block. The test links a minimal fragment program. We did not check bitwise agreement with the separately linked color draw, lighting, visibility or frame time.

The probe checks triangle orientation in XZ and takes the first triangle whose barycentric weights are all at least −10⁻⁹. Applying the weights to Y gives the height. A missing triangle aborts collection. Each launch found a triangle on all 18,432 queries across both eyes, grids and filters.

The [source check](mesh.mjs) independently indexes the current grid by cell corner and compares every queried XYZ triple with the renderer’s arrays. The 15 and 64 grids have 43,808 and 613,832 faces. We checked **225,792 triangle occurrences per grid**, including repeats. All their labels fell within `|u| ≤ 3.230 m` and `|v| ≤ 0.334 m`. The [mesh record](mesh.tsv) keeps the exact counts and array checksums.

## Isolate the camera input

The [lens](../../../web/wake/space.mjs) held the vertical field of view at 27° and aspect ratio at 1,152/728. At each time both eyes aimed at `(follower + 0.27, 0.675, 0)` in metres. A change of field of view alone leaves the eye fixed. Resizing the viewport can move it.

The [radius case](cases.tsv) uses the center at tick 814, 0% main compression, 60° crossing waves and 64 cells/m. Signed errors below come from the pilot model, with positive meaning above the smooth water. Only the first and last poses were captured.

| Pose | Azimuth, rad | Elevation, rad | Radius, m | Model error, mm | Shared absolute error, mm |
| --- | ---: | ---: | ---: | ---: | ---: |
| Front | 0.15 | 0.095 | 4.95 | +3.594 | 3.594 |
| Radius alone | 0.15 | 0.095 | 6.70 | +7.801 | — |
| Angles alone | −1.37 | 0.490 | 4.95 | +1.403 | — |
| Oblique | −1.37 | 0.490 | 6.70 | +3.911 | 3.911 |

The pilot scales a wave’s vertical and horizontal motion using its wave number `k` and horizontal distance from **label** to eye. With `S` denoting [GLSL smoothstep](https://registry.khronos.org/OpenGL/specs/es/3.0/GLSL_ES_Specification_3.00.pdf#page=97), the only shader edit between runs was the factor `outside` in the last line.

```text
r       = length((u,v) − eye.xz) × max(1, 0.56 k)
outside = S(1.12, 5.7, max(|v|, |u| − 2.3))
pilot   = 1 − S(10, 72, r)
strip   = 1 − outside × S(10, 72, r)
```

For the two recorded eyes, `r` ranged from 3.99 to 7.31 across the main wave’s [candidate vertices](filter.tsv). That wave never reached the fade. The other waves spanned 8.98–16.46 and 23.71–43.46. In the model, increasing only the radius took the third wave from 26.99–34.26 to 37.26–44.21. These ranges are disjoint and both lie inside the transition. The third wave’s pilot fade changed at every candidate vertex. On the protected strip `outside = 0`, which also suppresses the decorative breakers.

## Could a different part of the grid reach the same line?

A [geometric bound](support.tsv) checks the search in exact arithmetic. The horizontal displacement at any vertex has length at most `D = Σ |s|/k` over the waves, where `s` is each wave’s compression fraction. All horizontal multipliers are at most one. Barycentric interpolation preserves this bound.

Here `D < 0.585192 m`, so any hit at `|X| ≤ 2.09 m`, `Z = 0` comes from an interpolated label in the rectangle `|u| ≤ 2.09 + D`, `|v| ≤ D`. Include the next grid coordinate on each side to cover every cell touching that rectangle. Even the corners lie within 2.790 m and 0.601 m respectively. The search also checks spare cells farther along X. The protected strip extends to 3.42 m and 1.12 m.

In those cells each triangle has two axis-aligned legs. Along leg `i` the slope of one wave’s horizontal shift along its unit direction `d` has magnitude at most `|s dᵢ|`. For the pilot, add `|s| M/k`, where `M = 1.5 max(1, 0.56 k)/62` bounds the fade slope. The two leg slopes give the gradient of the linear interpolant. Its norm is bounded by `|s| + √2 |s| M/k`, with `M = 0` for the repair.

Sum over waves. The displacement can change by at most 0.961 times the label distance on the strip and less than 0.982 times it for the pilot. This holds across triangles by splitting the joining segment at cell edges and diagonals. Two distinct labels cannot move to the same horizontal point. This argument excludes a second ideal hit. It does not certify floating-point results or the height error between sample times.

## Independent reconstruction

[Python](model.py) rebuilds the binary32 grid and sums the periodic [camera response](../follow/) directly. To invert the smooth horizontal map `F`, it adds `0.75 × ((X,0) − F(p))` to label `p` until the residual is at most 10⁻¹⁴ m. The [contraction bound](../../ripples/inverse.md#why-shorten-a-step) is `0.25 + 0.75 × 0.961`. The shorter update avoids oscillation near the stopping tolerance.

We cut each triangle’s edges at Z = 0 and interpolate Y along the resulting segment. This independently checks the probe’s barycentric calculation. Both routes agree on the starting cell of every search. They also agree after rounding X, labels, smooth height, ideal strip height and all four eye positions to 10⁻⁷ m on both grids. The largest [gap in absolute error](model.tsv) between model and capture was 0.0021 mm for the shared series and 0.0548 mm for the software request. The model uses double precision for wave evaluation. It cannot identify why the launches differ.

## Read the records

The [launcher](../grid.mjs) recorded [browser versions and launch choices](builds.tsv) on one host. Three numerical arrays agreed completely. The fourth differed in every row. The [collector](collect.py) stores each distinct series once. The names `shared` and `swift` describe these records. The checksum covers the uncompressed rows of that series with LF endings and no header. The launch flags do not establish which hardware ran a shader.

Each of the 18,432 [archived rows](readings.tsv.gz) carries six distances rounded to eight decimal places in millimetres.

- `chord` uses the original 2D cut at 1,152 × 728. The source check matches the two neighboring vertices of the [coarse line](../../../web/wake/strip.mjs) at all 2,304 probes.
- `front` and `oblique` are absolute height errors. `change` measures the distance between the two heights directly. In the coarse [cancellation case](cases.tsv), errors of 0.00774 and 0.03986 mm lie on opposite sides. The change is their sum before rounding.
- Each `vertex` field is the largest 3D distance between the three vertices of that eye’s chosen triangle and their unfaded label positions. The largest such distance after repair was 0.00285 mm in the shared series and 0.10917 mm in the other. Vertex vectors and hit IDs were not retained.

[Scores](scores.tsv) count failures using the worse eye. Only `all` is a total. Slices overlap. `outer` means `|u| > 2` on the smooth surface. `outer_from_inside` also requires `|X| ≤ 2`. [Pairs](paired.tsv) compare the same probe before and after each change. Signed fields prefixed `model_` in [selected cases](cases.tsv) are reconstructed.

At the common 1 mm cut, all shared classifications matched the model. The other series had [six disagreements](threshold.tsv). Two came from the coarse pilot even though its total of 1,250 matched exactly. On the repaired coarse grid, one modeled miss of 0.995 mm became 1.013 mm in the capture. Both values fit the original 5 mm target.

## A jump in the vertex metric

We followed up the [largest disagreement](boundary.tsv) in the pilot’s vertex maximum. At 5.20 s, the oblique software request recorded 0.740 mm at X = 0.400 m. The model predicted 0.990 mm. Its nearest edge along X was just 0.091 mm away.

We held the modeled vertices still and moved the probe one tenth of a micrometre to either side of that edge.

| Modeled point | Water height, mm | Largest vertex error, mm |
| --- | ---: | ---: |
| Left | −4.916177 | 0.990224 |
| Right | −4.916148 | 0.797587 |

The two faces share two vertices. Their heights agree on the edge. Their third vertices differ, so the maximum can jump by 0.193 mm. This explains why the metric is sensitive. The archive cannot tell us which triangle each launch selected. A repeat should save the vertex IDs or compare a fixed set of labels.

## Replay options

The first command checks the archive, model, tables and figures offline. The second also tests the current application source using the project’s Node and esbuild setup. It needs no WebGL context. Both are read-only by default. Add `--write` only to refresh their respective derived files.

```sh
python -B -S studies/wake/contact/check.py
node studies/wake/contact/mesh.mjs
```

To compare the original four launcher outputs, pass the Chromium, Firefox, WebKit and software-requested Chromium files in that order. This optional check expects the recorded versions and the full 96-sample run.

```sh
python -B -S studies/wake/contact/collect.py chromium.json firefox.json webkit.json software.json
```
