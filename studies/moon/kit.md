# Moonwinder · The character kit

A wind-up beetle with a watch in its back. Start with **Character/Table.glb** and play **Wake** once. For movement try **Walk** with a moving parent. For a complete turn and stop play **Across** with a stationary parent.

These original files are optional. They do not need an agent or an installed skill. You can inspect the [procedural model source](https://github.com/dlcksghl159/realism-lab/tree/main/studies/moon), [see the clockwork](https://dlcksghl159.github.io/realism-lab/media/moon/hinge.mp4) or [read the import measurements](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/ports.md).

## Size and orientation

| File | Triangles | Use it for |
| --- | ---: | --- |
| Character/Field.glb | 33,524 | Smaller on-screen movement |
| Character/Table.glb | 102,516 | Tabletop camera |
| Character/Macro.glb | 199,752 | Inspecting joints, inlay and the open movement |

The files contain the same four actions. Native glTF metres, Y up, forward −Z, about 53 mm long before feelers. Use the original scale to check clearance. Scale movement with the model. The feet land on Y = 0. These are separate rigid meshes under a common root. Each shin is parented to the upper link and each shoe to the shin. Keep vertex colors in linear space. Use a viewer with physically based shading and an environment to see reflections. Clear coat and iridescence are optional glTF material extensions. The plain material fallback can look different.

| Action | Duration | How to drive it |
| --- | ---: | --- |
| Across | 3.2 s | Includes root movement, turns and a stop. Use once. |
| Walk | 0.4 s | Repeat in place. Move the parent at 0.12 m/s along −Z. |
| Creep | 0.4 s | Repeat in place at 0.06 m/s along −Z. |
| Wake | 3 s | Hold the body still. The covers lift, swing out and close. |

Each in-place clip contains four cycles. Travel 48 mm per Walk or 24 mm per Creep. Set looping on the destination player. Match velocity to playback speed and avoid applying a second root displacement. Check the transition when turning or stopping. For a live turn and contacts on your own level see the [step planner](https://github.com/dlcksghl159/realism-lab/blob/main/skills/realism-lab/references/stride.md).

## Import notes

In Godot 4.8 use a 120 Hz bake for these clips. The display can run at a different rate. Our measurements used runtime import and a clean instance per action. On an existing actor, restore the model's starting transforms for a hard restart. A new action may omit a track moved by a prior one. Keep the model under a separate owner for gameplay movement. In this kit `Godot/rigid_player.gd` includes an optional helper for trusted local models.

```gdscript
const Rigid = preload("res://Godot/rigid_player.gd")
var motion

func load_beetle(asset_path: String):
    var model := Rigid.from_file(asset_path, 120.0)
    if model == null:
        return
    add_child(model)
    var player: AnimationPlayer = model.find_children("*", "AnimationPlayer", true, false)[0]
    motion = Rigid.new(model, player)
    motion.restart("Wake")
```

Retain the local GLB for runtime loading. For an editor-imported model, instantiate the packed scene and pass it and its animation player to the helper before any playback. Use `restart` only for deliberate cuts. Preserve motion on the owning actor if it should carry into the next action.

## Deliberate failure cases

Use the three budget levels numbered 0, 1 and 2 inside **Tests** as isolated regression fixtures. These files have one one-second opening action each. They use separate rigid siblings and the original rest pose. **Sweep is intentionally broken.** In the recorded Blender check both endpoints clear a leg but the shell crosses a knee between them. Open has the fitted lift and swing. Ease has eased timing. Use the included `Tests/pairs.json` with the [Blender probe](https://github.com/dlcksghl159/realism-lab/blob/main/skills/realism-lab/references/clearance.md). The post pairs should intersect. Other groups should clear on the fitted tests. Keep these fixtures out of the playable character folder.

`Reports` includes the expected outcomes and hashes. `SHA256SUMS` covers the other files in the kit. Rerun clearance and marker tests in your own engine after retargeting or compression.

## Credit

Original character, animation, comparison material, measurements and this guide by Realism Lab contributors. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Suggested credit for an adaptation is “Moonwinder by Realism Lab contributors, https://github.com/dlcksghl159/realism-lab, CC BY 4.0”. Add what changed. The optional GDScript uses MIT, included in `Godot/LICENSE.txt`.
