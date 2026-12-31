"""Intersect the recorded triangles with a plane through the wrist, y' = z' / 5."""


def contours(geom, wrist):
    # The horizontal axis is X. Keep actual Z values here, correcting scale when plotting.
    vertices, faces = geom
    height = [(y - wrist[1]) - (z - wrist[2]) / 5 for _, y, z in vertices]
    # These meshes have no vertex exactly in the plane.
    assert all(height)
    points, links = {}, {}
    for face in faces:
        segment = []
        for a, b in zip(face, face[1:] + face[:1]):
            if (height[a] < 0) == (height[b] < 0):
                continue
            edge = tuple(sorted((a, b)))
            if edge not in points:
                t = height[a] / (height[a] - height[b])
                points[edge] = [
                    round(vertices[a][i] * (1 - t) + vertices[b][i] * t, 6) for i in (0, 2)
                ]
            segment.append(edge)
        if segment:
            a, b = segment
            links.setdefault(a, set()).add(b)
            links.setdefault(b, set()).add(a)
    while links:
        start = next((i for i, v in links.items() if len(v) == 1), next(iter(links)))
        key = start
        curve = [points[start]]
        while key in links:
            other = min(links[key])
            for a, b in ((key, other), (other, key)):
                links[a].remove(b)
                if not links[a]:
                    del links[a]
            curve.append(points[other])
            key = other
        yield curve


def intersections(section):
    """Return strict crossings between the garment and the named surfaces in the slice."""

    def diff(a, b):
        return a[0] - b[0], a[1] - b[1]

    def cross(a, b):
        return a[0] * b[1] - a[1] * b[0]

    for name, first in section:
        if name not in ("Sleeve", "Cuff", "Slip stitch"):
            continue
        for other, second in section:
            if other not in (
                "Hazelnut",
                "Last",
                "Cloth",
                "Muzzle Near",
                "Muzzle Far",
                "Velvet nose",
            ):
                continue
            for p, q in zip(first, first[1:]):
                u = diff(q, p)
                for a, b in zip(second, second[1:]):
                    v = diff(b, a)
                    det = cross(u, v)
                    if det:
                        t = cross(diff(a, p), v) / det
                        s = cross(diff(a, p), u) / det
                        if 0 < t < 1 and 0 < s < 1:
                            yield name, other, (p[0] + t * u[0], p[1] + t * u[1])
