# Evidence and tool contracts

Run from the installed skill directory. Quote paths. For project-specific tools use an environment that already has the required dependencies. No local helper downloads inputs. Keep captures and reports out of public version control unless the user authorizes sharing. The HTML contains both images at full resolution.

## Plan the contrast

Record a one-sentence hypothesis, one change, one intended outcome, one disqualifying regression and an operating budget before looking at the candidate. Record engine build and path, hardware, camera, lens or FOV convention, animation time, lights, output transform, settings, seeds and source revisions. Keep raw inputs. Choose comparisons that isolate cause. If the user supplied only two different shots, label them illustrative.

Use the same camera rail, include a pause, fast spin, reverse and disocclusion, then a second material or lighting condition. Warm comparable paths, and retain cold-start results separately. Inspect full frame and a fixed crop. Randomize labels before asking which version better conveys a **specific** cue. Allow ties and record confidence. A masked side-by-side is an informal observation unless supported by an actual viewer study.

## Light state ranking

```sh
python scripts/light_match.py ./states
python scripts/light_match.py ./states --method nearest
python scripts/light_match.py ./states --method chrome
```

Use a local directory with a `target` and 1–256 sibling reference folders, for example `states/target`, `states/east` and `states/west`. Each contains just the two registered crops `gray.npy` and `chrome.npy`, square H×W×3 RGB float arrays in scene-linear light. Use a side divisible by 16 from 16 through 4096, finite values and a nonblack interior. NumPy is required. Use at least four references to test a four-way blend. The optional inspection path accepts `gray.png` and `chrome.png` instead for every folder with Pillow installed. Supply opaque, single-frame, 8-bit RGB encoded in sRGB. Other profiles are not converted. Clipping, display transforms and quantization can change the ranking.

Frame the entire ball tightly with a square crop. Match orientation across states. The script clamps negatives, averages linear RGB in a 16×16 grid and keeps block centers within 90% of the disk radius. It normalizes each probe by its own RGB sum and takes square roots. `nearest` uses the smallest paired distance, `blend` defaults to the four nearest with weights proportional to the reciprocal of squared distance, floored at 10⁻⁸. `gray` and `chrome` use one descriptor each. `uniform` assigns equal weight to the nearest four. `mean` averages every state. Folder names break ties in lexical order.

The returned weights are a shortlist for a **receiver test**. Brightness is lost to normalization. Two lights with very different strengths can tie. Verify the candidate against a direction excluded from selection before changing a game. No images are blended or uploaded. [Interpretation](space.md#reuse-lighting-without-duplicating-shadows).

## Lettering in Blender

Run the following on an existing trusted Blender file. The tool reads evaluated meshes and reports JSON to the terminal. It does not save the scene.

```sh
blender --background --disable-autoexec --python-exit-code 1 counter.blend --python scripts/relief.py -- "Stamp" "Panel" --scan-mm 5 --limit-mm 0.02 --penetration-mm 0.06
```

The mark must have a planar back at minimum local Z. The backing object must be explicit. Both must exist in the active scene at the selected frame. For a file with meaningful units the default is 1000 times the scene length scale in millimetres per Blender unit. Override with `--mm-per-unit` when the file's convention differs. A file that depends on drivers disabled at load may require inspecting an already evaluated scene.

Each rear-cap vertex and triangle centroid gets a ray from `scan-mm` in front through twice that range along local −Z. The nearest hit on the named carrier defines the signed axial gap in mm. Positive means air, negative means overlap. Verify that the scan interval reaches the intended side and contains no other face on that carrier above the target. Misses fail the check. `--require-pass` makes a failed sample test raise an error. The example limits are from a small macro shot. They are not manufacturing tolerances. For a curved back keep explicit rear triangle indices during deformation and use `Backing.measure`. Sample the front separately.

## Scalar transport in WebGL 2

Import `scripts/advect.mjs` into an existing browser module. This small test shifts a single mark right by one texel. Run it on a fresh context.

```js
import { createAdvection } from './scripts/advect.mjs'

const gl = document.createElement('canvas').getContext('webgl2')
const n = 64
const solver = createAdvection(gl, n)
const values = new Float32Array(n * n)
const flow = new Float32Array(n * n * 4)
values[5 * n + 8] = 1
for (let i = 0; i < n * n; ++i) flow.set([1, 0, 1, 0], 4 * i)
const a = solver.scalar(values)
const b = solver.scalar()
const f = solver.forcing(flow)
solver.update('inverse', a, f, b)
console.assert(solver.read(b)[5 * n + 9] === 1)
solver.dispose()
```

Supply finite `Float32Array` data, a row at a time starting at the bottom left. RG is displacement per update in texels, positive right and up. BA multiplies and adds once after transport. Use [1, 0] for BA to leave the result alone. `solver.upload(f, nextFlow)` replaces the driving field. Swap distinct source and output handles after every call. Sample `b.texture` in the same context. `read` is synchronous and intended for checks. Dispose when finished.

The solver needs `EXT_color_buffer_float`. It owns the framebuffer, programs, VAO, viewport, texture units 0–2 and raster state while running. Use a dedicated context or explicitly restore state and invalidate the engine's state cache. Recreate buffers after context loss. `bilinear` is the one-pass control. `bfecc` and `inverse` use three passes and bound the pre-source value to its four donors. Both wrap at every edge. Solids, nonperiodic inflow, velocity solves and mass conservation need other treatment. See [transport diagnostics](temporal.md#when-the-surface-pattern-moves).

Use the cheap control at gameplay distance first. If the surface fills the screen, inspect both the impact region and a quiet region in motion. At 1024² on one RTX 4060 the two extra displacement lookups cost a median **1.32×** ordinary BFECC across matched GPU queries. They reduced the image error in one tight crop by less than half a display code on average. None of three sessions met the planned speed target. Keep refinement optional until you can see a gain at the actual camera distance and fit it in your frame budget. [Measurements and limits](https://github.com/dlcksghl159/realism-lab/blob/main/studies/light/dye.md#5--what-does-the-more-accurate-return-pass-cost)

## Still images

```sh
python scripts/compare.py a.png b.png --out check.html --meta a.json b.json --labels "Control" "Candidate" --blind
```

Select 2× or double-click a detail for a synchronized close-up. A mode name can be ambiguous. Check the underlying change and use explicit labels such as “Cutout only” and “Cutout + thin transmission.”

Use equally sized opaque 8-bit display captures, untagged sRGB, PNG preferred. JPEG/WebP compression can change a small difference. Export a display transform from HDR source material first. Pillow handles decoding and orientation. The tool does not judge visual quality. The new HTML works offline and will not overwrite a file.

An image sidecar might contain

```json
{
  "scene":"gate",
  "camera":{"path":"walk-02","frame":42,"vfov":60},
  "lights":[{"id":"key","size_m":0.5,"power_w":40}],
  "engine":"Example build 9",
  "exposure":0,
  "height":1080,
  "width":1920,
  "seed":413,
  "view":"fixed output transform",
  "mode":"baseline"
}
```

Provide both files or neither. All top-level fields above except `seed`, `view` and `mode` are required here. Record the seed, display transform, quality settings and other relevant controls whenever possible. All supplied fields must match exactly except top-level text labels `mode` and `label`. Declare a measured intervention with `--vary lights.0.size_m` (may repeat, zero-based). Unlisted differences abort. Resolution and scene cannot vary. Each declared variation should be present on both sides. A missing record produces an explicitly unverified review. Metadata equality only compares what was recorded. Do not discard differences to pass a check.

### Before reducing the download

Preserve the source profile and compare decoded samples before and after packing. Read both with an independent decoder **and the actual measurement tool**. Verify channel order, alpha, orientation, color information, dimensional metadata and stored hashes. Exercise different row filters and malformed inputs. Use explicit exceptions in readers. Python optimization removes assertions. In a [render comparison](https://github.com/dlcksghl159/realism-lab/tree/main/studies/packing/), the original scoring code could run and corrupt a measurement on a perfectly valid PNG.

### Can taking a sample affect the next picture?

First compare the **same build** with the same input, camera and time. Check a second read of the same bitmap, then a redraw. In Canvas 2D, read from a separate copy. Repeat with a discarded direct `getImageData` on the game surface between captures. Keep the copy schedule identical. In the eventual comparison of builds, match all read counts and timing. If the images diverge only after that extra read, investigate the capture path before editing the art. Also compare endpoints without reading every frame. [One browser changed on the third drawing](https://github.com/dlcksghl159/realism-lab/tree/main/studies/linger/#can-the-test-change-the-next-drawing). Copying helped in that build and missed five differences in another schedule.

## Two matched pairs

If a reflection, shadow or particle is near the noise floor, compare two pairs. Capture A and B with the same seed, camera, simulation time, exposure and dimensions. Change the seed and repeat the pair. Keep gameplay fixed when varying the render seed. Use the original opaque RGB8 display captures with the same encoding. Inspect overlays for motion before interpreting the comparison.

```sh
python scripts/repeat_delta.py off1.png on1.png off2.png on2.png --mask region.png --threshold 8
```

Use a binary or grayscale mask in image coordinates. Omit it for the whole frame. For each pair the [script](../scripts/repeat_delta.py) computes B minus A. It has no access to the scene or camera settings.

- `repeat` counts pixels where the same channel changed in the same direction by more than the threshold both times. `reversal` counts opposite directions. A pixel can qualify for both in different channels. Check absolute changes and the selected area before comparing counts.
- `mean_product` averages the product of the two signed differences by channel. For independent samples of a stable effect, the expected product is its squared mean at that channel. One sample can be negative. Filtered pixels can share noise. Keep them together when reviewing a crop.
- `agreement` is twice the dot product divided by the combined squared lengths. It reaches one for identical nonzero differences and minus one for exact opposites. It is null for two entirely zero differences. A high ratio can accompany a change too small to see.

Run a second check with no intended effect. For example compare four separate baseline seeds in two pairs. This can expose accidental repeats. Its noise level can differ from a pair rendered with common random numbers. Do not use this as a significance test or a measure of realism. If a change follows an edge moving by a pixel, check the alignment and [animation clocks](markers.md) before blaming the material.

## Aligned sequences

```sh
python scripts/temporal.py reference candidate --warmup 9 --mask moving-edge --meta ref.json test.json --per-frame
```

Use directories of opaque 8-bit RGB PNG frames, one common prefix and contiguous numeric suffixes in each directory. Keep the same IDs and resolution across directories. Write already oriented frames with a shared display transform, no ICC profiles or transparency. Supply an optional grayscale 8-bit PNG mask, or a directory of matching grayscale PNGs. Values from 128 through 255 include the pixel at the **current** time. Empty frames carry zero weight. At least one scored pixel is required. Start with the full image and repeat with a mask derived independently of the candidate.

The JSON files use the still fields above. Replace the single-frame camera record with a path and time origin, record `view`, `seed` and a positive numeric `rate` in frames per second. Use the same sample times. List actual differences with `--vary`, e.g. `--vary filter.weight`. Resolution, scene and rate must stay fixed. Without metadata the comparison is marked unverified. Even matching descriptions cannot prove that a capture, cut, animated pose or exposure really matches.

For estimate E and reference R let e(t) = E(t) − R(t) at each screen pixel and channel. The reported `mae` averages |e(t)|. The `change_mae` averages |e(t) − e(t−1)|. Units are display codes on a 0–255 scale. A constant offset can have zero change error. A correct moving object can have large true motion and zero change error. These are screen-space residuals, with no optical flow or human preference model. Earlier frames provide context. With `--warmup 9` on frames 0–71, scoring begins at 9 and uses frame 8 in the first difference. The default excludes one frame. Score the uncompressed reference against itself as a zero check.

[Run a small lossless example](https://github.com/dlcksghl159/realism-lab/tree/main/studies/motion#try-the-skill-on-real-frames) or inspect [the motion checklist](temporal.md).

## Geometry passes

For a triangle budget, follow the [geometry pass contract](geometry.md#measure-from-captures). `visibility.py` compares ordered group IDs and metric depth. `allocate.py` accepts the resulting table or a [handmade list of choices](geometry.md#choose-one-mesh-per-group). Both print JSON. Only the optional tier export creates a file. Keep the original camera log to recheck the assembled asset.

## Surface files

```sh
python scripts/gltf_audit.py fern.gltf prop.glb
python scripts/gltf_audit.py --lobe 0.10 0.36 90
python scripts/alpha_mips.py opacity.png --channel gray --cutoff 0.5 --levels 6
python scripts/alpha_mips.py leaves.webp --tile 1 2 4 4 --motion --candidate 0.45
```

The optional `--lobe RX RY X_DEG` takes two positive roughnesses up to 1 and the angle of the first axis from the mesh tangent. Its output is a glTF material fragment for a constant two-width GGX test. It reads no model unless you give a path. See [direction and limitations](surface.md#when-the-reflection-stretches-along-a-surface).

The glTF reader handles JSON documents or the first GLB 2.0 JSON chunk up to 48 MiB. It ignores binary dependencies, alternate material bindings, animation and full extension semantics. Read errors produce a nonzero exit with per-file results. Descriptor signals alone leave the exit code at zero. See [texture choices](#which-image-did-the-importer-choose).

The mask tool uses NumPy and Pillow. Input is an alpha band by default, `--channel red` for a packed red mask or `gray` for 8-bit grayscale and 16-bit grayscale PNG. Supply linear masks up to 16 MP. For an evenly divided atlas, `--tile X Y COLUMNS ROWS` selects one cell with zero-based coordinates from the top left. Both sides of the selected mask must be even and at least 16 px. Exact reduction stops if either dimension becomes odd or falls below eight. It averages 2×2 recursively in float, tests `alpha >= cutoff`, and fits the achievable area closest to mip-zero coverage without admitting empty texels. Its second test fits two diagonal quadrants and inspects the other two. Read both percentage-point area error and local MAE against per-cell occupancy. With `--motion` the selected tile can be up to 4 MP. At each reduced level it compares eight half-texel shifts against an exact shifted box average of the mip-zero **binary** mask. Alpha uses bilinear sampling. A one-texel border is skipped. `change_mae` averages the absolute change in signed coverage error between the central position and each shifted one. `--candidate` adds a test cutoff for all reduced levels. Keep the base threshold fixed. A centered fit can fail on a moving branch.

These are texture-space checks. Test the actual engine's filtering, atlas bleed, trilinear transitions, shader, geometry and camera before changing an import preset.

### Which image did the importer choose?

An exporter can supply a [core image index](https://github.com/KhronosGroup/glTF/blob/main/specification/2.0/schema/texture.schema.json) alongside a second index for [Basis Universal](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_texture_basisu/README.md), [WebP](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Vendor/EXT_texture_webp/README.md) or [DDS](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Vendor/MSFT_texture_dds/README.md) (vendor draft). With no core fallback, check the [required extensions](https://github.com/KhronosGroup/glTF/blob/main/extensions/README.md) and target support. The descriptor alone cannot establish which image reached the shader.

Try this in Python from the installed skill directory. The color and roughness slots have separate PNGs. A packing mistake points both alternatives to image 2.

```python
from scripts.gltf_audit import inspect

ext = "KHR_texture_basisu"
textures = [{"source": i, "extensions": {ext: {"source": 2}}} for i in (0, 1)]
pbr = {"baseColorTexture": {"index": 0}, "metallicRoughnessTexture": {"index": 1}}
doc = {
    "asset": {"version": "2.0"}, "extensionsUsed": [ext], "textures": textures,
    "images": [{"uri": s} for s in ("color.png", "data.png", "color.ktx2", "data.ktx2")],
    "materials": [{"pbrMetallicRoughness": pbr}],
}
assert inspect(doc)["signals"][0]["where"] == "image 2 via KHR_texture_basisu.source"
textures[1]["extensions"][ext]["source"] = 3
assert not inspect(doc)["signals"]
textures[1]["source"] = 0
assert inspect(doc)["signals"][0]["where"] == "image 0 via texture.source"
```

The last warning belongs to the core fallback. Compare the two imports with the same light and a known [mid-value patch](surface.md#channel-test). Check the actual GPU format and transfer function. The reader checks indices only, even when the extension is required. It never combines roles from different source fields.

The role check covers the five core material textures and `KHR_materials_anisotropy.anisotropyTexture` across material definitions. Other material slots and image extensions are outside it. An unresolved recognized alternate gets a separate signal. The JPEG alpha check stays conservative whenever an extension supplies a `source` key. Verify alpha on each used path.

## Rigid support

Use `scripts/ground.py` on a local glTF 2.0 scene in metres, Y up. Inspect the parts first. For a plane passing through **q**, use **height** = dot(normalized normal, **q**). The default plane is Y = 0.

```sh
python scripts/ground.py prop.glb
python scripts/ground.py prop.glb --normal 0 1 0 --height 0.82 --place-out on-table.glb --brief
python scripts/ground.py prop.glb --support-node 3 --support-node 8 --support-out feet.json --convex
```

- Node indices above are examples. A selected node includes descendants. Default support uses **all** active triangle geometry. Inspect `lowest_node`, `witness_m`, `support_gap_m` and `translation_m`. Recheck `other_nodes_below_after_placement`, especially hoses, wires and nearby props. The tool does not inspect material opacity, visibility or collision filters. Including helper geometry can move the object incorrectly.
- `--place-out` adds a root offset to an unused filename of the same type in a single prop scene. Keep .gltf files and files with external resources next to the input. It preserves the binary payload. Reopen the copy and remeasure with the same plane, then verify in the engine. A placed copy moves all original roots. Keep animation, camera and light rigs separate.
- Use NumPy for dense float32 TRIANGLES with embedded data or relative .bin buffers inside the asset directory. Inspection limits include 256 MiB of buffers, 4 million referenced positions and 256 node levels. Decode compressed geometry or bake a current rigid snapshot for skinning, morphs, instancing extensions, sparse data and material displacement. `--rest-pose` allows rigid animation files and reads initial nodes only. It does not sample a keyframe.
- `--support-out` stores unique coordinates, with initial hierarchy transforms already applied. Optional `--convex` uses SciPy and falls back to unique points for degenerate sets. Compare the minimum against the full set under representative poses. Check precision at large world coordinates. This is a one-sided plane test, with no stability or penetration solver.

For repeated **rigid** queries, the bundled JavaScript module uses arrays and has no engine dependency. The following Three.js example assumes a freshly loaded prop inside a separate wrapper. Load the matched support JSON once. Update the wrapper's matrices after changing its pose. The sample converts the correction back through its parent, even under nonuniform scale. Use an invertible parent transform and refresh the world matrices before rechecking.

```js
import { readSupport, supportGap } from './scripts/support.mjs'
// Replace the two example points with the JSON from the unplaced source.
const record = { version: 1, units: 'm', space: 'initial glTF scene, Y up',
  count: 2, xyz: [0, 0.15, 0, 1, 0.5, 0] }
const points = readSupport(record)
console.assert(Math.abs(supportGap(points) - 0.15) < 1e-10)

function touchPlane(wrapper, normal, height) {
  wrapper.updateWorldMatrix(true, false)
  const gap = supportGap(points, normal.toArray(), height, wrapper.matrixWorld.elements)
  const target = wrapper.getWorldPosition(normal.clone())
  target.addScaledVector(normal.clone().normalize(), -gap)
  wrapper.position.copy(wrapper.parent ? wrapper.parent.worldToLocal(target) : target)
  wrapper.updateWorldMatrix(true, false)
  return supportGap(points, normal.toArray(), height, wrapper.matrixWorld.elements)
}
```

Use the column-major **additional** transform from the initial glTF scene to the current world. Do not pass a mesh matrix that includes the baked hierarchy twice. A parent transform change is fine. If the internal pose changes, update support points or use separate part queries. Do not snap a body every frame against its physics solver.

## Timing

```sh
python scripts/frames.py old.csv new.csv --budget-ms 16.666667 --warmup 120 --meta old.json new.json
```

CSV headers must include `run,frame_ms`. For component timings select `--field gpu_ms`, `cpu_ms` or `submit_ms` with the corresponding column. Use positive milliseconds and one row per sample in time order. Convert units in a copy. Use matching run IDs for the same route. Warm-up is discarded **per run** and defaults to zero. Do not remove slow frames after reviewing the results. Minimum time sidecar fields are `scene`, `camera` (same route), `engine`, `device`, `width`, `height` and `sync`. Also record power mode, driver, build options and load. Use `mode` for the treatment name.

The report uses linear-interpolated quantiles within each run and the median of paired deltas, after minus before. A negative time change means faster. Budget misses are counts of samples strictly above the specified time, expressed as percentage points for deltas. A display interval, GPU pass and CPU submission have different meanings and can overlap. Avoid summing them. A cold shader compile deserves its own test.

For target frequency f use `1000/f` ms as the total interval. Alternate AB and BA order across repeats. Record several independent runs and long enough routes to observe rare tails. Note when vsync hides headroom, a GPU query is disjoint or an emulator is in use. Without a timing source, report the cost as unmeasured.

### A stutter at the start

Log one navigation origin, the moment a scene is ready, the scheduled frame timestamp, actual callback entry and exit, and the first three tick counts. Keep the old and new clocks on the same time base. In a browser, [callbacks on one frame can share an old timestamp](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame). Compare it with [performance.now()](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now). A reported eight-second first interval can include most of an eight-second load.

- On a fresh start or resume, clear the prior stamp and keep paused time out of the active clock. In [frame.mjs](../scripts/frame.mjs), `frameStamp(previous, stamp, entered)` takes milliseconds. Use zero for an unset previous stamp and pass the actual entry time then. Retain the returned value as the previous stamp. Advance by zero on the first callback. A second old callback should never rewind the clock. This policy deliberately starts a local game at its first update. Follow the authority in a synchronized game, music timeline or replay with an external clock.
- Compare a normal start with a delayed first callback and a return from pause. Inspect a short press spanning the transition. Score unwanted progress as well as lost progress. A catch-up cap can hide both.
- On a fresh process, try preparing only the materials and passes needed next. Match the render target and output color space. When supported, [poll for shader completion](https://registry.khronos.org/webgl/extensions/KHR_parallel_shader_compile/) without blocking the loading screen. Test the fallback too. Watch the longest gap in progress updates and the time until controls work. Verify the first frame and a later state after the change.

## Planted markers

```sh
python scripts/contacts.py plants.csv
```

```csv
time_s,marker,support,planted,x_m,y_m,z_m
0,left_toe,lift,1,0.41,0.0,0.21
0.016,left_toe,lift,1,0.413,0.0,0.214
0.032,left_toe,lift,0,0.42,0.015,0.22
```

This fixture produces 5 mm peak horizontal drift. Use strictly increasing seconds per marker. Change support ID when anchors change. Log `planted=0` on release, including pivots. Missing rows can falsely bridge two intervals. Inspect maximum time gap, net displacement from the initial marker, travel, speed and vertical change. A fixed point on a moving platform may have zero local displacement while moving a long way in world space. Compare silhouette and behavior at playback speed as well as the trace.

For world-space markers, add a file of rigid support transforms. Supply the **same** timestamps and support names for every planted sample. Sample the marker and support at the same physics or presentation stage. Position is world metres. The unit quaternion (X, Y, Z, W) rotates from support to world, right-handed, local +Y normal. Convert handedness and scale once on export. Use one ID per physical part, for instance a footplate separate from its parent.

```sh
python scripts/contacts.py world.csv --poses poses.csv --plane-y-m 0 --max-gap-s 0.025
```

```csv
time_s,support,x_m,y_m,z_m,qx,qy,qz,qw
0,lift,0,0,0,0,0,0,1
0.016,lift,0.08,0.03,0,0,0,0,1
```

With the sample marker rows above in world space, movement of the support changes the reading. The second toe is 77 mm behind and 30 mm below the initial local point. If it had stayed planted at local (0.41, 0, 0.21), the second world position would be (0.49, 0.03, 0.21).

No interpolation or nearest-time matching is performed. `--max-gap-s` rejects longer gaps in an otherwise continuous interval. `--plane-y-m` gives signed minimum and maximum clearance for a shared local plane. Negative means below. A sole marker on a curved shoe, capsule centre crossing a ledge, stair nose, deforming mesh or multiple tread heights can require a true surface query. A floor flag alone cannot determine penetration.
