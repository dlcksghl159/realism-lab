"""Prepare one small Git commit for the install branch. Never publish or move a ref."""

import argparse
import hashlib
from io import BytesIO
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile

import package_skill

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://github.com/dlcksghl159/realism-lab"
PREFIX = "skills/realism-lab/"


def git(*args, data=None):
    proc = subprocess.run(
        ["git", *args], cwd=ROOT, input=data, stdout=subprocess.PIPE, check=True
    )
    return proc.stdout


def oid(*args, data=None):
    return git(*args, data=data).strip().decode("ascii")


def leaf(mode, kind, sha, name):
    return f"{mode} {kind} {sha}\t{name}\n".encode("utf8")


def about(release, rev, digest):
    return f"""# Realism Lab

[English]({BASE}/blob/{rev}/README.md) · [한국어]({BASE}/blob/{rev}/i18n/ko/README.md) · [日本語]({BASE}/blob/{rev}/i18n/ja/README.md) · [简体中文]({BASE}/blob/{rev}/i18n/zh-Hans/README.md) · [繁體中文]({BASE}/blob/{rev}/i18n/zh-Hant/README.md) · [Español]({BASE}/blob/{rev}/i18n/es/README.md) · [Português (Brasil)]({BASE}/blob/{rev}/i18n/pt-BR/README.md) · [Deutsch]({BASE}/blob/{rev}/i18n/de/README.md) · [Français]({BASE}/blob/{rev}/i18n/fr/README.md)

An agent skill for game graphics, controls and player experience in 2D and 3D. This branch contains the installable files for [{release}]({BASE}/releases/tag/{release}).

[Read the skill](skills/realism-lab/SKILL.md) · [Compare two layouts](https://dlcksghl159.github.io/realism-lab/hud/) · [Play the examples](https://dlcksghl159.github.io/realism-lab/) · [Installation and other agents]({BASE}#install) · [Full source]({BASE}/tree/{rev})

Open `skills/realism-lab/scripts/guide.html` in a browser for the illustrated field guide and editable prompts in nine languages. The [web edition](https://dlcksghl159.github.io/realism-lab/guide/) uses the same file.

In Codex, paste the following request.

```text
$skill-installer install {BASE}/tree/install/skills/realism-lab
```

The files inside `skills/realism-lab` are byte-identical to those in the [skill archive]({BASE}/releases/download/{release}/realism-lab.zip). The archive has SHA-256 `{digest}`.

For changes, send patches to [main]({BASE}/tree/main). [License and credit](skills/realism-lab/LICENSE.txt).
""".encode("utf8")


def check_source(rev):
    source = package_skill.files()
    tracked = git("ls-tree", "-r", "-z", rev, "--", "skills").split(b"\0")
    names = set()
    for entry in filter(None, tracked):
        header, file = entry.decode("utf8").split("\t", 1)
        if not header.startswith("100644 blob ") or not file.startswith(PREFIX):
            raise ValueError(f"Unexpected file in skills at source commit: {file}")
        key = file.removeprefix("skills/")
        if key not in source:
            raise ValueError(f"Missing from release archive: {file}")
        names.add(key)
    if names != set(source):
        raise ValueError(
            "Archive membership changed. Commit the source before packaging."
        )
    with ZipFile(BytesIO(git("archive", "--format=zip", rev, "skills"))) as z:
        if any(z.read("skills/" + name) != raw for name, raw in source.items()):
            raise ValueError("Working skill differs from the selected Git source")
    return source


def build(release, ref, parent):
    if not re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+", release):
        raise ValueError("Use a version such as v0.18.0")
    rev = oid("rev-parse", "--verify", "--end-of-options", ref + "^{commit}")
    source = check_source(rev)
    archive = (ROOT / "dist/realism-lab.zip").read_bytes()
    digest = hashlib.sha256(archive).hexdigest()
    with ZipFile(BytesIO(archive)) as z:
        if z.namelist() != sorted(source) or any(
            z.read(k) != v for k, v in source.items()
        ):
            raise ValueError("Run tools/package_skill.py first")
    readme = oid("hash-object", "-w", "--stdin", data=about(release, rev, digest))
    tree = oid(
        "mktree",
        data=b"".join(
            [
                leaf("100644", "blob", oid("rev-parse", rev + ":LICENSE"), "LICENSE"),
                leaf("100644", "blob", readme, "README.md"),
                leaf("040000", "tree", oid("rev-parse", rev + ":skills"), "skills"),
            ]
        ),
    )
    parents = []
    if parent:
        previous = oid(
            "rev-parse", "--verify", "--end-of-options", parent + "^{commit}"
        )
        if set(git("ls-tree", "--name-only", previous).splitlines()) != {
            b"README.md",
            b"LICENSE",
            b"skills",
        }:
            raise ValueError("Use the previous install branch as parent")
        parents = ["-p", previous]
    commit = oid(
        "commit-tree", tree, *parents, "-m", f"Package Realism Lab {release} from {rev}"
    )
    # A fresh branch starts its own history so it need not fetch any game assets.
    with ZipFile(BytesIO(git("archive", "--format=zip", commit))) as z:
        packed = {k: z.read(k) for k in z.namelist() if not k.endswith("/")}
    if set(packed) != {"LICENSE", "README.md", *("skills/" + k for k in source)}:
        raise ValueError("Extra files in install tree")
    for k, raw in source.items():
        if packed["skills/" + k] != raw:
            raise ValueError(f"Install tree changed {k}")
    return commit


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("release")
    parser.add_argument("--ref", default="HEAD")
    parser.add_argument(
        "--parent", help="Previous install ref for a fast-forward update"
    )
    args = parser.parse_args()
    print(build(args.release, args.ref, args.parent))
