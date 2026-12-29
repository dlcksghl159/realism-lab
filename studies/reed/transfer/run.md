# Rebuild the transfer

[Results and definitions](README.md) · [Original actor](../../../web/reed/actor.mjs) · [Study plan](plan.md)

Run from the repository root with `npm ci` completed. The captures here used Node 22.17, Python 3.10, NumPy 1.26.4, SciPy 1.15.3, Pillow 9.5.0, Blender 4.5.11 and Godot 4.8. These identify the run. Use supported dependencies in your own environment. Leave several GB free for actor samples and snapshots. The asset uses only the project's code, color functions and geometry.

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
