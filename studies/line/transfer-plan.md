# A locomotive you can take apart

## Question

Can a millimetre-scale mechanism keep its paint and its joints in a different engine? A clean validation report cannot answer either question on its own.

Start with the two sets of [decoded triangles](solids.mjs) used by [The Orchard Line](https://dlcksghl159.github.io/realism-lab/line/). The frame, four drivers, two coupling rods, two piston rods, two crossheads and two connecting rods move as thirteen parts. The browser assembles them with [exact poses](../../web/line/pose.mjs) in millimetres. Ship ordinary glTF nodes with geometry relative to their own pivots in metres. Leave the train stationary. Clockwise and counterclockwise views refer to opposite sides.

## Decisions before building the kit

1. **What to split.** The full engine has 20 distinct pairs of roughness and metalness. Per-part materials would make 75 groups. Compare this direct version to a small data texture with one lookup per pair, shared across all the parts. Keep the same normals and linear vertex colours. Compare per-face factors, file size, actual draw submissions and the output at fixed views. A smaller number of submissions alone does not demonstrate a faster frame. Keep the lookup only if it preserves material boundaries and the exported samples through the chosen import path. Check the reduced engine and a wagon separately.
2. **How often to key.** Export one revolution in one second. Compare 8, 16, 24, 30, 60 and 120 uniform intervals. Include a sparse rotational track in a separate trial. Compare the resulting transforms to the exact mechanism over at least 720 evenly spaced instants, midpoints and the seam. Check more than the pivot. Measure the distance between mating features, moving extrema and the same vertices after applying both transforms. Use the game mesh with its quantization held fixed. The initial target is a maximum sampled point displacement below 0.02 mm, about one quarter of a pixel when 80 mm fills 1000 pixels horizontally with orthographic projection. Check faster native playback by jumping the playhead. A seek should give the same pose.
3. **What to recheck.** Compare readers. Inspect native import defaults, including any new keys or removed keys. Try reversible import options if any profile crosses the budget. Confirm the chosen tracks on the other mesh and a second mechanism with a different wheel radius. If a result depends on a specific version or setting, send the setting with the kit. Supply an editable sample and a diagram of the units and axes.

## Sources and limits

Use the [glTF 2.0 specification](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) for transforms, metres, colour space and the green and blue data channels. Follow the [Khronos animation tutorial](https://github.khronos.org/glTF-Tutorials/gltfTutorial/gltfTutorial_007_Animations.html) for shortest-path rotations. Check with the [validator](https://github.com/KhronosGroup/glTF-Validator), then use the actual readers. Inspect Godot's [import rate](https://docs.godotengine.org/en/stable/classes/class_resourceimporterscene.html), [animation optimizer](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/advanced_import_settings.html) and [loop suffix](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/node_type_customization.html).

The clip represents an engine on a stand. It omits the carriage path, rail slip, controller and gameplay. The material test covers the transferable inputs. The play view adds a custom reflection field, surface variation, moving contact shading and camera effects. The transfer budget measures a change from the game geometry. It cannot certify physical clearances between samples or real manufacturing tolerances.
