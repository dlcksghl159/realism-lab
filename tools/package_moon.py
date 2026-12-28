"""Pack only checked, source-built character GLBs and their two test families."""

from gzip import decompress
import hashlib
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]
STUDY = ROOT / "studies/moon"


def package(dest, source=ROOT / ".local/moon"):
    files = {}

    def digest(data):
        return hashlib.sha256(data).hexdigest()

    def add(name, data):
        assert name not in files and data
        files[name] = data

    def model(folder, name, sha):
        assert name == Path(name).name and name.endswith(".glb")
        p = source / name
        assert not p.is_symlink() and p.resolve().is_relative_to(source.resolve())
        data = p.read_bytes()
        if digest(data) != sha or data[:4] != b"glTF":
            raise ValueError("Build does not match checked model " + name)
        add(folder + "/" + name, data)

    def copy(name, p):
        data = p.read_bytes().replace(b"\r\n", b"\n")
        data.decode("utf8")
        add(name, data)

    copy("README.md", STUDY / "kit.md")
    copy("Godot/rigid_player.gd", ROOT / "skills/realism-lab/scripts/rigid_player.gd")
    copy("Godot/LICENSE.txt", ROOT / "LICENSE")
    for name in ["delivery", "imported", "reader", "switch"]:
        copy("Reports/" + name + ".json", STUDY / (name + ".json"))
    delivery = json.loads(files["Reports/delivery.json"])
    for label, name in delivery["selected"].items():
        result = next(r for r in delivery["models"] if r["file"] == name)
        assert result["passed"] and result["key"] == label
        model("Character", name, result["sha256"])
    controls = json.loads(decompress((STUDY / "imported.json.gz").read_bytes()))
    for record in controls["runs"]:
        model("Tests", record["clip"] + str(record["level"]) + ".glb", record["sha256"])
    add("Tests/pairs.json", (json.dumps(controls["pairs"], indent=2) + "\n").encode())
    assert len([k for k in files if k.endswith(".glb")]) == 12
    add("SHA256SUMS", "".join(f"{digest(v)}  {k}\n" for k, v in sorted(files.items())).encode())
    dest.mkdir(exist_ok=True, parents=True)
    file = dest / "moonwinder-kit.zip"
    with zipfile.ZipFile(file, "w") as out:
        for name, data in sorted(files.items()):
            info = zipfile.ZipInfo("moonwinder/" + name, date_time=(2026, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            out.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    with zipfile.ZipFile(file) as out:
        assert out.testzip() is None and len(out.namelist()) == len(files)
        assert all(out.read("moonwinder/" + n) == v for n, v in files.items())
    sha = digest(file.read_bytes())
    (dest / (file.name + ".sha256")).write_bytes(f"{sha}  {file.name}\n".encode())
    return sha, file.stat().st_size, len(files)


if __name__ == "__main__":
    print(*package(ROOT / "dist"))
