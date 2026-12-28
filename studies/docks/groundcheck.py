"""Compare the exported terrain to a local elevation window, using barycentric probes."""

from math import cos, sin, tau
from struct import unpack_from
from hashlib import sha256

import horizon

SURVEY = horizon.HERE.parents[1] / ".local/docks/survey.npy"


def source(path):
    data = path.read_bytes()
    assert data[:8] == b"\x93NUMPY\x01\x00"
    head = 10 + int.from_bytes(data[8:10], "little")
    buf = memoryview(data)[head:]
    assert (
        sha256(buf).hexdigest()
        == "fd836492748c0e8fb09fd8350f441bdd11cb36c3cbce3db94045d06656c272e2"
    )

    def sample(x, z):
        u = 1881 + x / (6.81 * 0.36)
        v = 1575 + z / (10.30 * 0.36)
        i, j = int(u), int(v)
        assert 0 <= i < 3071 and 0 <= j < 3071
        offset = 4 * (3072 * j + i)
        a, b = unpack_from("<ff", buf, offset)
        c, d = unpack_from("<ff", buf, offset + 12288)
        top = a + (b - a) * (u - i)
        bottom = c + (d - c) * (u - i)
        return 0.45 * (top + (bottom - top) * (v - j) - 367.059) - 1.10

    return sample


def hit(x, z, a, b, c):
    ux, uz = b[0] - a[0], b[2] - a[2]
    vx, vz = c[0] - a[0], c[2] - a[2]
    bx, bz = x - a[0], z - a[2]
    det = ux * vz - uz * vx
    assert det < 0
    u = (bx * vz - bz * vx) / det
    v = (ux * bz - uz * bx) / det
    if u < 0 or v < 0 or u + v > 1:
        return None
    return a[1] * (1 - u - v) + b[1] * u + c[1] * v


def verify(surface):
    ground = source(SURVEY)
    vertices, _ = horizon.mesh()
    gain = []
    for col in range(1024):
        theta = tau * (col + 0.371) / 1024
        i = col // 2
        for j in range(192):
            r = 280 * 0.36 * (7500 / 280) ** ((j + 0.5) / 192)
            x, z = r * sin(theta), -r * cos(theta)
            while True:
                a, b = vertices[i : i + 2]
                c, d = vertices[i + 513 : i + 515]
                h = hit(x, z, a, b, c)
                if h is None:
                    h = hit(x, z, c, b, d)
                if h is not None:
                    break
                i += 513
                assert i < 64 * 513
            gain.append(h - ground(x, z) - surface[j][col])
    return horizon.report(gain)


if __name__ == "__main__":
    print(
        "GLB surface residual difference in metres",
        verify(horizon.load()["crest_face"]),
    )
