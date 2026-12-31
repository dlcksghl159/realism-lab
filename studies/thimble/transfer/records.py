"""Re-tabulate Thimble's captures. The only non-standard reader is in probe.gd."""
from pathlib import Path
import gzip
import hashlib
import json
import math
import struct

HERE = Path(__file__).resolve().parent
VERSIONS = ["4.4.1", "4.5.2", "4.6.3", "4.7.2", "4.8"]
FILES = ["sparse", "feet", "upper", "both", "cover-run", "launch", "Thimble"]
EDITOR = ["default", "plain30", "default60", "plain60", "fine60", "tight60",
          "partial", "given", "given_all"]
STEPS = 24
KEYS = "joint head tip near far nearBack farBack nearToward farToward chest".split()
LIMIT = 0.05
READING = struct.Struct("<32f")
FIELDS = ("version route file Hz remove method action tracks keys bad_fresh bad_after "
          "diff_after at_from at_to max_mm vs_fresh_mm " + " ".join(KEYS) + " ankleNear ankleFar").split()


def fixture(path):
    """For this writer only. Inspect actual target paths, times and values."""
    contents = path.read_bytes()
    magic, v, size, n, label = struct.unpack_from("<4sIII4s", contents)
    if (magic, v, size, label) != (b"glTF", 2, len(contents), b"JSON"):
        raise ValueError("Not a study GLB")
    info = json.loads(contents[20:20+n])
    payload = contents[28+n:]
    if struct.unpack_from("<I4s", contents, 20+n) != (len(payload), b"BIN\0"):
        raise ValueError("Buffer length")
    digest = lambda b: hashlib.sha256(b).hexdigest()

    def get(key):
        a = info["accessors"][key]
        buf = info["bufferViews"][a["bufferView"]]
        start = buf["byteOffset"]
        return payload[start:start + buf["byteLength"]]

    def action(clip):
        data = {}
        for c in clip["channels"]:
            sampler, target = clip["samplers"][c["sampler"]], c["target"]
            obj = info["nodes"][target["node"]]["name"]
            if sampler["interpolation"] != "LINEAR":
                raise ValueError(obj)
            entry = obj + "." + target["path"]
            if entry in data:
                raise ValueError(entry)
            data[entry] = digest(get(sampler["input"]) + get(sampler["output"]))
        return data

    body = hashlib.sha256()
    for mesh in info["meshes"]:
        for piece in mesh["primitives"]:
            for key in (piece["indices"], piece["attributes"]["POSITION"], piece["attributes"]["NORMAL"]):
                body.update(get(key))
    pose = [(n["name"], n["translation"], n["rotation"]) for n in info["nodes"]]
    return dict(size=size, sha=digest(contents), binary=digest(payload), form=body.hexdigest(),
                pose=digest(json.dumps(pose).encode()),
                **{clip["name"]: action(clip) for clip in info["animations"]})


def pack(root):
    # Each key in ids is the exact 128-byte sequence, including any signed zeros.
    ids = {}
    batches = []
    files = [(v, "runtime") for v in VERSIONS]
    files += [(v, "editor") for v in EDITOR] + [("again", "again"), ("fill", "fill")]
    for name, group in files:
        with (root / (name + ".bin")).open("rb") as stream:
            while line := stream.readline():
                header = json.loads(line)
                header["route"] = name if group == "editor" else group
                # In every fresh editor project the input is named Thimble.glb.
                if name in EDITOR[-3:]:
                    header["file"] = "sparse"
                rows = []
                for _ in range(2 * (STEPS + 1) * STEPS):
                    raw = stream.read(READING.size)
                    if len(raw) != READING.size:
                        raise ValueError(name)
                    rows.append(ids.setdefault(raw, len(ids)))
                batches.append(dict(header=header, rows=rows))
    return dict(poses=[READING.unpack(row) for row in ids], batches=batches)


def angles():
    studio = json.loads((HERE.parent / "studio/poses.json").read_bytes())
    frames = {}
    for pose in studio:
        action = pose["action"].title()
        pose["chest"] = [0 if action == "Rest" else 3.75, 0, 4]
        frames[action, pose["step"]] = [pose[key] for key in KEYS]
    return frames


def inspect(data):
    truth = angles()
    poses = data["poses"]
    for batch in data["batches"]:
        h = batch["header"]
        ids = batch["rows"]
        for start, action in [(0, "Rest"), (600, "Run")]:
            version = h["engine"].split("-")[0]
            label = [version, h["route"], h["file"], h["hz"], int(h["trim"]), h["mode"], action]
            tracks = h[action]
            maxima = [0.] * 12
            peak = change = -1.
            cold = after = different = 0
            for n in range(600):
                entry, frame = divmod(n, STEPS)
                reading = poses[ids[start + n]]
                first = poses[ids[start + frame]]
                errors = [math.dist(reading[3*i:3*i+3], ref) for i, ref in enumerate(truth[action, frame])]
                errors += list(reading[-2:])
                delta = max(math.dist(reading[i:i+3], first[i:i+3]) for i in range(0, 30, 3))
                if max(errors) > LIMIT:
                    cold += int(entry == 0)
                    after += int(entry != 0)
                if delta > LIMIT:
                    different += 1
                if max(errors) > peak:
                    peak = max(errors)
                    origin = entry - 1
                    target = frame
                change = max(change, delta)
                maxima = list(map(max, maxima, errors))
            yield label + [len(tracks), sum(t[2] for t in tracks), cold, after, different,
                           origin, target, peak, change, *maxima]


def tsv(labels, rows):
    fmt = lambda x: format(x, ".8f") if isinstance(x, float) else str(x)
    return ("\t".join(labels) + "\n" +
            "".join("\t".join(map(fmt, row)) + "\n" for row in rows)).encode()


def freeze(root, output):
    data = pack(root)
    blobs = {name: fixture(root / (name + ".glb")) for name in FILES}
    result = json.dumps(dict(**data, files=blobs), separators=(",", ":"), allow_nan=False).encode()
    beetles = json.loads((root / "beetle.json").read_bytes())
    report = {
        "observations.json.gz": gzip.compress(result, mtime=0),
        "markers.tsv": tsv(FIELDS, inspect(data)),
        "beetle.tsv": tsv("model prior next phase marks parent_same peak_mm".split(), beetles),
    }
    output.mkdir(exist_ok=False)
    for name, body in report.items():
        with (output / name).open("xb") as f:
            f.write(body)
    print(len(data["batches"]), "batches,", len(data["poses"]), "distinct recorded poses")
