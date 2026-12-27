"""Screen two routes into the same literature. Distinct papers, not votes for a method."""

from collections import defaultdict
import argparse
import csv
import hashlib
import json
import re
import statistics
import unicodedata

from collect import HERE, TEMP, samples

# Narrow lexical signals in English, deliberately inspectable. The same patterns
# run on both arms. These are discovery aids, not quality or relevance labels.
PATTERNS = {
    "reflectance": r"\b(?:brdfs?|btdfs?|bsdfs?|bssrdfs?|svbrdfs?|bidirectional reflectance|microfacet\w*|reflectance (?:function|model|acquisition)|material (?:appearance|capture|acquisition)|specular (?:reflection|highlight|aliasing))\b",
    "light": r"\b(?:light transport|radiance cach\w*|light propagation|global illumination|ray trac\w*|path trac\w*|shadow maps?|soft shadows?|photon mapping|ambient occlusion|direct illumination|indirect lighting|image based lighting)\b",
    "temporal": r"\b(?:temporal (?:aliasing|coherence|consistency|stability|flicker|anti aliasing|antialiasing|reprojection|accumulation|filtering)|ghosting|flicker\w*|disocclusion\w*|motion vectors?)\b",
    "surfaces": r"\b(?:texture (?:filtering|mapping|synthesis|compression|atlas|coordinates?)|normal maps?|displacement maps?|bump mapping|shader\w*|mip maps?|mipmaps?|anisotropic filtering|tangent space|surface detail)\b",
    "nature": r"\b(?:foliage|vegetation|botanical|plant (?:models?|growth|modeling)|tree (?:models?|growth|modeling)|terrain (?:modeling|generation|rendering)|atmospheric scattering|volumetric clouds?|cloud rendering|ocean surface|rain rendering|wet (?:surface|material)s?)\b",
    "contact": r"\b(?:character animation|foot (?:skating|sliding|placement|contact)|locomotion|motion (?:matching|synthesis)|contact (?:constraints?|forces?|model)|inverse kinematics|physics based animation)\b",
    "capture": r"\b(?:photogrammetr\w*|structure from motion|multi view stereo|multiview stereo|reflectance field\w*|inverse rendering|material estimation|intrinsic images?|photometric stereo|relighting|de lighting)\b",
    "neural_views": r"\b(?:nerfs?|neural radiance fields?|gaussian splatting|neural rendering|novel view synthesis|view interpolation|image based rendering)\b",
    "perception": r"\b(?:perceptual (?:quality|metrics?|experiment|evaluat\w*|stud\w*)|psychophysic\w*|visual plausibility|perceived realism|perceptual realism|perception of (?:realism|motion|depth|material)|human visual system|visual fidelity)\b",
    "runtime": r"\b(?:level of detail|draw calls?|occlusion culling|frame times?|mesh simplification|frustum culling|geometry instancing|out of core rendering|mesh shaders?|rendering budget|motion to photon)\b",
}
TERMS = {tag: re.compile(pattern) for tag, pattern in PATTERNS.items()}


def normalize(text):
    return re.sub(r"[\W_]+", " ", unicodedata.normalize("NFKC", text).casefold())


def body(row):
    tokens = sorted(
        (index, word)
        for word, indices in row.get("abstract_inverted_index", {}).items()
        for index in indices
    )
    return " ".join(word for _, word in tokens)


def screen(row):
    s = normalize(row["title"] or "") + " | " + normalize(body(row))
    return [tag for tag, pattern in TERMS.items() if pattern.search(s)]


def gather():
    rows = {}
    groups = defaultdict(dict)
    ledger = json.loads((TEMP / "queries.json").read_bytes())
    for tag, url in samples():
        group, arm = tag.rsplit("-", 1)
        raw = (TEMP / (tag + ".json")).read_bytes()
        assert (
            ledger[tag]["url"] == url and ledger[tag]["sha256"] == hashlib.sha256(raw).hexdigest()
        )
        items = json.loads(raw)["results"]
        groups[group][arm] = set()
        for row in items:
            key = row["doi"].lower().removeprefix("https://doi.org/")
            if key not in rows:
                rows[key] = {**row, "tags": screen(row)}
            groups[group][arm].add(key)
    return rows, groups


def summarize(tags, groups):
    assert groups
    arms = {arm: set().union(*(g[arm] for g in groups.values())) for arm in ["sample", "cited"]}
    strata = []
    for group, g in groups.items():
        strata.append(
            dict(
                group=group,
                sample=len(g["sample"]),
                cited=len(g["cited"]),
                overlap=len(g["sample"] & g["cited"]),
                identical=g["sample"] == g["cited"],
            )
        )
    informative = [g for g in groups.values() if g["sample"] != g["cited"] and all(g.values())]
    totals = dict(
        unique=len(tags),
        sample=len(arms["sample"]),
        cited=len(arms["cited"]),
        overlap=len(arms["sample"] & arms["cited"]),
        distinct_strata=len(informative),
        tagged=sum(bool(xs) for xs in tags.values()),
    )
    signals = {}
    for label in ["any", *TERMS]:

        def count(ids):
            return sum(bool(tags[k]) if label == "any" else label in tags[k] for k in ids)

        deltas = [
            100 * (count(g["sample"]) / len(g["sample"]) - count(g["cited"]) / len(g["cited"]))
            for g in informative
        ]
        signals[label] = dict(
            sample=count(arms["sample"]),
            cited=count(arms["cited"]),
            only_sample=count(arms["sample"] - arms["cited"]),
            only_cited=count(arms["cited"] - arms["sample"]),
            shared=count(arms["sample"] & arms["cited"]),
            mean_delta_pp=round(statistics.mean(deltas), 3) if deltas else None,
            strata_sample_higher=sum(d > 0 for d in deltas),
            strata_cited_higher=sum(d < 0 for d in deltas),
        )
    return dict(totals=totals, signals=signals, strata=strata)


def dump(rows, groups, folder):
    folder.mkdir(exist_ok=True, parents=True)
    with (folder / "screen.csv").open("w", encoding="utf8", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(["stratum", "arm", "doi", "openalex", "tags"])
        for group, g in groups.items():
            for k in sorted(g["sample"] | g["cited"]):
                member = (
                    "both"
                    if k in g["sample"] & g["cited"]
                    else ("cited" if k in g["cited"] else "sample")
                )
                writer.writerow(
                    [group, member, k, rows[k]["id"].split("/")[-1], " ".join(rows[k]["tags"])]
                )
    # Separate private reading queue. No abstracts or publisher text in the public artifact.
    with (TEMP / "queue.tsv").open("w", encoding="utf8", newline="") as f:
        writer = csv.writer(f, delimiter="\t", lineterminator="\n")
        writer.writerow(["stratum", "citations", "arm", "doi", "tags", "title"])
        for group, g in groups.items():
            for k in sorted(g["sample"] | g["cited"]):
                member = (
                    "both"
                    if k in g["sample"] & g["cited"]
                    else ("cited" if k in g["cited"] else "sample")
                )
                writer.writerow(
                    [
                        group,
                        rows[k]["cited_by_count"],
                        member,
                        k,
                        " ".join(rows[k]["tags"]),
                        rows[k]["title"],
                    ]
                )
    (folder / "queries.json").write_bytes((TEMP / "queries.json").read_bytes())


def replay(folder):
    tags = {}
    groups = defaultdict(lambda: {"sample": set(), "cited": set()})
    with (folder / "screen.csv").open("r", encoding="utf8", newline="") as f:
        for row in csv.DictReader(f):
            k = row["doi"]
            tags[k] = row["tags"].split()
            for arm in ["sample", "cited"]:
                if row["arm"] in [arm, "both"]:
                    groups[row["stratum"]][arm].add(k)
    return summarize(tags, groups)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "--live-cache", action="store_true", help="Rescreen previously collected local records"
    )
    args = p.parse_args()
    folder = TEMP / "derived" if args.live_cache else HERE / "snapshot"
    if args.live_cache:
        rows, groups = gather()
        dump(rows, groups, folder)
    result = replay(folder)
    if args.live_cache:
        (folder / "summary.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf8")
    elif result != json.loads((folder / "summary.json").read_bytes()):
        raise SystemExit("Mismatched snapshot")
    print(result["totals"])
    for k, v in result["signals"].items():
        print(k, v["only_sample"], v["only_cited"], v["mean_delta_pp"])
