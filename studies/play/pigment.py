"""Sample a paint lattice from a Blender Noise Texture without porting the engine's code.

Run headless in Blender. We measure the gradients in its three-dimensional field,
then cross-check the reconstruction on independent positions inside the volume.
"""

from itertools import product
from pathlib import Path
import bpy
import numpy as np

CACHE = Path(__file__).resolve().parents[2] / ".local" / "bar-play"


def evaluate(points, scale=1.0, detail=0, roughness=0.63):
    """Read Blender's native field on custom mesh points through Geometry Nodes."""
    mesh = bpy.data.meshes.new("Probe")
    obj = bpy.data.objects.new("Sampling grid", mesh)
    bpy.context.scene.collection.objects.link(obj)
    mesh.vertices.add(len(points))
    mesh.vertices.foreach_set("co", np.ascontiguousarray(points, dtype="f").ravel())
    mesh.update()
    graph = bpy.data.node_groups.new("Evaluate", "GeometryNodeTree")
    graph.interface.new_socket(
        name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry"
    )
    graph.interface.new_socket(
        name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry"
    )
    node = graph.nodes.new
    link = graph.links.new
    read = node("NodeGroupInput")
    out = node("NodeGroupOutput")
    coord = node("GeometryNodeInputPosition")
    field = node("ShaderNodeTexNoise")
    field.noise_dimensions = "3D"
    field.inputs["Scale"].default_value = scale
    field.inputs["Detail"].default_value = detail
    field.inputs["Roughness"].default_value = roughness
    write = node("GeometryNodeStoreNamedAttribute")
    write.domain = "POINT"
    write.data_type = "FLOAT"
    write.inputs["Name"].default_value = "fac"
    write.inputs["Selection"].default_value = True
    link(read.outputs["Geometry"], write.inputs["Geometry"])
    link(coord.outputs["Position"], field.inputs["Vector"])
    link(field.outputs["Fac"], write.inputs["Value"])
    link(write.outputs["Geometry"], out.inputs["Geometry"])
    mod = obj.modifiers.new("Evaluate", "NODES")
    mod.node_group = graph
    evaluated = obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
    values = np.empty(len(points), "f")
    evaluated.data.attributes["fac"].data.foreach_get("value", values)
    bpy.data.objects.remove(obj, do_unlink=True)
    bpy.data.meshes.remove(mesh)
    bpy.data.node_groups.remove(graph)
    return values.astype(float)


def gradients(n):
    p = (np.indices((n, n, n))[::-1].reshape(3, -1).T + n // 2) % n - n // 2
    h = 1 / 512
    slopes = np.stack(
        [(evaluate(p + step) - evaluate(p - step)) / (2 * h) for step in np.eye(3) * h],
        axis=-1,
    )
    basis = np.sign(slopes) * np.greater(abs(slopes), 0.1)
    assert (np.sum(abs(basis), axis=1) == 2).all()
    scale = float(np.mean((slopes * basis).sum(axis=1) * 0.5))
    error = float(abs(slopes - scale * basis).max())
    print("MEASURED", scale, error, len(np.unique(basis, axis=0)))
    assert error < 0.001
    return basis.reshape(n, n, n, 3).astype("i1"), scale


def reconstruct(p, table, scale):
    cell = np.floor(p).astype(int)
    local = p - cell
    fade = local**3 * (10 - 15 * local + 6 * local**2)
    result = np.zeros(len(p))
    for corner in product([0, 1], repeat=3):
        i, j, k = ((cell + corner) % len(table)).T
        projection = ((local - corner) * table[k, j, i]).sum(axis=1)
        weight = np.where(corner, fade, 1 - fade).prod(axis=1)
        result += projection * weight
    return 0.5 + result * scale


def main():
    n = 64
    field, gain = gradients(n)
    points = (
        np.random.default_rng(1108).uniform(-31.999, 30.999, (60000, 3)).astype("f")
    )
    expected = evaluate(points)
    actual = reconstruct(points.astype(float), field, gain)
    error = abs(expected - actual)
    print("VOLUME", error.mean(), error.max(), expected.std())
    assert error.max() < 0.0002
    test = points / 1024
    sample = evaluate(test, 39, 6, 0.63)
    bands = np.stack(
        [reconstruct(test.astype(float) * 39 * (2**i), field, gain) for i in range(7)]
    )
    for layers in [1, 2, 3, 4, 7]:
        weights = 0.63 ** np.arange(layers)
        trial = np.average(bands[:layers], axis=0, weights=weights)
        limit = np.max(abs(test), axis=1) * 39 * 2 ** (layers - 1) < 31
        delta = abs(trial - sample)
        print(
            "LAYERS",
            layers,
            delta.mean(),
            limit.sum(),
            delta[limit].mean(),
            trial.std(),
            sample.std(),
        )
        if layers == 7:
            assert limit.sum() > 500 and delta[limit].max() < 0.0002
    vectors, codes = np.unique(field.reshape(-1, 3), axis=0, return_inverse=True)
    assert len(vectors) == 12
    slots = codes.reshape(-1, 2)
    packed = (slots[:, 0] + 16 * slots[:, 1]).astype("u1")
    (CACHE / "pigment.bin").write_bytes(vectors.tobytes() + packed.tobytes())


if __name__ == "__main__":
    main()
