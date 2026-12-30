# Separate rigid motion from shape change

A hinged wing, a swinging bag or a bending boot can use most of a [morph budget](morphs.md) describing a turn. Follow the moving part with a local frame first. Spend the targets on whatever still changes inside that frame. Try an existing bone before fitting new ones. If the geometry is rigid, a transform track may be enough.

## Diagnose with two clocks

1. Pick the closest playable camera. Mark a tip, a contact, a silhouette and a lit patch. Set a maximum distance error, a screen-space limit and an angle limit for the highlight. Small average errors can coexist with an upside-down patch or a single frame of contact loss.
2. Take snapshots in the parent space. Preserve vertex order across time, including seam duplicates. Keep the same units across pieces. Reserve times between the snapshots, a startup and a reversal. Use consistent time units throughout.
3. Learn on the first set. **Solve again for the scores at the reserved times with the basis fixed.** This gives the representation a chance to show what it can describe. Then sample the exported animation at those same times. The player only gets the second result.
4. If the reserved shapes fit but the animation misses, check the timing, transform interpolation and import sample rate before adding shapes. If both miss, inspect the rigid frame, the groups, shape count and topology. Break position, orientation, visibility, normal and material errors out separately.

## Try it offline

[carrier.py](../scripts/carrier.py) takes NumPy arrays of shape `(samples, vertices, 3)`. This small example has one rigid turn and a changing width. Run from the skill folder with NumPy installed. Use a few hundred training snapshots for a first pass. Avoid allocating a dense frame cache for an entire level.

```python
import numpy as np
from scripts.carrier import learn

def panel(t):
    # Four corners in local coordinates. One changing length.
    p = np.tile([[-1., -1, 0], [1., -1, 0], [1., 1, 0], [-1., 1, 0]], (len(t), 1, 1))
    p[:, :, 0] *= 1 + 0.28 * np.sin(t[:, None] * 3)
    c, s = np.cos(t), np.sin(t)
    axis = np.zeros_like(t)
    q = np.array([[c, axis, -s], [axis, axis+1, axis], [s, axis, c]]).transpose(2, 0, 1)
    return p @ q, np.tile([0., 0., 1.], (len(t), 4, 1)) @ q

keys = np.linspace(0, 2, 31)
model = learn(*panel(keys), budget=4, normal_scale=0.2)
original, normals = panel((keys[1:] + keys[:-1]) / 2)
scores, centers, rotations = model.project(original, normals)
p, n = model.recover(scores, centers, rotations)
miss = np.linalg.norm(p - original, axis=-1)
print(miss.max(), np.sum((n * normals).sum(-1) < 0))
assert miss.max() < 1e-7
```

The first alignment takes every part into the corresponding part of a chosen `anchor` sample. It finds a proper rotation by least squares using centered positions and scaled unit normals. Think of `normal_scale` as a length. At a 60° error, two unit directions differ by a vector of length one. The fit then charges the same squared cost as a position error of that length scale. Choose it with the lighting and the working units in mind.

The helper fits the leading principal components of the residual motion across all groups together. Use one integer group per vertex, such as `groups=part_id`. Labels are remapped in sorted order. Each part has a translation and rotation, with **one shared score vector per time**. It uses a single rigid assignment per vertex. Strongly blended elbows, sliding topology and cloth tearing need different models. If a thin group has an ambiguous rotation, widen it or provide the transform from the original rig.

Try `passes=3` or more to update the alignment against the last reconstruction. With `focus` set to a positive distance, later passes emphasize time rows and vertices whose peak residual exceeded that distance. This heuristic can increase the average error, create jumps or move a highlight. Compare one pass against several on held-out poses. Inspect a fast angle change even when the maximum point error improves.

## Store an animation

- Project the full **export** clock. Pack all these scores together with `base, deltas, weights = model.pack(scores, anchor=0)`. Use a representative sample for the packing anchor. Preserve this same mapping across clips using the same mesh. Packed weights range independently from zero to one. Their sum may exceed one.
- A single rigid frame can use a mesh node. With several parts, bind each vertex to the correct joint with unit weight. An inverse bind must take the stored point into that joint's local frame. Check the [joint and mesh spaces](skin.md). A separate frame per small piece can save morph targets while increasing the file size, animation evaluation cost or draw count.
- With `v` a vertex and `g = model.groups[v]`, compute `a = base[:, v] + sum(w * d[:, v] for w, d in zip(row, deltas))`. Apply `centers[i, g] + rotations[i, g] @ a[0]` for position. Rotate `a[1]` and normalize the final direction. The packer scales the base normal and all normal deltas at that vertex by the same positive factor. Check readers that normalize every target individually or regenerate normals.
- Check zero weights, default weights, the largest turn, a reverse seek, crossing the seam and a real engine import. Blend rotations by the intended shortest arc and [preserve any deliberate long turn](linear.md). Measure loaded bytes and active targets in that renderer. A file validator can check encoding without evaluating a pose.

In the [Reedlight wing study](https://github.com/dlcksghl159/realism-lab/tree/main/studies/reed/transfer), solving the left wing's 16 scores at the intermediate poses missed by at most 0.27 mm. Linearly interpolating 120 Hz scores missed by over 7 mm, even with an exact rigid frame on both sides. The figures apply to this authored 16 Hz flight. See [the glTF morph and skin rules](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#morph-targets) when budgeting position and normal attributes.

## The outline matches but the highlight moves

Record the same screen point, vertex ID and incident corner in two readers. First compare world positions, then the **direction** at that corner. If the base and each target are unit normals, a weighted sum can still have a very different direction after normalizing intermediate results. Test a pair of simultaneous changes, a reverse seek, the all-zero state and the actual rest pose. Watch the back of a folded surface and the moment it turns toward the light.

If the file and CPU agree, check the vertex shader directly. On a diagnostic copy, run the same morph and normal code and overwrite the final clip position with one point per vertex at a unique pixel center. Use a non-indexed draw, disable depth and blending and record world position and direction in separate float attachments. Mark written pixels and reject any missing ones. Freeze just the deforming part's normals. Verify that every position stays fixed. Compare the sampled directions and the lit image separately. See the [WebGL readback and control](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/transfer/viewer.md#did-the-wing-actually-get-there). Keep synchronous readback out of gameplay.

In Blender 4.5 the [Set Mesh Normal node](https://docs.blender.org/manual/en/4.5/modeling/geometry_nodes/mesh/write/set_mesh_normal.html) can store free directions on points. For an editable single-user mesh with relative shape keys, try [normal_field.py](../scripts/normal_field.py) on a copy. Pass arrays of V × 3 vectors in **Blender object space**. Scale position units appropriately. Transform normals using the inverse transpose of the basis change. Use the same per-vertex scale for the rest direction and its deltas. A delta may have any length. Normalize the final sum once.

```python
# Inside Blender with the skill scripts folder on sys.path.
from normal_field import install

modifier = install(fin, basis_xyz, unit_normals, {
    "Fold": normal_change_on_fold,
    "Twist": normal_change_on_twist,
})
```

- Each key in the mapping must move relative to the basis with no group mask. Leave out targets that have no normal change. Keep the keys enabled. Use the node editor to see the terms. Each driver reads a single key value. The tool adds attributes, a node group and one modifier. Save a new file, close it and test again.
- Supply one correct normal per vertex, split at hard edges before fitting. A position check cannot distinguish coincident vertices at a seam. Compare source IDs, UVs, winding and the attribute domain. Skip this example for skinned meshes, split corner directions on shared points, changing topology or an existing modifier stack. Check for a sum near zero anywhere in the clip. A singular direction needs an authored path.
- In the [kingfisher transfer](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/transfer/studio.md), the left wing's 95th percentile error on the Blender sample fell from 115.78° to 0.40°. The silhouette stayed put. The import also exposed a smooth strip needing a separate material decision. Always review the final lit image.

## A moving prop in Godot

First test a regular import. Check one fast turn twice at different bake rates. Watch a hard visibility cut a frame before and after its key. Compare vertex position and shading direction separately. If the native pipeline looks right on the target hardware, keep it.

For a diagnostic copy or a single close subject, try [morph_clip.gd](../scripts/morph_clip.gd). It plays the source samples on an isolated node hierarchy. There is no AnimationPlayer on this copy. Keep the scene alive and call `clock.seek(seconds)` from your own clock. Negative times hold the first sample. Times past a channel's last key hold that key. A backward seek to the same time reads the same pose. Looping, events, sound and gameplay belong to the caller.

```gdscript
const MorphClip = preload("res://scripts/morph_clip.gd")

func read_motion(parent: Node3D, path: String, pairs := false):
    var doc := GLTFDocument.new()
    var state := GLTFState.new()
    state.create_animations = false
    state.set_handle_binary_image(3) # Embed the trusted GLB's images uncompressed.
    if doc.append_from_file(path, state) != OK:
        return null
    var stage := doc.generate_scene(state, 30, false, false)
    if not stage:
        return null
    var clock = MorphClip.bind_clip(state, stage, pairs)
    if not clock:
        stage.free()
        return null
    parent.add_child(stage)
    return clock
```

Use a trusted, validated GLB with a fresh, unchanged scene. Use meters, a named tree under the scene root, positive uniform scales, local translation, rotation and scale, tightly packed float channels, LINEAR or STEP and one clip at a time. For each morph mesh supply a weights channel, one triangle surface and matching `extras.targetNames`. The tool assumes the source and imported vertices correspond. Skip skins, retargeting, matrices, cubic curves, sparse data and material animation. It rejects many mismatches and cannot validate arbitrary files.

1. Try the default `pairs = false` first. Compare the native and direct clocks. Look just before a late key as well as on the key. A key search with a tolerance can take the next segment early. A short interval then amplifies the difference. Test an early and a late copy of one movement.
2. Only try `pairs = true` if the direction is still wrong. Use standard materials without normal maps, a unit base normal, no tangent deltas, the same vertex order, additive changes up to length two and no singular final sum. Check the imported shape names, source positions and directions. Try signed weights in the actual renderer.
3. Each affected shape now has a second shape on this instance. The two have unit normals whose difference is the requested delta. Applying weights `w` and `−w` cancels their shared part. The partner stays at the rest position. Tiny weights can still fall below a renderer cutoff. Check culling, first load, memory and frame time on your target. Keep these meshes and this clock together.
4. Inspect one difficult pose and one ordinary pose with the same materials. Try the [synchronized Godot project](https://github.com/dlcksghl159/realism-lab/tree/main/studies/reed/transfer/desk) on the example bird or compare [the Godot measurements](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/transfer/godot.md). In a crowd, for a skeleton or for animation blending, fix the export or use the project's native animation tools. This example gives one caller exclusive control of one prop.
