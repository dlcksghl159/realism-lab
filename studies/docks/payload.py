"""Verify this project's single-threaded Godot 4.8 Web pack, without loading scripts."""

from argparse import ArgumentParser
from gzip import decompress
from hashlib import sha256
import json
from pathlib import Path
import re
from struct import unpack_from
import sys

ROOT = Path(__file__).resolve().parents[2]
WEB = ROOT / "docs/harbor"
sys.path.insert(0, str(ROOT / "tools"))
from package_farwater import SOURCE, members, read  # noqa: E402


def entries(data):
    """Read just the unencrypted v4 layout emitted for Farwater. No files are extracted."""
    assert unpack_from("<4s5I", data) == (b"GDPC", 4, 4, 8, 0, 2)
    base, pos = unpack_from("<QQ", data, 24)
    assert 104 <= base < pos < len(data) < 40000000
    end = pos
    count = unpack_from("<I", data, pos)[0]
    pos += 4
    files = {}
    for _ in range(count):
        length = unpack_from("<I", data, pos)[0]
        pos += 4
        assert 0 < length <= 256
        key = data[pos : pos + length].rstrip(b"\0").decode("utf8")
        assert key and key not in files and not key.startswith("/")
        assert "\\" not in key and ":" not in key and ".." not in key.split("/")
        pos += length
        offset, size, flags = unpack_from("<QQ16xI", data, pos)
        pos += 36
        assert flags == 0 and 0 < size and base + offset + size <= end
        files[key] = data[base + offset : base + offset + size]
    assert pos == len(data)
    return files


def verify():
    info = json.loads((WEB / "bundle.json").read_bytes())["pack"]["far.pck"]
    blob = (WEB / "far.pck.gz").read_bytes()
    assert sha256(blob).hexdigest() == info["hash"]
    raw = decompress(blob)
    assert sha256(raw).hexdigest() == info["raw"]
    files = entries(raw)
    expected = {
        ".godot/uid_cache.bin",
        ".godot/global_script_class_cache.cfg",
        "project.binary",
    }
    for member in members():
        if member.endswith((".gdshader", ".json")):
            expected.add(member)
            assert read(member) == files[member]
        elif member.endswith((".gd", ".tscn", ".import")):
            source = member if member.endswith(".import") else member + ".remap"
            paths = re.findall(rb'^path="res://([^"]+)"', files[source], re.M)
            assert len(paths) == 1
            path = paths[0].decode("utf8")
            if member.endswith(".gd"):
                assert path == member + "c"
            elif member.endswith(".import"):
                assert path.startswith(".godot/imported/" + Path(member).stem + "-")
            else:
                assert path.startswith(".godot/exported/") and path.endswith(
                    "-main.scn"
                )
            assert path not in expected
            expected.update((source, path))
    assert set(files) == expected, sorted(set(files) ^ expected)
    for script in ("deck_motor", "bearing", "waypoint"):
        folder = SOURCE if script == "deck_motor" else SOURCE / "src"
        path = script + ".gd"
        assert (folder / path).read_bytes() == (
            ROOT / "skills/realism-lab/scripts" / path
        ).read_bytes()
    print(len(files), "pack entries match the project inventory")
    return files


def scene(blob):
    if blob.startswith(b"RSRC"):
        return blob
    import zstandard

    assert blob.startswith(b"RSCC")
    mode, block, size = unpack_from("<III", blob, 4)
    assert mode == 2 and block == 4096 and 0 < size < 8000000
    count = 1 + size // block
    sizes = unpack_from(f"<{count}I", blob, 16)
    pos = 16 + 4 * count
    out = bytearray()
    decoder = zstandard.ZstdDecompressor()
    for length in sizes:
        out.extend(decoder.decompress(blob[pos : pos + length], max_output_size=block))
        pos += length
    assert len(out) == size and blob[pos:] == b"RSCC"
    return out


def compare(files, rebuilt):
    """Compare content after decoding scenes. Allow only the allocated node_ids values to vary."""
    assert files.keys() == rebuilt.keys()
    changed = ids = 0
    for name, payload in files.items():
        other = rebuilt[name]
        if payload == other:
            continue
        assert name.endswith(".scn"), name
        x, y = scene(payload), scene(other)
        marker = b"node_ids\0\x20\0\0\0"
        assert x.count(marker) == y.count(marker) == 1, name
        i = x.index(marker) + len(marker)
        count = unpack_from("<I", x, i)[0]
        start, end = i + 4, i + 4 + 4 * count
        assert x[end:].startswith(b"\x05\0\0\0\x0b\0\0\0conn_count\0")
        assert x[:start] == y[:start] and x[end:] == y[end:], name
        changed += 1
        ids += count
    print(
        changed,
        "scene files differ on disk.",
        ids,
        "node ID slots excluded after decoding.",
    )


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument(
        "--rebuilt", type=Path, help="Optional fresh far.pck from this project"
    )
    args = parser.parse_args()
    files = verify()
    if args.rebuilt:
        compare(files, entries(args.rebuilt.read_bytes()))
