# A walk in a second engine

Will a travelling root and a 0.4 s loop agree in Godot and Three.js? A file stores only part of the answer. The importer, local track state and playback call can matter.

Use the selected three [kit files](kit-plan.md). Read them with Three r180 and Godot 4.8 stable, via [GLTFDocument](https://docs.godotengine.org/en/4.8/classes/class_gltfdocument.html) at runtime and [AnimationPlayer.seek](https://docs.godotengine.org/en/4.8/classes/class_animationplayer.html#class-animationplayer-method-seek). Try bake rates 30, 60 and 120. Leave trimming off and remove immutable tracks. Count tracks and keys. Do not assume this changes every curve. The [editor's import options](https://docs.godotengine.org/en/4.8/tutorials/assets_pipeline/importing_3d_scenes/import_configuration.html) have their own effects. This check covers runtime import.

## Readouts

Load a fresh instance for each action. At 240 samples per second including both ends, record world positions for the body centre, head direction, each knee and ankle pivot, the pad centres, toe probes, lid tips, hands and the lift. A tip is an off-axis point fixed to a node. Compare all positions in mm with the first reader at the same instant. Count samples with a discrepancy above 0.01 and 0.1 mm and keep the worst time and marker. Restore the known root motion for in-place walks and check planted pads against the original stance and level floor. Look for a difference in clip lengths over 0.1 ms or a missing action.

Then change directly from the end of Across to the start of Walk on the **same** instance, without a blend or external repositioning. Compare with Walk from a fresh load, including any residual translation at the body. Repeat Wake to Creep to check parts the new clip might leave untouched. Neither test defines the right policy for every game. If a stale transform remains, supply a separate, tested way to start from a known pose. Publish the discrepancy even if the isolated clips agree.

This is numeric agreement on a fixed asset. A hand position cannot validate material import, the result of retargeting, gameplay feel, drawing cost or the behavior of arbitrary glTF files.
