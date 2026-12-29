# A game character outside its renderer

The [film](../film/) and the [game](https://dlcksghl159.github.io/realism-lab/reed/) share a procedural character. Exporting a single frame loses the wingbeats. Saving the JavaScript shader as text does not give another game a working material. Try a portable glTF 2.0 binary using core features. Keep derivatives of this project separate from photographic references. The goal is a useful asset and a reproducible example of diagnosing what changes in transit.

## A shape budget for an articulated wing

Each wing has 2,995 vertices with a stable order. The largest motion is rotation while the feathers are also twisting and spreading. The previous [pouring study](../../tea/kit.md) worked with position targets. Here, missing the direction of a feather can change a moving highlight even when its tip looks right.

- Use the [glTF morph target recommendation](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#morph-targets) as a compatibility target. Try four directions for both positions and normals in each draw. Measure smaller and larger counts. Compare [the earlier greedy approach](../../../skills/realism-lab/scripts/morphs.mjs) and a least-squares subspace. Separate approximation on stored poses from failure to describe the time between them.
- Compare a fixed parent frame, the known shoulder rotation and a rigid registration of the point cloud. First measure one intact wing, then check its partner. If necessary, split the wing along feather boundaries or use a skin. A shape can be accurate at the far tip while something folds through the leading edge. Keep the same physical units, source times and groups in each comparison. Distinguish the shape error assuming an exact carrier transform from loss incurred by interpolating that transform.
- Use source times covering 7.4 to 10.0 s of the 11.2 s loop. The fold starts near 7.45 and settles around 9.9. First fit at 120 samples/s, with different poses halfway between for checking. These should cover the first opening, the dive, the return, the last few flaps and the landing. Test the exported tracks at new times. Before looking at the results, try a 1 mm maximum wing-position miss, 0.1 mm RMS and 6° at the 95th percentile of normal errors. They are working targets. Inspect high-speed motion and actual projections at play size.
- Inspect zero weights, defaults and a closed and open frame. An animated weight range does not tell you what normals a reader computes on the all-zero shape. Count flips, degenerate triangles and distance to the body near a fold. Do not erase original degeneracies from the accounting.
- For the feet measure both endpoints and the path near contact with the perch. Check the eye, bill, tail and orientation over a loop. A changing draw range at the eyelid will need a different representation or an explicit omission.

## Verify the file, reader and image separately

Run the Khronos validator. Read actual imported positions, normals, transform and timing from native tools. Include an unhelpful import or resampling setting if we can reproduce one. Check both position color and material alpha. Capture an image with a standard viewer and inspect a still at game size as well as a close-up. Compare draw count, target count, key density, bytes and scope of the missing effects. Keep the custom game material accessible for comparison. A reader that ignores vertex color or reorders a face can pass a binary validation check.

### Reading

- [Sattler, Sarlette and Klein](https://cg.cs.uni-bonn.de/backend/v2/files/publications/sattler-2005-simple/pdf/sattler_2005_compression_447ffece44.pdf) describe grouping vertices with related animation for compression. We have an authored hierarchy and can test natural groups before introducing clustering.
- [Skinning decomposition notes](https://skinning.org/decomposition-methods.pdf) discuss representing examples with joints and weights. Rigid registration of a piece is useful even when a practical fit still needs a deforming residual.
- [Khronos animation tutorial](https://github.khronos.org/glTF-Tutorials/gltfTutorial/gltfTutorial_017_SimpleMorphTarget.html), [Godot's import settings](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_3d_scenes/import_configuration.html) and [Blender's glTF manual](https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html) motivate checking the actual result after transfer.
