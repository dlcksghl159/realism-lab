"""Build a temporary Godot project for each backend and capture its JSONL stream."""

from gzip import compress, decompress
from hashlib import sha256
from itertools import product
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

from acquire import CACHE, CONFIG, ENGINES, HERE, RATES

EXAMPLE = HERE.parents[1] / "examples/harbor"


def hashes(sources):
    return {
        str(f.relative_to(HERE.parents[1]).as_posix()): sha256(
            f.read_bytes().replace(b"\r\n", b"\n")
        ).hexdigest()
        for f in sources
    }


def invoke(bin_path, script, libs, key, rate, limit):
    backend, state = ENGINES[key]
    with TemporaryDirectory(dir=CACHE, prefix="fixture-") as tmp:
        work = Path(tmp)
        (work / "project.godot").write_bytes(
            CONFIG.format(rate=rate, backend=backend).encode()
        )
        for f in (script, *libs):
            shutil.copyfile(f, work / f.name)
        cmd = [
            str(bin_path),
            "--headless",
            "--path",
            str(work),
            "--script",
            "res://" + script.name,
            "--fixed-fps",
            str(rate),
            "--quit-after",
            str(limit),
        ]
        result = subprocess.run(
            cmd, check=True, timeout=180, stdout=subprocess.PIPE, stderr=subprocess.PIPE
        )
        if result.stderr:
            print(result.stderr.decode("utf8", errors="replace")[:1000])
            if b"ERROR" in result.stderr:
                raise RuntimeError("Godot reported errors")
        raw = (work / "trace.jsonl").read_bytes()
    last = json.loads(raw.splitlines()[-1])
    assert last["state"] == state and last["rate"] == rate
    return raw


def capture(exe, script, libs, plan, limit):
    path = shutil.which(exe)
    if not path:
        raise FileNotFoundError(exe)
    CACHE.mkdir(parents=True, exist_ok=True)
    dest = CACHE / script.stem
    dest.mkdir(exist_ok=True)
    files = {}
    for key, rate in product(ENGINES, RATES):
        raw = invoke(Path(path).resolve(), script, libs, key, rate, limit(rate))
        name = f"{key}-{rate}.jsonl.gz"
        files[name] = sha256(raw).hexdigest()
        (dest / name).write_bytes(compress(raw, compresslevel=8, mtime=0))
        print(name, len(raw), files[name][:12], flush=True)
    doc = dict(
        sources=hashes([script, *libs, plan, HERE / "acquire.py", HERE / "runtime.py"]),
        sha256=files,
    )
    (dest / "manifest.json").write_bytes((json.dumps(doc, indent=2) + "\n").encode())


def read_runs(folder, script, libs, plan):
    folder = folder / script.stem
    manifest = json.loads((folder / "manifest.json").read_bytes())
    assert manifest["sources"] == hashes(
        [script, *libs, plan, HERE / "acquire.py", HERE / "runtime.py"]
    )
    assert len(manifest["sha256"]) == len(ENGINES) * len(RATES)
    for key, rate in product(ENGINES, RATES):
        name = f"{key}-{rate}.jsonl.gz"
        data = decompress((folder / name).read_bytes())
        assert sha256(data).hexdigest() == manifest["sha256"][name]
        rows = list(map(json.loads, data.splitlines()))
        meta = rows.pop()
        assert meta["state"] == ENGINES[key][1] and meta["rate"] == rate
        yield key, rate, rows
