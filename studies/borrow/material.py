"""Rebuild the two pre-search reading collections from the pinned commit."""
import ast
from hashlib import sha256
from pathlib import Path
import subprocess

BASE = "587b9ccb63e629d1fbbd2fa070c55d61b5103d89"
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CACHE = ROOT / ".local" / "borrow" / "lookup"
CORE = "skills/realism-lab/"
MANIFEST = "tools/package_skill.py"


def corpus():
    """Read regular blobs in one batch. No previous install or live workspace files."""
    def git(*args, data=None):
        return subprocess.run(["git", *args], input=data, cwd=ROOT, check=True,
                              stdout=subprocess.PIPE).stdout

    names = git("ls-tree", "-r", "-z", BASE, "--", MANIFEST, CORE, "studies").split(b"\0")
    indexes = {}
    for name in names:
        if not name:
            continue
        desc, path = name.decode("utf8").split("\t", 1)
        if (path == MANIFEST or path.startswith(CORE) or
                path.startswith("studies/") and path.endswith("/README.md")
                and not path.startswith("studies/borrow/")):
            mode, form, obj = desc.split()
            if mode not in ("100644", "100755") or form != "blob":
                raise ValueError(path)
            indexes[path] = obj

    packet = git("cat-file", "--batch", data="".join(x+"\n" for x in indexes.values()).encode())
    files = {}
    pos = 0
    for name, obj in indexes.items():
        end = packet.index(b"\n", pos)
        digest, kind, size = packet[pos:end].split()
        if digest.decode() != obj or kind != b"blob":
            raise ValueError(name)
        data = packet[end+1:end+1+int(size)]
        pos = end+2+int(size)
        data = data.replace(b"\r\n", b"\n")
        data.decode("utf8")
        if not data or b"\0" in data:
            raise ValueError(name)
        files[name] = data
    if pos != len(packet):
        raise ValueError("Unexpected blob")

    # Read the literal names, never import the historic packaging program.
    tree = ast.parse(files.pop(MANIFEST))
    listed, = [ast.literal_eval(n.value) for n in tree.body if isinstance(n, ast.Assign)
               and len(n.targets) == 1 and getattr(n.targets[0], "id", None) == "CONTENTS"]
    skill = {k for k in files if k.startswith(CORE)}
    if len(listed) != len(skill) or skill != {CORE+s for s in listed}:
        raise ValueError("Unexpected package contents")
    return files


def materialize():
    files = corpus()
    manifest = ["source\tbytes\tsha256"]
    for k in sorted(files):
        dest = CACHE / k
        if not dest.resolve().is_relative_to(CACHE.resolve()):
            raise ValueError(k)
        dest.parent.mkdir(parents=True, exist_ok=True)
        if not dest.exists():
            dest.write_bytes(files[k])
        if dest.read_bytes() != files[k]:
            raise ValueError(f"Cache differs at {k}")
        manifest.append(f"{k}\t{len(files[k])}\t{sha256(files[k]).hexdigest()}")
    if {p.relative_to(CACHE).as_posix() for p in CACHE.rglob("*") if p.is_file()} != files.keys():
        raise ValueError("Unexpected cached file")
    print(BASE, sum(k.startswith(CORE) for k in files), "skill files,",
          sum(k.startswith("studies/") for k in files), "study indexes and reports")
    return "\n".join(manifest)+"\n"


if __name__ == "__main__":
    material = materialize()
    path = HERE / "material.tsv"
    if not path.exists():
        path.write_bytes(material.encode("utf8"))
    elif path.read_text(encoding="utf8") != material:
        raise SystemExit("Corpus changed")
