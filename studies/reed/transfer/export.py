"""Rebuild the two animated characters. Internally mm, file in meters."""

from argparse import ArgumentParser
from pathlib import Path

import numpy as np
from scipy.spatial.transform import Rotation

from binary import Document
from fitting import Cache
from plumes import plumage


def bind(doc, src, part, node, parent, rig):
    # At bind, restore a coherent folded model in trunk space. The inverse
    # binds cancel this exactly before applying the animated joint transforms.
    wing = part in ["left", "right"]
    offset = src.parts[part]["offset"]
    name = src.parts[part]["name"]
    q, c, t = rig["q"], (rig["c"] + offset) * 0.001, rig["t"]
    start = q[0] if wing else np.repeat(np.eye(3)[None], 3, axis=0)
    center = c[0] if wing else np.zeros((3, 3))
    joints = []
    inverse = []
    for i in range(q.shape[1]):
        rot = Rotation.from_matrix(q[:, i]).as_quat()
        joint = doc.node(
            name + " " + str(i + 1).zfill(2),
            parent,
            translation=c[0, i].tolist(),
            rotation=rot[0].tolist(),
        )
        doc.track(joint, "translation", t, c[:, i])
        doc.track(joint, "rotation", t, rot)
        joints.append(joint)
        M = np.eye(4)
        M[:3, :3] = start[i].T
        M[:3, 3] = -start[i].T @ center[i]
        inverse.append(M.T)
    doc.g["nodes"][node]["skin"] = doc.add(
        "skins",
        {
            "name": name,
            "joints": joints,
            "skeleton": parent,
            "inverseBindMatrices": doc.accessor(inverse, 16),
        },
    )
    v = src.parts[part]["count"]
    index = np.zeros((v, 4), dtype="uint8")
    weights = np.zeros((v, 4), dtype="f")
    if wing:
        ids = rig["group"]
        index[:, 0] = ids
        weights[:, 0] = 1
        q0 = start[ids]
        rig["b"] = np.einsum("vij,cvj->cvi", q0, rig["b"])
        rig["b"][0] += 1000 * center[ids]
        rig["d"] = np.einsum("vij,kcvj->kcvi", q0, rig["d"])
    else:
        w = rig["wt"]
        for i in range(len(joints)):
            index[w[:, i] > 0, i] = i
            weights[:, i] = w[:, i]
        np.testing.assert_allclose(weights.sum(1), 1, atol=1e-6)
    return index, weights


def mesh(doc, src, key, node, rig, skin):
    part = src.parts[key]
    labels, colors, uv = plumage(src, key)
    tri = src.attr(key, "indices", 3)
    p = src.attr(key, "position")
    n = src.attr(key, "normal")
    if key in ("head", "body", "legs"):
        face = np.cross(p[tri[:, 1]] - p[tri[:, 0]], p[tri[:, 2]] - p[tri[:, 0]])
        reverse = (face * n[tri].sum(1)).sum(1) < 0
        tri[reverse] = tri[reverse][:, [0, 2, 1]]
    out = {"name": part["name"], "primitives": []}
    if rig:
        if rig["b"].ndim == 2:
            p = rig["b"]
            dpos = rig["d"]
            dnorm = None
        else:
            p, n = rig["b"]
            dpos, dnorm = rig["d"][:, 0], rig["d"][:, 1]
        out["weights"] = rig["w"][0].tolist()
        out["extras"] = {
            "targetNames": ["Pass " + str(i + 1).zfill(2) for i in range(len(dpos))]
        }
        doc.track(node, "weights", rig["t"], rig["w"], key == "blink")
    assert np.all(labels[tri] == labels[tri[:, :1]])
    for material in np.unique(labels):
        select = labels == material
        ids = np.flatnonzero(select)
        remap = np.full(len(labels), -1, dtype=int)
        remap[ids] = np.arange(len(ids))
        indices = remap[tri[select[tri[:, 0]]]]
        assert indices.min() == 0 and indices.max() == len(ids) - 1

        def field(data, width=3, component=5126, **params):
            return doc.accessor(data[ids], width, component, target=34962, **params)

        attrs = {
            "POSITION": field(p * 0.001, bounds=True),
            "NORMAL": field(n),
            "COLOR_0": field(colors, 4, 5123, normalized=True),
        }
        if material in ["Plumage", "Iris", "Bill"]:
            attrs["TEXCOORD_0"] = field(uv, 2)
        if skin:
            attrs["JOINTS_0"] = field(skin[0], 4, 5121)
            attrs["WEIGHTS_0"] = field(skin[1], 4)
        primitive = {
            "attributes": attrs,
            "indices": doc.accessor(
                indices, component=5125 if len(ids) >= 65535 else 5123, target=34963
            ),
            "material": doc.material(material),
        }
        if rig:
            targets = []
            for j, d in enumerate(dpos):
                delta = {"POSITION": field(d * 0.001, bounds=True)}
                if dnorm is not None:
                    delta["NORMAL"] = field(dnorm[j])
                targets.append(delta)
            primitive["targets"] = targets
        out["primitives"].append(primitive)
    doc.g["nodes"][node]["mesh"] = doc.add("meshes", out)


def animate(src, key):
    if key == "tail":
        p = src.attr(key, "position").astype(float)
        z = p[:, 2]
        amount = src.attr(key, "uv")[:, 1]
        delta = (
            np.stack([-0.018 * z * z, 0.023 * z * z, 1.39 * z], axis=1)
            * amount[:, None]
        )
        return dict(b=p, d=delta[None], t=src.t, w=src.frame[:, 15:16])
    if key == "blink":
        a = dict(np.load(src.root.parent / "blink.npz"))
        times, column = np.asarray(src.data["lid"]).T
        a.update(t=times, w=a["w"][column.astype(int)])
        return a
    return None


def export(folder, path, variant):
    src = Cache(folder / "bake")
    doc = Document()
    g = doc.g
    g["extras"] = {
        "model": variant,
        "units": "meters",
        "up": "+Y",
        "bill": "-X",
        "perch": [0, 0, 0],
        "eye": [v * 0.001 for v in src.data["eye"]],
        "billTip": [v * 0.001 for v in src.data["bill"]],
        "markersLocalTo": "Head",
    }
    # Skinned mesh nodes are roots. Only the joints inherit the trunk motion.
    body = doc.node(
        "Alcedo",
        translation=(src.frame[0, :3] * 0.001).tolist(),
        rotation=src.frame[0, 3:7].tolist(),
    )
    doc.track(body, "translation", src.t, src.frame[:, :3] * 0.001)
    doc.track(body, "rotation", src.t, src.frame[:, 3:7])
    head = None
    for key in ["head", "body", "tail", "left", "right", "legs", "blink"]:
        name = src.parts[key]["name"]
        skin = None
        grouped = key in ["left", "right", "legs"]
        rig = (
            dict(np.load(folder / (variant + "-" + key + ".npz")))
            if grouped
            else animate(src, key)
        )
        if grouped and variant == "joint":
            node = doc.node(name)
            g["scenes"][0]["nodes"].append(node)
            skin = bind(doc, src, key, node, body, rig)
        else:
            loc = np.array(src.parts[key]["offset"]) * 0.001
            node = doc.node(
                name, head if key == "blink" else body, translation=loc.tolist()
            )
            item = g["nodes"][node]
            if key in ["left", "right"]:
                p = loc + rig["c"][:, 0] * 0.001
                item["translation"] = p[0].tolist()
                doc.track(node, "translation", rig["t"], p)
                rotation = Rotation.from_matrix(rig["q"][:, 0]).as_quat()
                item["rotation"] = rotation[0].tolist()
                doc.track(node, "rotation", rig["t"], rotation)
            if key in ("head", "tail"):
                if key == "head":
                    head = node
                rot = src.frame[:, 7:11] if key == "head" else src.frame[:, 11:15]
                item["rotation"] = rot[0].tolist()
                doc.track(node, "rotation", src.t, rot)
            if key == "blink":
                scale = np.where(np.asarray(src.data["lid"])[:, 1] > 0, 1.0, 0.001)
                item["scale"] = [scale[0]] * 3
                doc.track(
                    node, "scale", rig["t"], np.repeat(scale[:, None], 3, axis=1), True
                )
        mesh(doc, src, key, node, rig, skin)
    doc.write(path)


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("folder", type=Path)
    p.add_argument("variant", choices=["joint", "solo"])
    p.add_argument("out", type=Path)
    cli = p.parse_args()
    export(cli.folder, cli.out, cli.variant)
