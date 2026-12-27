"""Give the two cap polygons smooth shading while retaining their sharp rims."""

import hashlib
import struct


def split_rim(lens):
    mesh = lens.data
    assert mesh.name and mesh.users == 1
    caps = [p.index for p in mesh.polygons if not p.use_smooth]
    assert len(caps) == 2 and all(len(mesh.polygons[k].vertices) == 96 for k in caps)

    def triangles():
        mesh.calc_loop_triangles()
        data = b"".join(struct.pack("<fff", *v.co) for v in mesh.vertices)
        data += b"".join(struct.pack("<III", *t.vertices) for t in mesh.loop_triangles)
        return hashlib.sha256(data).hexdigest()

    def values():
        return [n.vector.copy() for n in mesh.corner_normals]

    before = values()
    original = triangles()
    rim = {tuple(key) for k in caps for key in mesh.polygons[k].edge_keys}
    assert len(rim) == 192
    for edge in mesh.edges:
        if tuple(edge.key) in rim:
            edge.use_edge_sharp = True
    for k in caps:
        mesh.polygons[k].use_smooth = True
    mesh.update()
    after = values()
    delta = max((a - b).length for a, b in zip(before, after))
    assert len(before) == len(after) == len(mesh.loops) and triangles() == original
    assert delta <= 0.0002 and all(f.use_smooth for f in mesh.polygons), delta
    return dict(triangles=original, caps=caps, rim=len(rim), corners=len(before), max_delta=delta)
