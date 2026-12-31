# Rebuild the transfer

[Results and definitions](README.md) · [Original actor](../../../web/reed/actor.mjs) · [Study plan](plan.md)

Run from the repository root with `npm ci` completed. The captures here used Node 22.17, Python 3.10, NumPy 1.26.4, SciPy 1.15.3, Pillow 9.5.0, Blender 4.5.11 and Godot 4.8. These identify the run. Use supported dependencies in your own environment. Leave several GB free for actor samples and snapshots. The asset uses only the project's code, color functions and geometry.

## Godot time and shading

See [the clock and direction comparison](godot.md). Use Godot 4.8 with a rendering driver for the image and GPU runs. Set `GODOT` to its executable. Make the `audit` folder as in [Build from the original](#build-from-the-original) first. The desktop GPU probe requires Vulkan Forward+, a 4 × 4 point and a readable floating-point view. It is a synchronous test. Allow about 600 MB for the binary results and output images in addition to the actor samples.

```sh
s=studies/reed/transfer
r="$PWD/.local/reed/rig"
q="$PWD/$s/player"
helper="$PWD/skills/realism-lab/scripts/morph_clip.gd"
mkdir -p "$r/godot"
cp docs/reed/kingfisher.glb "$r/match.glb"
cp docs/reed/stills/bank.webp "$r/bank.webp"
python "$s/samples.py" "$r"
for mode in native keys direct paired
do
  for pass in cpu gpu
  do
    "$GODOT" --rendering-method forward_plus --path "$q" --script "$q/record.gd" -- \
      "$r/match.glb" "$helper" "$mode" "$pass" "$r/times.txt" "$r/wing$pass-match-$mode.bin"
  done
done
python "$s/playback.py" "$r" "$r/godot"
"$GODOT" --headless --path "$q" --script "$q/edge.gd" -- "$r/match.glb" "$helper" "$r/godot"
for run in frames time
do
  "$GODOT" --rendering-method forward_plus --path "$q" --script "$q/measure.gd" -- \
    "$r/match.glb" "$helper" "$r/bank.webp" "$r/godot" "$run"
done
python "$s/display.py" "$r/godot" "$r/godot"
python tests/godot_examples.py
```

Compare [the eight tables](godot/) with your results. Do not expect identical timings across runs. `timing.csv` contains the per-frame trace on your machine. The timing order and camera path are in [measure.gd](player/measure.gd). The light, shadow, exposure and camera setup are in [light.gd](player/light.gd).

For the WebP figures, run the following in the scratch output directory with ImageMagick.

```sh
cd "$r/godot"
for frame in 914 936 1113
do
  for run in native direct paired
  do
    magick "$run-$frame.png" -strip -quality 94 "$run-$frame.webp"
  done
done
for run in direct paired
do
  magick "$run-1113.png" -crop 352x228+456+511 +repage -strip -quality 96 "$run-detail.webp"
done
```

### Render the two matched films

Use the model, background and shell variables from the previous test. Render each 1,440 × 1,152 half separately at the same camera and time. The [script](player/takes.gd) joins the halves before encoding. Use an empty output folder and FFmpeg with x264 and ImageMagick.

```sh
mkdir -p "$r/frames"
for shot in clock light tuck
do
  "$GODOT" --rendering-method forward_plus --path "$q" --script "$q/takes.gd" -- \
    "$r/match.glb" "$helper" "$r/bank.webp" "$r/frames" "$shot"
done
python "$s/film.py" "$r/frames" "$r/cinema"
```

- [Clock](https://dlcksghl159.github.io/realism-lab/reed/flight-clock.mp4) · Sample (2,196 + frame) / 240 seconds for frames 0 through 143. Show at 24 fps. Left uses the 30 Hz bake and right the direct clock, both on the same imported meshes. The poster uses frame 80. The lens follows the same body pivot on both sides.
- [Light](https://dlcksghl159.github.io/realism-lab/reed/flight-light.mp4) · Hold the pose at 9.275 s and swing a rim light around the vertical axis over 120 frames. Its angle in radians is 1.2 times the sine of the cycle. Left uses direct playback, right uses paired normals. The poster uses frame zero.
- [Folded](https://dlcksghl159.github.io/realism-lab/reed/stills/flight-tuck.webp) · One still at 7.8 s using native playback on the left and the two corrections together on the right.

These silent clips use a wider and a tighter view than the article stills. The lighting clip also uses a stronger rim. Recalculate the tables from the specified original passes. The clips use 1,920 × 768, 4:2:0 and lossy compression.

### Run the Godot comparison

Start at the repository root. This part uses the committed GLB and still. Building the [source project](desk/) requires only Python 3.10 or newer. To run it, set `GODOT` to the path of a Godot 4.8 Standard desktop executable. Work in a new folder and keep `data/.gdignore` when extracting.

```sh
s="$PWD/studies/reed/transfer"
r="$PWD/.local/reed/rig"
python -S tools/package_flight.py
mkdir -p "$r/flight"
python -m zipfile -e dist/reedlight-godot.zip "$r/flight"
project="$r/flight/Reedlight"
"$GODOT" --rendering-method forward_plus --path "$project"
```

Use the [controls](desk/README.md#what-to-look-for) and close the window. The runtime check below needs graphics output. It exercises the actual extracted scene with keyboard, pointer and timeline events. Use a desktop large enough for the requested window. The test checks saved pixel dimensions too.

```sh
for size in 1360x848 920x590 1920x1080 1554x800 950x1200
do
  dest="$r/flight/$size"
  mkdir -p "$dest"
  "$GODOT" --rendering-method forward_plus --resolution "$size" --borderless \
    --fixed-fps 60 --path "$project" --script "$PWD/tests/flight-project.gd" -- \
    "$dest" "${size%x*}" "${size#*x}"
done
magick "$r/flight/1360x848/desk.png" -strip -quality 92 "$r/flight/desk.webp"
```

The [test](../../../tests/flight-project.gd) visits all 16 method pairs. It checks whether choosing the same method twice produces the same pixels and swapping the two sides reverses the pictures. It also checks the language menu, glyph coverage, control bounds and restoring the camera. The 320 × 240 downsample with a 16-level threshold is a smoke test, separate from the study measurements. A clean run cannot establish that labels are idiomatic or that a person can comfortably operate every control.

### Record the desktop tour

These commands make the original tours. The [web copies](../../web-film/second/) have a second encode at the same dimensions and frame rate. We kept the originals for comparison.

The [tour script](tour.gd) drives the running project with a fixed clock. It saves 672 PNGs at 1,920 × 1,080. Supply an empty directory. Use `lang=ko` for Korean or another tag from the [menu](../../../web/reed/words/desk.json). Pass the extra argument `proof` after the language for a quick look at every 24th picture in a separate directory. Only a full run can be encoded as shown.

```sh
lang=en
dest="$r/flight/tour-$lang"
mkdir "$dest"
"$GODOT" --rendering-method forward_plus --resolution 1920x1080 --borderless \
  --fixed-fps 48 --path "$project" --script "$s/tour.gd" -- "$dest" "$lang"
ffmpeg -n -framerate 48 -i "$dest/tour-%03d.png" -an \
  -vf "scale=1920:1080:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -profile:v high -preset slow -crf 18 -threads 6 \
  -color_primaries bt709 -colorspace bt709 -color_trc bt709 -g 96 -bf 2 \
  -movflags +faststart "$dest/desk.mp4"
```

The first four seconds include holds and one tenth speed playback. At four seconds the pose freezes under a light. The divider moves across the feather tips and the light turns. At 9.5 seconds a different pose stays fixed for an 83° orbit. Both [English](https://dlcksghl159.github.io/realism-lab/reed/desk.mp4) and [Korean](https://dlcksghl159.github.io/realism-lab/reed/desk.ko.mp4) are silent. Use the [separate timing pass](#godot-time-and-shading) for performance figures.

### Compare individual frames

[Open the comparison](https://dlcksghl159.github.io/realism-lab/reed/transfer.html#clock/81) · [Look at the light](https://dlcksghl159.github.io/realism-lab/reed/transfer.html#light/1) · [Check the folded pose](https://dlcksghl159.github.io/realism-lab/reed/transfer.html#tuck)

Frame numbers in the interface start at **1**. The first link is frame 80 in the render script. Use the flag to return to that frame. Left and right arrow keys step once the viewer has focus. The chain icon copies the frame and view. Share a single side by selecting A or B first. Switching languages also carries those choices across.

Playing uses a single MP4. Both halves come from the same decoded picture. A paused seek in the Windows WebKit test sometimes returned the previous exposure, even after `seeked`. To reproduce the issue in a port, step by 31 frames modulo the clip length and compare what reaches the canvas with an independent decode. Also try crossing the loop boundary twice. With native looping in the Firefox test the playhead wrapped but the presented frame time passed six seconds. Windows WebKit paused on the wrap. The player now restarts at the end and checks the presented time against the playhead.

Paused comparisons use WebP sheets, four frames to a sheet, loaded on demand. Changing the playhead during a load skips intermediate requests. The lamp passes through only 61 distinct angles. The packer checks that the duplicate PNGs match before writing one copy of each. A paused frame can differ slightly from the MP4 due to compression. The measurements use the separate engine passes described above.

```sh
python "$s/film.py" "$r/frames" "$r/cinema" --prints
npm ci
npm run build:reed
npm run serve
```

In another terminal with Playwright and FFmpeg installed, run `npm run test:flight` and `npm run test:flight-frames`. Set `LAB_ENGINE=firefox` or `LAB_ENGINE=webkit` for the other engines. By default these read the checked-in site. To try a fresh render, use a scratch copy of the site containing both new videos and the matching stills and sheets. Set `LAB_URL` to that server's root URL and keep the matching MP4s under `docs/reed` for FFmpeg.

- [Interface](../../../tests/flight.mjs) checks nine languages at 16 viewport sizes with scripts and at 320 px without them, delayed clipboard results, rapid changes of frame, both clips, repeats and recovery from unavailable media.
- [Frames](../../../tests/flight-frames.mjs) checks each address on both sides against the expected source and region, including the two separately encoded posters. It allows up to two RGB code values for different canvas conversion paths. It also compares 16 × 16 pixel averages to FFmpeg's luma plane after removing a constant offset at each cell across time. All 144 wing frames had their own frame as the nearest match. On the lighting clip the same pose recurs. Several frames near a reversal have almost the same luma. The nearest MP4 index alone cannot verify those addresses.

## Build from the original

Example shell commands, using a private output directory. Set `OPENBLAS_NUM_THREADS=1` for the fits. A different SVD sign convention, linear algebra backend or PNG encoder can produce different binary hashes. Compare reconstructed points.

```sh
export OPENBLAS_NUM_THREADS=1
s=studies/reed/transfer
r="$PWD/.local/reed/rig"
node "$s/poses.mjs" "$r/pilot"
node "$s/actor.mjs" "$r/bake" 1920
node "$s/actor.mjs" "$r/audit" 705 0.317
python "$s/carry.py" "$r/pilot" --csv "$r/carry.csv"
python "$s/fitting.py" "$r" --fit both --csv "$r/group.csv"
python "$s/bindings.py" "$r"
for k in solo joint
do
  python "$s/export.py" "$r" "$k" "$r/$k.glb"
done
python "$s/audit.py" "$r" "$r/out" --rates 0
python "$s/audit.py" "$r" "$r/rates" --rates 30 60 120 240 480 960
```

Run [the Khronos validator](https://github.com/KhronosGroup/glTF-Validator) on both binaries. The two invocations of [audit.py](audit.py) write `transfer.csv` in different folders. The table from the second is called `rates.csv` here. The reader supports the subset this writer emits, including tightly packed attributes, STEP and LINEAR tracks and positive uniform node scales. It assumes trusted files from this study. The GLBs themselves use core glTF 2.0.

- [actor.mjs](actor.mjs) saves local positions and normals from the portrait version of Reedlight. Times are seconds. Pilot and audit motion caches are little-endian. The eyelid cap has a fixed number of columns in the transfer, with the moving edge matched to the actor's draw range. A tiny hidden mesh takes its place during open-eye poses.
- [bindings.py](bindings.py) fits the cap and feet. [export.py](export.py) builds the hierarchy including a single tail direction. [plumes.py](plumes.py) computes three textures and linear vertex colors. [binary.py](binary.py) writes the data and removes redundant interior keys. Source trunk quaternions on either side of 8.6203125 s have dot product approximately −0.99999985. One representation changes sign. The writer enforces sign continuity. No long-turn failure was seen in the two released tracks.
- [read_glb.py](read_glb.py) is independent of the export code. It evaluates the stored tracks including optional resampling. [audit.py](audit.py) reconstructs local parts of the original in actor space. World errors compare the whole chain. See the tables for all observation counts.

## Check two actual importers

The Blender script runs in a fresh background session with an empty scene. Godot needs a working graphics driver for this probe. It reads the GLB outside the project and embeds its textures in memory. Keep the probe project with its `project.godot` file. On Windows replace the executable names with your CLI paths. Each run writes just under 79 MB. Check for `256 samples` on each run.

```sh
python "$s/samples.py" "$r"
for k in solo joint
do
  blender -b --factory-startup --python-exit-code 2 --python "$s/blender_read.py" -- \
    "$r/$k.glb" "$r/times.txt" "$r/blend-$k.bin"
  for hz in 30 120 960 1920
  do
    godot --path "$s/player" --rendering-method forward_plus --script sample.gd -- \
      "$r/$k.glb" "$r/times.txt" "$r/gd-$k-$hz.bin" "$hz"
  done
done
python "$s/samples.py" "$r" --out "$r/observed"
```

The raw files start each pose with four XYZ vectors, the head's three local axes and its origin in the scene. For each mesh in [capture order](player/sample.gd) follow with world positions in meters, then world normal vectors. All are little-endian float32. Normalize the directions after reading. The Blender probe transforms Z-up coordinates back to Y-up. The comparisons assume that each moving mesh retains vertex order. Recheck that assumption if the importer merges, sorts or subdivides, or if you add modifiers.

The sample rates describe the input data and the interpolation tests. They do not measure game performance.

## Check the web download

Use the [Solo download](../../../docs/reed/kingfisher.glb) with the tinted feathers. Set `s` and `r` as above and generate `audit` and `times.txt` first. The [harness](browser.mjs) bundles [the probe](probe.mjs) offline and reads the local GLB. A full run needs about 710 MB for nine raw files and a WebGL 2 context with float color buffers. To check the CPU path alone append `cpu` after `match`. These commands use a POSIX shell.

```sh
cp docs/reed/kingfisher.glb "$r/match.glb"
for engine in chromium firefox webkit
do
  LAB_ENGINE="$engine" node "$s/browser.mjs" "$r" match
done
python "$s/samples.py" "$r" --out "$r/browser" --variants match --readers \
  chromiumcpu chromiumgpu chromiumfixed firefoxcpu firefoxgpu firefoxfixed \
  webkitcpu webkitgpu webkitfixed
```

See [the definitions and results](viewer.md#did-the-wing-actually-get-there). Compare `browser/readers.csv` with [web-readers.csv](web-readers.csv) and `browser/reverse.csv` with [web-reverse.csv](web-reverse.csv). For the Windows run here `LAB_GPU=1` selected Chromium's D3D11 path. Different graphics drivers and float backends can change the last digits.

### Rebuild the seven viewer photographs

```sh
node "$s/browser.mjs" "$r" match plates
p="$r/plates-chromium"
for i in 0 1 2 3 4
do
  magick "$p/view-$i.png" -strip -quality 91 "$p/view-$i.webp"
  magick "$p/view-$i.png" -strip -resize 384x240 -quality 89 "$p/card-$i.webp"
done
for k in before after
do
  magick "$p/wing-$k.png" -strip -quality 92 "$p/wing-$k.webp"
done
```

The screenshots use [bank.webp](../../../docs/reed/stills/bank.webp). To recreate this background, open a fresh copy of the [finished Blender scene](take.md) in background mode, run [bank.py](bank.py) with an output PNG after `--`, resize the result to 2016 × 1260 and encode as WebP at quality 93. The script changes visibility, lens and render settings for that session.
