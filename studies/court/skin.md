# Why a 120 Hz animation missed by 36 mm

[Turn the model](https://dlcksghl159.github.io/realism-lab/studio/) · [Godot project](../../examples/court/) · [Skill guide](../../skills/realism-lab/references/skin.md) · [Measurements](skin-imports.json)

| Default runtime import | Original key times |
| --- | --- |
| ![At 30 Hz the tip of the blue sword is above and to the right of the ring.](../../docs/court/frames/godot-before.png) | ![The tip of the sword is in the ring after restoring the original animation tracks.](../../docs/court/frames/godot-after.png) |

Godot 4.8, tick 154. The ring marks a vertex recorded from the game. The dot marks the same point on the imported sword. The readout is the 3D distance between them.

**Try a misleading success.** Open [tick 154 at 120 Hz](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154). The sword lines up. Advance [half a tick](https://dlcksghl159.github.io/realism-lab/studio/#exchange/0/0/120/154.5). The tip misses by 36.2 mm. Switch to **Fitted**. Then try the [still guard breathing](https://dlcksghl159.github.io/realism-lab/studio/#heron/0/0/30/11). Even 30 Hz is enough for that particular tip and clip.

## What moved

Heron lifts a blade in response to an attack. The duel simulates at 120 Hz. The game interpolates the hand and weapon in world space and solves the limb again. The export stores **local** rotations and positions. Interpolating the hips, chest, shoulder, elbow, hand and sword separately can land on a different arc. At integer ticks a 120 Hz export appears almost perfect. The largest marker discrepancy at those instants was 0.0098 mm. Halfway between them the same clip fails.

The [original plan](skin-plan.md) set tolerances of 1 mm for the sword and feet, 2 mm elsewhere. They describe a close inspection of these characters. They say nothing about how much error a player notices. Set limits for your own camera, contacts and gameplay. A 35 cm discrepancy here does not change the duel's hit detection. Gameplay runs its own poses.

## Compare five exports

The game supplied poses in metres. The first control set places keys at regular time intervals with a final key at the actual end. For the fifth, protect the event ticks and their immediate neighbours. For each character, keep all tracks on one time grid. Split the interval with the largest weighted surface error, stopping at 55% of the relevant limit. [How the first markers failed](skin-surface.md) explains why this version uses 280 virtual points per character.

The table compares the **actual files** after Three.js r180 loaded their skins, textures and tracks in Chromium. Numbers are maximum Euclidean distances in millimetres. Each row has 10,968 seeks × 42 vertices, including nine repeated seeks. “Over” counts individual positions outside their group budget. “Animation” counts binary time and track data alone.

| Keys | Animation, bytes | GLB, bytes | Sword | Boots | Other | Over |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 30 Hz | 246,400 | 12,311,124 | 355.382 | 46.680 | 211.783 | 151,067 |
| 60 Hz | 490,336 | 12,555,060 | 186.069 | 20.596 | 99.487 | 66,101 |
| 120 Hz | 979,440 | 13,044,232 | 36.176 | 0.988 | 27.475 | 12,055 |
| 240 Hz | 1,957,648 | 14,022,536 | 11.479 | 0.257 | 7.052 | 3,155 |
| Fitted | 969,584 | 13,034,384 | 0.544 | 0.531 | 1.010 | 0 |

Most of the file is geometry and material data. Compared with 120 Hz the fit saves 9,856 bytes of animation. Its value here is error control. It retains 646 poses for Heron and 928 for Ember. An identical key budget per character would miss that difference.

The [browser study](../../web/studio/) loads one fitted model on request. Its 30 and 120 Hz switches resample those imported tracks in memory. The reference in `tips.bin` comes directly from the game at 960 samples per second. You can choose a blade, drag the view and jump to its largest error. Each bar is the largest tip error in one of 180 time bins, on the same scale across the three modes for that blade and clip. The viewer includes 103,308 individual distances across both palettes, including their shared geometry. Its regular grid can miss peaks between slider positions. The tables use additional times and other markers.

## What the importer can undo

The next test holds **one file** constant. Godot's [GLTFDocument.generate_scene](https://docs.godotengine.org/en/stable/classes/class_gltfdocument.html#class-gltfdocument-method-generate-scene) exposes a bake rate. Here the default runtime path turned the first track's 646 keys into 200 regular keys. The scene looked plausible. The second parry missed the recorded tip by 293 mm at the exact contact tick.

| Reader and option | Track keys | Sword | Boots | Other | Over |
| --- | ---: | ---: | ---: | ---: | ---: |
| Godot 4.8 at 30 Hz | 16,000 | 355.381 | 46.679 | 211.784 | 151,438 |
| 120 Hz | 63,600 | 36.175 | 0.988 | 27.476 | 12,062 |
| 240 Hz | 127,120 | 11.542 | 0.531 | 7.108 | 3,304 |
| 480 Hz | 254,160 | 3.195 | 0.531 | 2.941 | 474 |
| 960 Hz | 508,240 | 1.116 | 0.531 | 1.792 | 8 |
| 1,920 Hz | 1,016,400 | 0.861 | 0.531 | 1.058 | 0 |
| Godot, original keys restored | 62,960 | 0.863 | 0.531 | 1.018 | 0 |
| Blender 4.5.11 LTS | 240,822 scalar keys | 0.544 | 0.531 | 1.010 | 0 |

A Godot track holds a translation or a quaternion. Blender stores individual scalar curves. Do not compare the two counts as a memory estimate. Increasing Godot's uniform rate until the test passed required over a million keys. The [adapter](../../skills/realism-lab/scripts/skin_tracks.gd) builds a separate animation library from the original packed float tracks and imported bone paths. The measurement saved the library, reopened it and sought time on the imported skeleton. This is a specific runtime import test. The editor, compressed clips, changing scale, pruning and retargeting need their own checks.

## Reuse the clips

- [Heron](../../docs/studio/models/heron.glb) and [Ember](../../docs/studio/models/ember.glb) each have nine in-place actions. They are two palettes of the same underlying rig and motion set. The single guard files share the same 35 joint roles, with names prefixed by character. The [project guide](../../examples/court/) gives timing, axes, scaling, actions, download and credit.
- [Duel](../../docs/studio/models/exchange.glb) contains root travel and the five impact holds. [Exchange data](../../examples/court/exchange.json) records 52 events plus the player inputs. The first counter is requested on tick 186 and starts on tick 198. The action clock stands still during the stop.
- The [game](https://dlcksghl159.github.io/realism-lab/court/) can replace the previous pose with the accepted one on contact. A continuous file interpolates through that preceding tick. At the first parry the two presentation choices can differ by 241 mm just after the earlier pose. [Measurement choice](skin-pick.md). We compare the file with interpolation of consecutive snapshots, including holds. At the five contacts, maximum imported marker error stayed below 0.004 mm in the three passing readers.

For every single guard file in all three readers, check 15,644 seeks × 21 vertices including all 81 clip switches. Interrupt the prior motion at 41%, 83% or its end depending on the destination. Seek to the new clip's start, 45%, end and start again without blending. The largest recorded discrepancy at restart was 0.000619 mm. The worst measured foot drift from the initial position across the set was 0.040 mm. This is an in-place adaptation of the authored poses, with six foot markers. The live game also takes steps, rotates, responds to hits and plants its weight.

### Check the build

See [reproduction commands and full-surface checks](skin-surface.md#reproduce). Each contrast holds the nominal geometry and camera fixed. The kit has standard metal/roughness and normal maps with vertex colour and part of the local occlusion baked in. It omits the game's wet surface response, reflection pass, custom lighting, backgrounds, hit effects and sound. Look at [contact shadows after a seek](skin-light.md) for an example of a renderer error that passed the numerical pose checks.

[glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) · [Khronos skinning tutorial](https://github.khronos.org/glTF-Tutorials/gltfTutorial/gltfTutorial_020_Skins.html) · [Three.js loader](https://threejs.org/docs/pages/GLTFLoader.html) · [Godot skin bindings](https://docs.godotengine.org/en/stable/classes/class_skin.html) · [Blender glTF importer](https://docs.blender.org/manual/en/4.5/addons/import_export/scene_gltf2.html)
