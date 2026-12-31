"""Repack the study data into the hand-authored page, preserving its other bytes. MIT."""
from base64 import b64encode
from decimal import Decimal
from hashlib import sha256
import json
from pathlib import Path
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
W = HERE.parent / "windows"
ART = (0, 4, 8, 10, 12, 16, 20, 22)
SLATE = bytes((44, 58, 64, 0))
DIGEST = "1cb6028e04195f23b51e09739326a40d637d231adb5d3323da60dfc200f69d66"


def pack(raw):
    """Lengths from 1 to 128. High bit stands for a run of empty slate pixels."""
    encoded = bytearray()
    start = 0
    while start < len(raw):
        pad = raw[start:start+4] == SLATE
        end = start+4
        while end < len(raw) and end-start < 512 and (raw[end:end+4] == SLATE) == pad:
            end += 4
        encoded.append((end-start)//4-1+128*pad)
        if not pad:
            encoded.extend(raw[start:end])
        start = end
    return b64encode(encoded).decode("ascii")


def gather():
    poses = json.loads((HERE.parent/"studio"/"poses.json").read_bytes(), parse_float=Decimal)
    poses = {p["step"]: p for p in poses if p["action"] == "run"}
    records = {}
    with ZipFile(W/"plates.zip") as z:
        digest = sha256()
        for name in sorted(z.namelist()):
            blob = z.read(name)
            digest.update(blob)
            size, grid, seed, tick = map(int, Path(name).stem.split("-"))
            if tick not in ART:
                continue
            assert len(blob) == 4*size*size
            key = f"{size}.{grid}.{tick}"
            if key not in records:
                dots = []
                for foot in ("near", "far"):
                    x, _, h = poses[tick][foot]
                    c = int(((426+6*x)*size + 192*grid)//768)
                    r = int(((666-6*h)*size)//768)
                    dots.append(r*size+c)
                records[key] = {"dots": sorted(dots)}
            records[key][str(seed)] = pack(blob)
        assert digest.hexdigest() == DIGEST
    assert len(records) == 32
    return {
        "wide": [0, 8, 10, 12, 20, 22],
        "close": [0, 4, 8, 12, 16, 20],
        "art": records,
    }


def main():
    index = HERE/"index.html"
    page = index.read_bytes()
    start = page.index(b'<script type="application/json" id="plates">')
    start = page.index(b">", start)+1
    end = page.index(b"</script>", start)
    payload = json.dumps(gather(), separators=(",", ":")).encode()
    fresh = page[:start] + payload + page[end:]
    for target in (index, HERE.parents[2] / 'docs/step/index.html'):
        if not target.exists() or target.read_bytes() != fresh:
            target.write_bytes(fresh)
    print("Packed 64 lossless plates and 32 sole pairs into", len(payload), "bytes.")


if __name__ == "__main__":
    main()
