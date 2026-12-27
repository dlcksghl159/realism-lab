# Evidence and tool contracts

Run from the installed skill directory. Quote paths. For project-specific tools use an environment that already has the required dependencies. No local helper downloads inputs. Keep captures and reports out of public version control unless the user authorizes sharing. The HTML contains both images at full resolution.

## Plan the contrast

Record a one-sentence hypothesis, one change, one intended outcome, one disqualifying regression and an operating budget before looking at the candidate. Record engine build and path, hardware, camera, lens or FOV convention, animation time, lights, output transform, settings, seeds and source revisions. Keep raw inputs. Choose comparisons that isolate cause. If the user supplied only two different shots, label them illustrative.

Use the same camera rail, include a pause, fast spin, reverse and disocclusion, then a second material or lighting condition. Warm comparable paths, and retain cold-start results separately. Inspect full frame and a fixed crop. Randomize labels before asking which version better conveys a **specific** cue. Allow ties and record confidence. A masked side-by-side is an informal observation unless supported by an actual viewer study.

## Still images

```sh
python scripts/compare.py a.png b.png --out check.html --meta a.json b.json --labels "Control" "Candidate" --blind
```

Add `--lang ko` for Korean controls. Select 2× or double-click a detail for a synchronized close-up. A mode name can be ambiguous. Check the underlying change and use explicit labels such as “Cutout only” and “Cutout + thin transmission.”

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

## Aligned sequences

```sh
python scripts/temporal.py reference candidate --warmup 9 --mask moving-edge --meta ref.json test.json --per-frame
```

Use directories of opaque 8-bit RGB PNG frames, one common prefix and contiguous numeric suffixes in each directory. Keep the same IDs and resolution across directories. Write already oriented frames with a shared display transform, no ICC profiles or transparency. Supply an optional grayscale 8-bit PNG mask, or a directory of matching grayscale PNGs. Values from 128 through 255 include the pixel at the **current** time. Empty frames carry zero weight. At least one scored pixel is required. Start with the full image and repeat with a mask derived independently of the candidate.

The JSON files use the still fields above. Replace the single-frame camera record with a path and time origin, record `view`, `seed` and a positive numeric `rate` in frames per second. Use the same sample times. List actual differences with `--vary`, e.g. `--vary filter.weight`. Resolution, scene and rate must stay fixed. Without metadata the comparison is marked unverified. Even matching descriptions cannot prove that a capture, cut, animated pose or exposure really matches.

For estimate E and reference R let e(t) = E(t) − R(t) at each screen pixel and channel. The reported `mae` averages |e(t)|. The `change_mae` averages |e(t) − e(t−1)|. Units are display codes on a 0–255 scale. A constant offset can have zero change error. A correct moving object can have large true motion and zero change error. These are screen-space residuals, with no optical flow or human preference model. Earlier frames provide context. With `--warmup 9` on frames 0–71, scoring begins at 9 and uses frame 8 in the first difference. The default excludes one frame. Score the uncompressed reference against itself as a zero check.

[Run a small lossless example](https://github.com/dlcksghl159/realism-lab/tree/main/studies/motion#try-the-skill-on-real-frames) or inspect [the motion checklist](temporal.md).

## Surface files

```sh
python scripts/gltf_audit.py fern.gltf prop.glb
python scripts/gltf_audit.py --lobe 0.10 0.36 90
python scripts/alpha_mips.py opacity.png --channel gray --cutoff 0.5 --levels 6
```

The optional `--lobe RX RY X_DEG` takes two positive roughnesses up to 1 and the angle of the first axis from the mesh tangent. Its output is a glTF material fragment for a constant two-width GGX test. It reads no model unless you give a path. See [direction and limitations](surface.md#when-the-reflection-stretches-along-a-surface).

The glTF reader handles JSON documents or the first GLB 2.0 JSON chunk up to 48 MiB. It ignores binary dependencies, alternate material bindings, animation and full extension semantics. A malformed input returns a nonzero exit with per-file results. Descriptor signals are not format-validation failures.

The mask tool uses NumPy and Pillow. Input is an alpha band by default, `--channel red` for a packed red mask or `gray` for 8-bit grayscale and 16-bit grayscale PNG. Supply linear power-of-two masks with each side at least 16 px, up to 16 MP. It averages 2×2 recursively in float, tests `alpha >= cutoff`, and fits the achievable area closest to mip-zero coverage without admitting empty texels. Its second test fits two diagonal quadrants and inspects the other two. Read both percentage-point area error and local MAE against per-cell occupancy. These are texture-space checks. Test the actual engine's filtering, atlas, shader, geometry and camera before changing an import preset.

## Timing

```sh
python scripts/frames.py old.csv new.csv --budget-ms 16.666667 --warmup 120 --meta old.json new.json
```

CSV headers must include `run,frame_ms`. For component timings select `--field gpu_ms`, `cpu_ms` or `submit_ms` with the corresponding column. Use positive milliseconds and one row per sample in time order. Convert units in a copy. Use matching run IDs for the same route. Warm-up is discarded **per run** and defaults to zero. Do not remove slow frames after reviewing the results. Minimum time sidecar fields are `scene`, `camera` (same route), `engine`, `device`, `width`, `height` and `sync`. Also record power mode, driver, build options and load. Use `mode` for the treatment name.

The report uses linear-interpolated quantiles within each run and the median of paired deltas, after minus before. A negative time change means faster. Budget misses are counts of samples strictly above the specified time, expressed as percentage points for deltas. A display interval, GPU pass and CPU submission have different meanings and can overlap. Avoid summing them. A cold shader compile deserves its own test.

For target frequency f use `1000/f` ms as the total interval. Alternate AB and BA order across repeats. Record several independent runs and long enough routes to observe rare tails. Note when vsync hides headroom, a GPU query is disjoint or an emulator is in use. Without a timing source, report the cost as unmeasured.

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
