# Between the Keys

Compare two ways of importing the same animated guards. Move the playback dot back to the reference ring, then check the position after another animation has played.

[Try it on the web](https://dlcksghl159.github.io/realism-lab/studio/) · [Study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/skin.md) · [Playable duel](https://dlcksghl159.github.io/realism-lab/court/)

## Open in Godot 4.8

Download **court-kit.zip** from [Releases](https://github.com/dlcksghl159/realism-lab/releases). Extract the whole folder, import `project.godot` and press F6 on `main.tscn` or F5 to run the project. No plug-ins or internet connection are needed.

From a repository checkout, run `python tools/package_court.py` and extract `dist/court-kit.zip`. The source folder by itself omits the models and the shared skill helper.

1. Leave **Pair** selected. The game recorded the blue tip at the ring. The imported tip is at the dot. At tick 154 the 30 Hz version misses by 355.38 mm.
2. Select **Original key times**. Keep the camera and time fixed. The gap shrinks to less than 0.01 mm here. The two options switch animation libraries on the same skeleton.
3. Switch to Heron or Ember. Try **Guard** and then **Breathe**. The effect is much stronger in the guard. Drag the stage to rotate. The slider advances by an eighth of a tick. The −1 and +1 buttons advance a full tick. **Key pose** returns to the example time for the selected action.

`import_pose.gd` builds the stock scene using `GLTFDocument`. It also builds a second library with `skin_tracks.gd` and the glTF's original local rotation and translation keys. The helper expects unchanged skeletons, packed float data, unique bone names and linear channels starting at zero. It does not handle arbitrary files. Keep the default animation if restoration fails. The viewer reads only the three local models. It stops playback to measure a pose, so this is a check of imported transforms and skinning.

The `models` folder skips editor imports so the runtime example reads the original bytes. To use the assets in a different engine or a normal Godot import, copy the individual GLBs into that project's asset folder. Check the resulting key counts. To export this viewer as an application, explicitly package its raw input files and check the exported build. This kit is tested from source.

## Use the characters

Each single guard has 35 joints, 23 material groups, 187,306 triangles and 125,737 vertices. The units are metres. The ground is XZ, up is +Y, and the guard faces +Z. The single-actor clips have anchored feet, no net root travel, and a common ready pose. Drive world translation from a parent. The paired exchange has translation and turns on each hips track. Do not add travel a second time.

| Clip | Last tick | Cue in this example |
| --- | ---: | --- |
| Breathe | 240 | Repeat at 2 s |
| Guard | 74 | Active from 6 to 49 |
| Cut | 72 | Active from 20 to 34 |
| Cross | 191 | Active from 80 to 98 |
| Overhead | 249 | Active from 113 to 134 |
| Reel | 95 | Reaction |
| Salute | 160 | Return to ready |
| Riposte | 72 | Guard at 7, counter starts at 14, active from 22 to 38 |
| Bow | 204 | Hold from 52 to 152 |
| Duel | 794 | Two guards in one scene |

Use seconds = tick / 120. Markers describe this demonstration. Match the collision, animation and input windows to your own game. Use the GLBs for study, previews or adaptation. Budget draw calls, mesh detail and textures for the target device.

`exchange.json` records the inputs and events of the paired scene. The `wall` field indexes the clip. The `tick` field indexes the simulation action clock, which pauses briefly on an impact. Actions may be queued. The game can snap to an accepted pose where the file interpolates from the previous tick.

`models/tips.bin` is little-endian float32 XYZ in metres, at 960 samples per second including endpoints. First come 6,353 pairs of Heron and Ember tip positions. Next are the nine single-character motions above in order, each with `8 × last tick + 1` positions shared by both palettes. The point is vertex 190 in primitive 17 after the material split. Vertex order can change during import.

## Credit

The characters, original animation and demonstration data are by Realism Lab. Use the original work under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Include credit, source, license and an indication of any changes. A sample credit follows.

> The Lacquer Court by Realism Lab. [Original models and motion](https://github.com/dlcksghl159/realism-lab) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adapted for this game.

The material details adapt the [CC0](https://polyhaven.com/license) textures [Leather White](https://polyhaven.com/a/leather_white) by Rob Tuytel and [Crepe Satin](https://polyhaven.com/a/crepe_satin) by colormass and Rico Cilliers. They remain available on their original terms. The example code is MIT. See `LICENSE`. Godot is a separate installation.
