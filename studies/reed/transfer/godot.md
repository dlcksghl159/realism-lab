# One wing, three clocks

[Open the 3D model](https://dlcksghl159.github.io/realism-lab/reed/model.html) · [Download the GLB](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [Godot helper](../../../skills/realism-lab/scripts/morph_clip.gd) · [Use in your project](../../../skills/realism-lab/references/carrier.md#a-moving-prop-in-godot)

| [![At the default import rate the wing lies against the back](godot/native-914.webp)](godot/native-914.webp) | [![At the time on the file the wing reaches up past the head](godot/direct-914.webp)](godot/direct-914.webp) |
| :---: | :---: |
| **30 Hz import** · 7.6167 s | **File clock** · 7.6167 s |

The wing should be overhead. A faster display cannot recover a pose already lost at import. Here the mesh, light, lens and time on the playhead stay put. Change which keys drive the bird.

| [![A cream-colored band along the ends of the flight feathers](godot/direct-detail.webp)](godot/direct-1113.webp) | [![The same ends with a narrower and darker rim](godot/paired-detail.webp)](godot/paired-1113.webp) |
| :---: | :---: |
| **File clock** · 9.275 s | **File clock and corrected directions** · 9.275 s |

Look at the pale stripe across these tips. This second comparison holds the clock fixed. The difference comes from how the surface faces the light. Both pictures are crops from a Godot render. Open either for the full image.

[Step through both imports in your browser](https://dlcksghl159.github.io/realism-lab/reed/transfer.html) · [Watch the clock change · 6 s](https://dlcksghl159.github.io/realism-lab/reed/flight-clock.mp4) · [Follow the light · 5 s](https://dlcksghl159.github.io/realism-lab/reed/flight-light.mp4) · [Render the clips](run.md#render-the-two-matched-films)

## Try it in the editor

[![Godot shows two kingfishers at the same frame. The right wing stands upright. Two menus below the bird select the import method.](godot/desk.webp)](https://dlcksghl159.github.io/realism-lab/reed/desk.mp4)

[**Download the Godot project · 12.3 MB**](https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip) · [SHA-256](https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip.sha256) · [Watch 14 seconds in English](https://dlcksghl159.github.io/realism-lab/reed/desk.mp4) · [한국어 영상](https://dlcksghl159.github.io/realism-lab/reed/desk.ko.mp4) · [Build the Godot project](run.md#run-the-godot-comparison) · [Controls](desk/README.md)

Download the ZIP or build it with `python -S tools/package_flight.py` from the repository root. Extract `reedlight-godot.zip`, import `Reedlight/project.godot` in Godot 4.8 Standard with Forward+ and press F5. Change the language at the upper right. The project reads local data and starts paused.

1. In **Timing**, give both sides the same method. The two birds should match. Keep the camera still and change only B to direct sampling. Press X to make sure the raised wing follows the method.
2. Press **2** for **Light**. Press V and slide the divider over the pale tips. Turn just the light with the right mouse button. Both sides now use the same clock. An improved direction can darken a feather.
3. Press **3** to see a moment when the difference is hard to spot. With **4**, drag to orbit the bird while the timeline stays paused. The backdrop is a fixed image. Use the bird to judge depth.

The [silent tour](run.md#record-the-desktop-tour) drives this same project with a script. It records the viewport, including the controls. The full project holds four versions of the bird in memory for quick switching. The performance tests below run them separately.

## Which step helped?

The [download](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) is the 16,288,124-byte clip used in the [browser test](viewer.md). We ran Godot 4.8 Forward+ on one Windows machine with Vulkan and a GeForce RTX 4060. We kept the [previous observation clock](samples.py). It samples 245 distinct instants, 227 in the wing window, with 11 repeats in reverse. We compare to the original performance and independently to a [reader of the exported bytes](read_glb.py). The latter isolates the loss during playback.

| Run | Where poses come from | Where lighting directions come from |
| --- | --- | --- |
| `native` | GLTFDocument, 30 Hz bake setting, trimming and immutable removal off | Imported targets |
| `keys` | AnimationPlayer at the file's timestamps, same STEP and LINEAR choices | Same mesh |
| `direct` | Search the file times directly, clamp endpoints and evaluate the channels | Same mesh |
| `paired` | Same direct sampling, assign a second weight of opposite sign | A pair of unit directions per affected shape |

The [driver](player/driver.gd) uses a fresh stage per run. On this file the [glTF importer](https://github.com/godotengine/godot/blob/4.8-stable/modules/gltf/gltf_document.cpp#L5785-L5874) bakes node transforms at regular intervals and retains the original scalar weights for the linear and stepped morph tracks. The [GLTFDocument arguments](https://docs.godotengine.org/en/stable/classes/class_gltfdocument.html#class-gltfdocument-method-generate-scene) set the bake rate.

### What reached the vertex shader

For each wing, 2,995 vertices at 227 times. The error below is relative to the **original game**. The last column counts individual vertex observations across both wings, including hidden points. A direction is the vertex normal before fragment lighting.

| Run | Left / right largest miss, mm | Left / right normal error, p95 | Largest angle either side | Over 90° |
| --- | ---: | ---: | ---: | ---: |
| Native | 108.928 / 110.631 | 54.58° / 55.55° | 129.49° | 575 |
| Keys | 0.212 / 0.224 | 10.01° / 9.91° | 129.22° | 350 |
| Direct | 0.212 / 0.224 | 10.01° / 9.90° | 129.22° | 350 |
| Paired | 0.212 / 0.224 | 0.40° / 0.40° | 10.98° | 0 |

[All observations summarized by part and reference](godot/playback.csv) · [Reverse seeks](godot/repeat.csv) · [Study of the original export](README.md#check-the-receiver)

Restoring the timestamps did most of the work on the silhouette. Key density alone did little for the highlight. In the last two runs, the largest change between corresponding GPU positions was under 0.0001 mm. The [surface bake](player/sample.gd) also showed a smaller miss at the planted foot, from 3.95 mm with native playback to 0.0021 mm with direct playback. The eyelid's moving edge went from 27.49 mm to 0.071 mm. All eleven repeat reads agreed exactly within each run.

These are the follow-up tests of a known failure on a single bird. The linked download uses the same geometry as the earlier Solo study with [different feather color detail](coverts.md). A different action, material or engine may need no intervention.

## Why the two clocks can still disagree

At 9.733783 s, a query lies about 71 µs before the next left-wing key. [Godot's key search](https://github.com/godotengine/godot/blob/4.8-stable/scene/resources/animation.cpp#L2399-L2449) can treat the later key as a match. This build's [comparison tolerance](https://github.com/godotengine/godot/blob/4.8-stable/core/math/math_funcs.h#L552-L563) is [0.00001](https://github.com/godotengine/godot/blob/4.8-stable/core/math/math_defs.h#L50) times the larger of one and the absolute query time here. The new segment can start early. The [fraction along that segment](https://github.com/godotengine/godot/blob/4.8-stable/scene/resources/animation.cpp#L2716-L2748) can then be negative.

Try three scalar keys spaced one millisecond apart, with values 0, 1, 0. Sample 55 µs before the middle one. Only the location of those three keys on the timeline changes.

| Middle key | Expected LINEAR | Observed | Expected STEP | Observed |
| --- | ---: | ---: | ---: | ---: |
| 0.25 s | 0.945 | 0.945 | 0 | 0 |
| 10 s | 0.945 | 1.055 | 0 | 1 |

[Small test](player/edge.gd) · [All offsets](godot/peak.csv) · [Real eyelid](godot/cuts.csv)

The Blink node has ten changes of scale and 290 changes of weights. Test each at 13 offsets, going from 500 µs before to 500 µs after. A difference over 0.00001 in any one component counts as a mismatch. At −55 µs the `keys` pass disagreed with 4 of 10 scale keys and 116 of 290 weight keys. At the key it agreed on both. The `native` pass missed all ten scale changes at their exact times. Both direct samplers agreed at every offset. This deliberately targets boundaries. It cannot predict how often a player will see a wrong frame.

The reference matters. Comparing the `keys` result with the **file**, the peak left-wing position difference was 0.08980 mm. Modeling the early match in an independent reader, along with the renderer's small-weight cutoff, brought the difference below 0.00014 mm on both wings. This is a diagnosis of playback. It would be wrong to apply that tolerance to the source data to claim a more accurate export. In the `paired` run the left-wing peak was 0.00127 mm relative to the file and 0.212 mm relative to the original actor.

## A correction that survives unit normals

[glTF morph targets](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#morph-targets) represent changes. On this asset some individual changes never occur by themselves during playback. A base unit direction `n` plus one change `d` can have a length far from one. Godot [adds each change to the base](https://github.com/godotengine/godot/blob/4.8-stable/modules/gltf/gltf_document.cpp#L1879-L1900). The [Forward+ shader](https://github.com/godotengine/godot/blob/4.8-stable/servers/rendering/renderer_rd/shaders/skeleton.glsl#L209-L246) receives individually encoded directions. Their lengths are gone. Mixing several at once need not give the direction of the original sum.

For each affected vertex, choose a vector `r` perpendicular to `d`, of length `sqrt(1 − dot(d,d)/4)`. Project the base direction onto that perpendicular plane, with an independent axis for the parallel case. The two vectors below both have length one.

```text
positive direction = r + d/2
negative direction = r − d/2
w (positive − n) − w (negative − n) = w d
```

Use the first position target as imported and leave the second at rest. A zero direction change can use the rest direction twice. If every target already represents unit endpoints, the helper leaves the mesh alone. It checks position and direction correspondence, rejects a delta longer than two and sets a conservative bound on the instance using each weight's extrema. Opposing simultaneous directions with a sum near zero need an authored fix. Test the lit image after every change.

The tested renderer skips absolute weights up to 0.0001. Modeling only that cutoff on the file reduced the `paired` left-wing discrepancy from 0.00127 to 0.00017 mm. Remaining contributors include packed normals, floating-point transforms and summation order. The result is approximate.

## How much difference is visible?

| [![A folded bird starting to dip its beak](godot/native-936.webp)](godot/native-936.webp) | [![Nearly the same silhouette and colors with the two corrections](godot/paired-936.webp)](godot/paired-936.webp) |
| :---: | :---: |
| Native at 7.800 s | Paired at 7.800 s |

This is a useful counterexample. At 7.8 s only 391 pixels change by 16 or more when switching clocks. Adding pairs changes zero pixels by that much. The opening wing at 7.6167 s changed 155,689 pixels on the clock comparison. At 9.275 s, correcting the directions changed 5,543 pixels with the clock held fixed.

We chose these shots after viewing [16 comparisons](godot/render.csv) selected for different wing poses. For each 1,280 × 800 PNG, take the largest absolute change among the three 8-bit display channels per pixel. All pixels count, including background. The threshold of 16 is a reporting convention. Compression in the WebP illustrations, differing displays, movement and where the viewer looks can all affect perception. The two tip details use the same 352 × 228 crop starting at (456, 511). The lit passes include Godot materials, shadows and the same [backdrop from the Blender scene](run.md#rebuild-the-seven-viewer-photographs).

## What it costs

| Method | Animation seek, µs | GPU for this view, ms | Frame interval, ms |
| --- | ---: | ---: | ---: |
| Native | 28 / 35 | 0.532 / 0.773 | 0.558 / 0.801 |
| Keys | 29 / 37 | 0.526 / 0.587 | 0.552 / 0.623 |
| Direct | 54 / 64 | 0.536 / 0.584 | 0.562 / 0.621 |
| Paired | 61 / 75 | 0.550 / 0.600 | 0.577 / 0.657 |

Median / 95th percentile. [Summary](godot/cost.csv) · [Block order and results](godot/blocks.csv) · [One startup trace](godot/time-load.csv)

- Rotate a balanced four-run order over eight blocks. Keep all four stages loaded and show one per run. Use 32 warmup frames per run, then the same 240 camera positions from 7.5 s at 1/120 s increments. That gives 1,920 measurements per method. Render at 1,280 × 800 with 4× MSAA, no VSync, no image readback and no frame cap. The simulated step is independent of the real frame interval.
- Measure the seek on the host, the [viewport GPU time](https://docs.godotengine.org/en/stable/classes/class_renderingserver.html#class-renderingserver-method-viewport-get-measured-render-time-gpu) and the interval between returns from `frame_post_draw`. GPU timestamps can be delayed. The GPU metric covers this viewport. The frame interval includes the test harness and scheduling but excludes physical presentation. These measures overlap. Do not add them. The GPU cost of `paired` exceeded `direct` by a median of 0.014 ms across matched block medians. One native block was slower than the corresponding paired run. The tail in the table is not a reliable ranking.
- In the timing run the direct samples occupied 1,506,960 bytes, counting each channel's arrays once. Paired used the same samples with 48 extra shapes across two wings, feet and eyelid, another 159,632 shape vertices. Setup after scene generation took 19 ms for direct and 166 ms for paired in this one load order. Those numbers exclude upload completion and first display. Prepare the mesh before the shot. Budget the live resources on the intended target.

For most of this bird's motion, **restore timing first**. Keep native playback where it looks right. Add direction pairs only where a lit close-up justifies them. Direct sampling gives up AnimationPlayer features such as blending, events and automatic looping. Use it on a fresh instance within the stated limits.

## What the GPU test reads

1. [Read the original triangles](player/record.gd) with the [engine's CPU mesh bake](https://docs.godotengine.org/en/stable/classes/class_meshinstance3d.html#class-meshinstance3d-method-bake-mesh-from-current-blend-shape-mix). Separately, create non-indexed copies of the two wing surfaces as points. Copy each transform and all current weights. Re-uploading the arrays can quantize them again.
2. Use [the point shader](player/ruler.gdshader) to send each post-deformation vertex to one cell in a 96 × 64 grid. A cell covers 4 × 4 pixels. Six pixels carry the three world coordinates and three direction components. Each splits a float into 11, 11 and 10 bits in RGB. Each piece divided by 2,048 is exactly representable in the RGBA16F target. Ten further pixels identify the cell and the lane.
3. [Read before post-processing](player/packet.gd) with a [Godot compositor effect](https://docs.godotengine.org/en/stable/tutorials/rendering/compositor.html). Check the markers, finite values, unit directions, all 154 unused cells and frame sequence. A broken address or code invalidates the packet. The two methods agreed to within 0.00015 mm on the paired wings. This diagnostic covers the point path before rasterizing any triangles. The photographs use the real triangle meshes.
4. The skill's independent synthetic test uses one triangle, two overlapping changes, a half turn and a scale cut. The headless test passed here with Godot 4.5.2, 4.6.3, 4.7.2 and 4.8. A 4.4.1 headless attempt on the bird could not retrieve the blend shape arrays. A 4.4.1 Vulkan smoke test opened the scene. The quantitative tables above are for 4.8 only.

[Reproduce these tests](run.md#godot-time-and-shading) · [Script limits and code sample](../../../skills/realism-lab/references/carrier.md#a-moving-prop-in-godot) · [Earlier Blender check](studio.md) · [Browser shader](viewer.md)
