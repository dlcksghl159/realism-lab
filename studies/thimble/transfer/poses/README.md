# The boot returns before the chest

![Three Godot poses relit on the same felt mouse. A plain switch leaves the near boot behind. Restart restores that boot while the chest remains 4 mm low. Completing the tracks restores both.](return.webp)

**Run 11 → Rest 0.** The dotted rule marks the [source chest height](../../studio/boots.py), 4 mm above the [hips](../../studio/poses.json). The lower drawings look straight at the near leg. Its socket misses the shin end by 19.49 mm on the first copy. Restart puts those points together. Only the last copy restores the chest too.

We imported the sparse GLB afresh for each copy in Godot 4.8 at 60 Hz with constant track removal enabled. We used ordinary playback, the [restart helper](../../../../skills/realism-lab/scripts/rigid_player.gd) and a [completed library](../../../../skills/realism-lab/scripts/rigid_tracks.gd) built before playback. Each copy visited Run at 11/60 s and immediately entered Rest at zero.

Blender relit the original wool model using 28 [recorded transforms](poses.json). Godot X, Y, Z become studio X, −Z, Y. The camera sits 8° from side-on. The header shows the preceding run at a smaller scale. Shadows on the rule are illustrative. The distances describe attachment points. Surface collisions and visibility in play remain open.

A repeat with 64 samples per pixel reproduced the transforms and guides exactly. In the finished image 108 of 1,609,920 pixels differed by at most one code value per channel.

## Repeat

From the repository root, check the recorded poses, [Blender matrices](worlds.json), [guides](guides.json) and figure with Python 3.10 or later.

~~~sh
python -B -S studies/thimble/transfer/poses/check.py
~~~

To rebuild from the recorded poses use Blender 4.5.11, Pillow 9.5 and NumPy 1.26.4. Specify **--fonts** for a different folder containing Segoe UI and Georgia. Use a new output folder. We used OptiX.

~~~sh
blender -b -t 8 --factory-startup --disable-autoexec --python-exit-code 7 -P studies/thimble/transfer/poses/relight.py -- --device OPTIX --out .local/replay/light
python -B studies/thimble/transfer/poses/plate.py .local/replay/light --out .local/replay
~~~

For a fresh [capture](capture.gd), start in an empty folder with a trusted [sparse export](../export.py) and supply absolute paths. Give the resulting JSON to relight.py with **--input**.

~~~sh
godot --headless --script /path/to/capture.gd -- /path/to/sparse.glb /path/to/rigid_player.gd /path/to/rigid_tracks.gd /path/to/new.json
~~~
