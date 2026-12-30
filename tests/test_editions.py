"""Keep the entry points to one skill consistent across the README editions."""

from collections import Counter
import hashlib
from importlib.util import module_from_spec, spec_from_file_location
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
CAPTIONS = json.loads((ROOT / "web/reed/editions.json").read_text(encoding="utf8"))
FILES = {
    tag: ROOT / ("README.md" if tag == "en" else f"i18n/{tag}/README.md")
    for tag in CAPTIONS
}
READ = {tag: page.read_text(encoding="utf8") for tag, page in FILES.items()}
SITE = "https://dlcksghl159.github.io/realism-lab/"
GITHUB = "https://github.com/dlcksghl159/realism-lab"
INSTALL = GITHUB + "/tree/install/skills/realism-lab"


def links(page):
    return re.findall(r'(?:\]\(|(?:href|src|srcset)=")([^\s")]+)', page)


def local(tag, link):
    path = urlsplit(link)
    if path.scheme or path.netloc or not path.path:
        return None
    return (FILES[tag].parent / unquote(path.path)).resolve()


class Editions(unittest.TestCase):
    def test_language_switch(self):
        names = {
            tag: re.search(
                r"<strong lang=\"[^\"]+\">([^<]+)</strong>", s.split("</p>", 1)[0]
            )[1]
            for tag, s in READ.items()
        }
        self.assertEqual(len(set(names.values())), len(names))
        for tag, page in READ.items():
            with self.subTest(tag=tag):
                nav = page.split("</p>", 1)[0]
                actual = [
                    (local(tag, href), name)
                    for href, name in re.findall(
                        r'<a lang="[^"]+" href="([^"]+)">([^<]+)</a>', nav
                    )
                ]
                self.assertEqual(
                    actual, [(FILES[k], names[k]) for k in FILES if k != tag]
                )
                self.assertIn('href="#install"', page)
                self.assertIn("## Install" if tag == "en" else 'id="install"', page)

    def test_installs_and_examples(self):
        prompts = set()
        n = len(list((ROOT / "skills/realism-lab/references").glob("*.md")))
        for tag, page in READ.items():
            with self.subTest(tag=tag):
                self.assertEqual(
                    page.count(f"\n$skill-installer install {INSTALL}\n"), 1
                )
                self.assertEqual(
                    page.count(f"\nnpx skills add {INSTALL} --agent codex\n"), 1
                )
                self.assertIn("python tools/serve.py", page)
                self.assertIn("python scripts/notes.py", page)
                self.assertIn("`--agent claude-code`", page)
                self.assertIn("`--agent cursor`", page)
                self.assertRegex(page, rf"\[[^\]]*{n}[^\]]*\]\([^)]*/references/\)")
                samples = re.findall(r"(?s)```text\n\$realism-lab (.*?)\n```", page)
                self.assertEqual(len(samples), 1)
                prompts.update(samples)
                for ext in ("", ".sha256"):
                    self.assertIn(
                        GITHUB + "/releases/latest/download/realism-lab.zip" + ext,
                        links(page),
                    )
                for path in (
                    "reed",
                    "tea",
                    "line",
                    "pixel",
                    "court",
                    "moon",
                    "harbor",
                    "route",
                    "play",
                ):
                    url = SITE + path + "/"
                    if path == "reed" and tag != "en":
                        url += f"index.{tag}.html"
                    self.assertIn(url, links(page))
        self.assertEqual(len(prompts), len(READ))

    def test_destinations(self):
        common = None
        for tag, page in READ.items():
            with self.subTest(tag=tag):
                self.assertNotIn("\ufffd", page)
                self.assertNotIn("](@/", page)
                self.assertNotIn("](~/", page)
                for href in links(page):
                    dest = local(tag, href)
                    if dest:
                        self.assertTrue(
                            dest.is_relative_to(ROOT) and dest.exists(), (tag, href)
                        )
                suffix = "" if tag == "en" else f".{tag}"
                body = links(page.split("</p>", 1)[1])
                index = links((ROOT / "i18n/README.md").read_text(encoding="utf8"))
                landing = SITE + (f"index{suffix}.html" if suffix else "")
                preview = SITE + f"cover/#{tag}/200/eye"
                for target in (landing, preview):
                    self.assertEqual(body.count(target), 1)
                    self.assertEqual(index.count(target), 1)
                start = (ROOT / "docs" / f"index{suffix}.html").read_text(encoding="utf8")
                self.assertIn(f'<html lang="{tag}">', start)
                self.assertIn(f'href="cover/#{tag}/200/eye"', start)
                body = [SITE if href == landing else href for href in body]
                body = [SITE + "cover/" if href == preview else href for href in body]
                translated = tag != "en" and (ROOT / f"web/library/words/{tag}.json").is_file()
                target = "library/" + (tag + ".html" if translated else "")
                notebook = SITE + target
                self.assertEqual(body.count(notebook), 2)
                if translated or tag == "en":
                    self.assertEqual(index.count(notebook), 1)
                self.assertEqual(start.count(f'href="{target}"'), 2)
                self.assertIn(f'action="{target}"', start)
                body = [SITE + "library/" if href == notebook else href for href in body]
                folder = SITE + "reed/"
                filename = f"index{suffix}.html"
                game = folder + (filename if suffix else "")
                self.assertEqual(body.count(game), 3)
                self.assertEqual(
                    [href for href in body if href == folder or href.startswith(folder + "index.")],
                    [game] * 3,
                )
                camera = (ROOT / "docs/reed" / filename).read_text(encoding="utf8")
                self.assertIn(f'<html lang="{tag}">', camera)
                self.assertIn(f'href="film{suffix}.html"', camera)
                body = [folder if href == game else href for href in body]
                for name in ("film", "model", "transfer"):
                    stem = f"reed/{name}"
                    path = f"{stem}{suffix}.html"
                    url = SITE + path
                    actual = [
                        href for href in body if href.startswith(SITE + stem + ".")
                    ]
                    self.assertEqual(
                        Counter(actual),
                        Counter([url, url, url + "#cuts", url + "#spray"])
                        if name == "film"
                        else Counter([url, url] if name == "model" else [url]),
                    )
                    document = (ROOT / "docs" / path).read_text(encoding="utf8")
                    self.assertIn(f'<html lang="{tag}">', document)
                    body = [href.replace(url, SITE + stem + ".html") for href in body]
                tour = "desk.ko.mp4" if tag == "ko" else "desk.mp4"
                archive = GITHUB + "/releases/download/v0.17.0/reedlight-godot.zip"
                self.assertEqual(body.count(SITE + "reed/" + tour), 1)
                self.assertEqual(body.count(archive), 1)
                self.assertIn(archive, document)
                self.assertIn(f'href="{tour}"', document)
                body = [href.replace("desk.ko.mp4", "desk.mp4") for href in body]
                guide = SITE + f"guide/#{tag}/clarity"
                self.assertEqual(body.count(guide), 2)
                preview = ("" if tag == "en" else "../../") + f"web/guide/previews/{tag}.webp"
                self.assertEqual(body.count(preview), 1)
                self.assertEqual(local(tag, preview).read_bytes()[8:12], b"WEBP")
                self.assertIn(f"]({preview})]({guide})", page)
                body = [href for href in body if href != preview]
                self.assertEqual(
                    links((ROOT / "i18n/README.md").read_text(encoding="utf8")).count(guide), 1
                )
                self.assertIn("`scripts/guide.html`", page)
                body = [SITE + "guide/" if href == guide else href for href in body]
                for page_path, fragment in (
                    ("pen/", "/60/250/1/1/0/1/0"),
                    ("quay/compare.html", "/24"),
                ):
                    local_url = SITE + page_path + "#" + tag + fragment
                    self.assertEqual(body.count(local_url), 1)
                    body = [SITE + page_path if href == local_url else href for href in body]
                wake = SITE + "wake/"
                trial = wake + f"#{tag}&take=a&s=90&cross=60&t=3.335125&ink=1"
                film = wake + "watch.html#" + tag
                self.assertEqual(body.count(trial), 1)
                self.assertEqual(body.count(film), 2)
                prefix = "" if tag == "en" else "../../"
                self.assertEqual(body.count(prefix + "docs/media/wake/dusk.webp"), 1)
                self.assertEqual(body.count(prefix + "studies/wake/"), 1)
                body = [
                    wake if href == trial else wake + "watch.html" if href == film else href
                    for href in body
                ]
                stick = SITE + "look/" + ("" if tag == "en" else "#" + tag)
                self.assertEqual(body.count(stick), 2 if tag == "en" else 1)
                body = [SITE + "look/" if href == stick else href for href in body]
                hud = SITE + "hud/" + ("" if tag == "en" else "#" + tag)
                self.assertEqual(body.count(hud), 1)
                self.assertEqual(links((ROOT / "i18n/README.md").read_text(encoding="utf8")).count(hud), 1)
                body = [SITE + "hud/" if href == hud else href for href in body]
                clip = SITE + f"hud/hud{suffix}.mp4"
                self.assertEqual(body.count(clip), 1)
                body = [SITE + "hud/hud.mp4" if href == clip else href for href in body]
                web = SITE + "prompts/" + ("" if tag == "en" else tag + ".html")
                self.assertEqual(body.count(web), 1)
                body = [SITE + "prompts/" if href == web else href for href in body]
                if tag == "en":
                    continue
                # All translations have the same scope. English also has long studies.
                targets = Counter(body)
                if common is None:
                    common = targets
                self.assertEqual(targets, common)

    def test_prompt_docs(self):
        index = (ROOT / "i18n/README.md").read_text(encoding="utf8")
        for tag, page in READ.items():
            with self.subTest(tag=tag):
                folder = ROOT / "i18n" / tag
                link = "i18n/en/PROMPTS.md" if tag == "en" else "PROMPTS.md"
                self.assertEqual(links(page).count(link), 1)
                self.assertEqual(local(tag, link), folder / "PROMPTS.md")
                self.assertIn(f"{tag}/PROMPTS.md", links(index))
                doc = (folder / "PROMPTS.md").read_text(encoding="utf8")
                self.assertNotIn("\ufffd", doc)
                for other in READ:
                    if other != tag:
                        self.assertIn(f"../{other}/PROMPTS.md", links(doc))
                self.assertIn(
                    "../../README.md#install" if tag == "en" else "README.md#install",
                    links(doc),
                )
                web = SITE + "prompts/" + ("" if tag == "en" else f"{tag}.html")
                self.assertIn(web, links(index))
                self.assertIn(web, links(doc))
                ext = "" if tag == "en" else "." + tag
                self.assertIn(SITE + f"reed/transfer{ext}.html", links(index))
                camera = SITE + "reed/" + (f"index{ext}.html" if ext else "")
                self.assertEqual(links(index).count(camera), 1)
                name = "index" if tag == "en" else tag
                html = (ROOT / f"docs/prompts/{name}.html").read_text(encoding="utf8")
                self.assertIn(f'<html lang="{tag}">', html)
                ids = re.findall(r'<a id="q-([\w-]+)"></a>', doc)
                self.assertEqual(ids, re.findall(r'<article id="([\w-]+)"', html))
                self.assertEqual(len(set(ids)), 90)
                self.assertEqual(ids[25], "camera")
                self.assertEqual(ids[80], "fold")
                self.assertEqual(
                    [ln for ln in links(doc) if ln.startswith(web + "#")],
                    [web + "#" + key for key in ids],
                )
                words = json.loads(
                    (ROOT / f"web/prompts/words/{tag}.json").read_text(encoding="utf8")
                )
                topics = re.findall(r'<a id="topic-([\w-]+)"></a>', doc)
                self.assertEqual(len(topics), 15)
                self.assertEqual(topics, list(words["groups"]))
                self.assertEqual(doc.count("](#contents)"), len(topics))
                commands = re.findall(r"(?s)```text\n(\$realism-lab [^`]+)\n```", doc)
                self.assertEqual(len(commands), 90)
                self.assertEqual(len(set(commands)), 90)
                if tag != "en":
                    self.assertEqual(ids, list(words["items"]))
                    for key, command in zip(ids, commands):
                        label, text = words["items"][key]
                        self.assertIn("   " + label + "\n", doc)
                        expected = "$realism-lab " + text
                        self.assertEqual(
                            "".join(command.split()), "".join(expected.split()), key
                        )
                suffix = "" if tag == "en" else "." + tag
                for name, fragment in [("film", "spray"), ("model", "poses")]:
                    self.assertIn(
                        SITE + f"reed/{name}{suffix}.html#{fragment}", links(doc)
                    )

    def test_field_guides(self):
        index = (ROOT / "i18n/README.md").read_text(encoding="utf8")
        library = ROOT / "skills/realism-lab/references"
        refs = {path.stem for path in library.glob("*.md")}
        self.assertEqual(len(refs), 62)
        self.assertIn("visits", refs)
        self.assertIn("scouting", refs)
        destinations = None
        for tag, page in READ.items():
            with self.subTest(tag=tag):
                folder = ROOT / "i18n" / tag
                filename = "i18n/en/GUIDE.md" if tag == "en" else "GUIDE.md"
                self.assertEqual(links(page).count(filename), 1)
                self.assertEqual(local(tag, filename), folder / "GUIDE.md")
                self.assertEqual(links(index).count(f"{tag}/GUIDE.md"), 1)
                doc = (folder / "GUIDE.md").read_text(encoding="utf8")
                prompts = (folder / "PROMPTS.md").read_text(encoding="utf8")
                self.assertIn("GUIDE.md", links(prompts))
                self.assertIn("PROMPTS.md", links(doc))
                self.assertIn(
                    "../../README.md#install" if tag == "en" else "README.md#install",
                    links(doc),
                )
                for other in READ:
                    if other != tag:
                        self.assertIn(f"../{other}/GUIDE.md", links(doc))
                ui = json.loads(
                    (ROOT / f"web/prompts/field/{tag}.json").read_text(encoding="utf8")
                )
                chunks = re.findall(
                    r'<a id="check-([\w-]+)"></a>\*\*\[([^]]+)]'
                    r'\(\.\./\.\./skills/realism-lab/references/([\w-]+)\.md\)'
                    r'\*\*<br>\n  ([^\n]+)',
                    doc,
                )
                self.assertEqual(len(chunks), len(refs))
                self.assertEqual({key for key, *_ in chunks}, refs)
                for key, title, ref, step in chunks:
                    self.assertEqual(key, ref)
                    self.assertEqual([title, step], ui["checks"][key])
                sections = re.findall(r'<a id="guide-([\w-]+)"></a>', doc)
                self.assertEqual(sections, list(ui["sections"]))
                self.assertEqual(len(sections), 9)
                self.assertEqual(links(doc).count("#contents"), len(sections))
                demo = SITE + "reed/transfer" + ("" if tag == "en" else "." + tag)
                self.assertEqual(links(doc).count(demo + ".html#clock/81"), 2)
                commands = re.findall(r"PROMPTS\.md#q-([\w-]+)", doc)
                self.assertEqual(len(set(commands)), 18)
                for key in commands:
                    self.assertIn(f'<a id="q-{key}"></a>', prompts)
                targets = re.findall(r"GUIDE\.md#([\w-]+)", prompts)
                self.assertEqual(len(targets), 90)
                for idx, key in [(26, "camera"), (74, "locale"), (81, "morphs")]:
                    self.assertEqual(targets[idx - 1], "check-" + key)
                for target in targets:
                    self.assertIn(f'<a id="{target}"></a>', doc)
                if destinations is None:
                    destinations = targets
                self.assertEqual(destinations, targets)
                for href in links(doc):
                    path = urlsplit(href)
                    if path.scheme or path.netloc:
                        continue
                    if path.path:
                        self.assertTrue((folder / path.path).resolve().is_file(), href)
                    else:
                        self.assertIn(f'<a id="{path.fragment}"></a>', doc)

    def test_hud_tours(self):
        index = links((ROOT / "i18n/README.md").read_text(encoding="utf8"))
        study = ROOT / "studies/hud"
        details = links((study / "README.md").read_text(encoding="utf8"))
        titles = json.loads((study / "titles.json").read_text(encoding="utf8"))
        self.assertEqual(set(titles), set(CAPTIONS))
        distinct = set()
        files = set()
        for tag in CAPTIONS:
            with self.subTest(tag=tag):
                self.assertEqual(len(titles[tag]), 2)
                self.assertTrue(all(text.strip() for text in titles[tag]))
                suffix = "" if tag == "en" else "." + tag
                name = f"hud{suffix}.mp4"
                files.add(name)
                for source in [index, details]:
                    self.assertEqual(source.count(SITE + "hud/" + name), 1)
                data = (ROOT / "docs/hud" / name).read_bytes()
                self.assertEqual(data[4:8], b"ftyp")
                self.assertLess(data.index(b"moov"), data.index(b"mdat"))
                self.assertIn(b"avc1", data[:data.index(b"mdat")])
                distinct.add(hashlib.sha256(data).digest())
        self.assertEqual(len(distinct), len(titles))
        self.assertEqual(files, {p.name for p in (ROOT / "docs/hud").glob("*.mp4")})

    def test_downloads(self):
        spec = spec_from_file_location("package_reed", ROOT / "tools/package_reed.py")
        module = module_from_spec(spec)
        spec.loader.exec_module(module)
        with TemporaryDirectory() as folder:
            out = Path(folder)
            digests = module.package(out)
            self.assertEqual(
                set(digests),
                {
                    "kingfisher.glb",
                    "reedlight.mp4",
                    "return.mp4",
                    "flight-clock.mp4",
                    "flight-light.mp4",
                    "desk.mp4",
                    "desk.ko.mp4",
                    "reedlight-captions.zip",
                    "stick-check.html",
                    "hud-check.html",
                    "hud.mp4",
                    *(f"hud.{tag}.mp4" for tag in CAPTIONS if tag != "en"),
                },
            )
            for name, value in digests.items():
                digest = hashlib.sha256((out / name).read_bytes()).hexdigest()
                self.assertEqual(digest, value)
                self.assertEqual(
                    (out / (name + ".sha256")).read_bytes(),
                    f"{digest}  {name}\n".encode(),
                )
            file = out / "reedlight-captions.zip"
            self.assertEqual(file.read_bytes(), module.captions())
            with ZipFile(file) as z:
                self.assertEqual(len(z.namelist()), len(CAPTIONS))
                for tag in CAPTIONS:
                    name = "reedlight" + ("" if tag == "en" else "." + tag) + ".vtt"
                    self.assertEqual(
                        z.read(name), (ROOT / "docs/reed" / name).read_bytes()
                    )

    def test_cover(self):
        for tag, page in READ.items():
            with self.subTest(tag=tag):
                cover = page.split("<picture>")[1].split("</picture>")[0]
                self.assertIn(
                    CAPTIONS[tag][1].rstrip(".。").casefold(), cover.casefold()
                )
                self.assertIn('media="(prefers-reduced-motion: no-preference)"', cover)
                motion, still = (local(tag, path) for path in links(cover))
                self.assertEqual(motion.name, "cover.webp")
                self.assertEqual(still.name, "realism-lab.jpg")
                root = ROOT / "docs/reed/stills" if tag == "en" else FILES[tag].parent
                self.assertEqual(motion.parent, root)
                self.assertEqual(still.parent, root)
                self.assertTrue(still.read_bytes().startswith(b"\xff\xd8"))
                data = motion.read_bytes()
                self.assertEqual(data[8:12], b"WEBP")
                pos = 12
                chunks = []
                while pos < len(data):
                    chunks.append(data[pos : pos + 4])
                    size = int.from_bytes(data[pos + 4 : pos + 8], "little")
                    pos += 8 + size + (size & 1)
                self.assertEqual(pos, len(data))
                self.assertIn(b"ANIM", chunks)
                self.assertEqual(chunks.count(b"ANMF"), 102)


if __name__ == "__main__":
    unittest.main()
