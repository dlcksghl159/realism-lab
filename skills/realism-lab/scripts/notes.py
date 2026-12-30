"""Search proposed game development tests in the installed field notes. Never visits a URL."""

import argparse
import json
import re
from functools import lru_cache
from pathlib import Path
import sys
import unicodedata

INDEX = Path(__file__).resolve().parents[1] / "references" / "field-notes.jsonl"
SITE = "https://dlcksghl159.github.io/realism-lab/"
ALIASES = {
    "Jeosesang Developer": "저세상개발자",
    "Goldmetal": "골드메탈",
    "Unity Korea": "유니티 코리아",
    "Unreal Engine KR": "언리얼 엔진",
}
SCOPES = {
    "krclip": "Caption segment",
    "clip": "Caption segment",
    "talk": "Talk overview",
    "abstract": "Abstract excerpt",
    "article": "Article excerpt",
    "guide": "Technical guide",
    "paper": "Paper excerpt",
    "report": "Project or player report",
    "book": "Book excerpt",
}


@lru_cache(maxsize=6500)
def fold(value):
    decomposed = unicodedata.normalize("NFKD", value.lower())
    return "".join(
        char if char.isalnum() else " "
        for char in decomposed
        if not unicodedata.category(char).startswith("M")
    )


def read_notes(path=INDEX):
    with path.open(encoding="utf8") as source:
        return [json.loads(line) for line in source if line.strip()]


WORDS = {
    fold(key).strip(): value
    for key, value in {
        "아트": "art",
        "아트디렉션": "art direction",
        "디렉션": "direction",
        "색": "color",
        "색감": "palette",
        "연출": "art direction",
        "분위기": "atmosphere",
        "구도": "composition",
        "실루엣": "silhouette",
        "협동": "co op",
        "멀티플레이": "multiplayer",
        "멀티": "multiplayer",
        "레이싱": "racing",
        "건설": "construction",
        "스토리": "story",
        "대화": "dialogue",
        "전략": "strategy",
        "전술": "tactics",
        "타이포그래피": "typography",
        "내러티브": "narrative",
        "캐릭터": "character",
        "작화": "art direction",
        "팔레트": "palette",
        "アート": "art",
        "物語": "story",
        "レース": "racing",
        "協力": "co op",
        "多人": "multiplayer",
        "赛车": "racing",
        "构图": "composition",
        "estrategia": "strategy",
        "histoire": "story",
        "erzahlung": "narrative",
        "cooperativo": "co op",
        "coop": "co op",
        "타격감": "impact feedback",
        "조작감": "controls feel",
        "조작": "controls",
        "카메라": "camera",
        "색각": "colorblind",
        "전투": "combat",
        "밀리": "melee",
        "칼": "weapon",
        "경고": "warning",
        "화면": "screen",
        "입력": "input",
        "공격": "attack",
        "히트스톱": "hitstop",
        "히트박스": "hitbox",
        "피격": "hurtbox",
        "판정": "collision",
        "충돌": "collision",
        "게임패드": "gamepad",
        "가드": "guard",
        "패링": "parry",
        "스텝": "foot",
        "점프": "jump",
        "물": "water",
        "조명": "light",
        "반사": "reflection",
        "그림자": "shadow",
        "재질": "material",
        "접근성": "accessibility",
        "프레임": "frame",
        "끊김": "stutter",
        "최적화": "performance",
        "시야": "vision",
        "소리": "sound",
        "애니메이션": "motion",
        "튜토리얼": "tutorial",
        "가독성": "legibility",
        "버튼": "button",
        "배치": "layout",
        "얼굴": "face",
        "유니티": "unity",
        "언리얼": "unreal",
        "고도": "godot",
        "픽셀": "pixel",
        "도트": "pixel art",
        "도트게임": "pixel art",
        "픽셀아트": "pixel art",
        "타일맵": "tilemap",
        "도트그래픽": "pixel art",
        "스프라이트": "sprite",
        "멀미": "motion sickness",
        "저장": "save",
        "불러오기": "load",
        "세이브": "save",
        "선택": "selection",
        "탭": "touch",
        "터치": "touch",
        "클릭": "click",
        "퍼즐": "puzzle",
        "실행취소": "undo",
        "되돌리기": "undo",
        "레벨디자인": "level design",
        "레벨": "level",
        "증기": "steam",
        "나뭇잎": "leaf",
        "수면": "water",
        "풀": "grass",
        "기차": "train",
        "축소모형": "miniature",
        "미니어처": "miniature",
        "기차역": "station",
        "물결": "water",
        "스팀": "steam",
        "입문": "tutorial",
        "반복": "loop",
        "스냅": "snap",
        "테스트": "test",
        "관성": "inertia",
        "ピクセル": "pixel",
        "ドット絵": "pixel art",
        "パズル": "puzzle",
        "パーティクル": "particle",
        "セーブ": "save",
        "像素": "pixel",
        "保存": "save",
        "拼图": "puzzle",
        "seleccion": "selection",
        "sauvegarde": "save",
        "enigme": "puzzle",
        "rätsel": "puzzle",
        "speichern": "save",
        "tactil": "touch",
        "sprites": "sprite",
        "mips": "mip",
        "puzzles": "puzzle",
        "cameras": "camera",
        "saves": "save",
        "gamepads": "gamepad",
        "controllers": "controller",
        "collisions": "collision",
        "tilesets": "tileset",
        "rpgs": "rpg",
        "ヒットストップ": "hitstop",
        "カメラ": "camera",
        "操作感": "controls feel",
        "打撃感": "impact feedback",
        "打击感": "impact feedback",
        "镜头": "camera",
        "光照": "light",
        "daltonismo": "colorblind",
        "accesibilidad": "accessibility",
        "acessibilidade": "accessibility",
        "accessibilite": "accessibility",
        "barrierefreiheit": "accessibility",
        "steuerung": "controls",
        "controles": "controls",
        "framerate": "frame rate",
        "hitboxes": "hitbox",
        "deadzone": "deadzone",
    }.items()
}


def strength(term, title, keys, body):
    if term in title:
        return 6
    if term in keys:
        return 4
    if term in body:
        return 2
    if len(term) >= 4:
        if any(term in part for part in title):
            return 3
        if any(term in part for part in keys | body):
            return 1
    return 0


def original(rows, query="", topic=None, scope=None, lang=None):
    """Match all words. Short acronyms must match whole tokens."""
    words = [item for token in fold(query).split() for item in WORDS.get(token, token).split()]
    preferred = next(
        (
            code
            for code, block in [("ko", "[가-힣]"), ("ja", "[ぁ-ヿ]"), ("zh", "[一-鿿]")]
            if re.search(block, query)
        ),
        None,
    )
    found = []
    for row in rows:
        if (
            (topic and row["topic"] != topic)
            or (lang and row["lang"] != lang)
            or (scope and row["scope"] != scope)
        ):
            continue
        score = 0
        if words:
            source = row["source"]
            title = set(fold(row["tag"] + " " + source + " " + ALIASES.get(source, "")).split())
            keys = set(fold(row["topic"] + " " + row.get("keywords", "")).split())
            body = set(fold(row["guide"] + " " + row["en"]).split())
            scores = [
                1000 if word == row["id"] else strength(word, title, keys, body) for word in words
            ]
            if not all(scores):
                continue
            score = sum(scores)
            if (
                len(words) > 1
                and " " + " ".join(words) + " "
                in " " + " ".join(fold(row.get("keywords", "")).split()) + " "
            ):
                score += 4
            if row["lang"] == preferred:
                score += 4
        found.append((score, row))
    return [row for _, row in sorted(found, key=lambda item: -item[0])]


def normalize(text):
    """Match the shelf. Keep voiced kana and Hangul syllables intact."""
    base = unicodedata.normalize("NFKC", text).lower()
    clean = []
    for char in base:
        if ord(char) > 127 and unicodedata.name(char, "").startswith("LATIN"):
            clean.extend(c for c in unicodedata.normalize("NFD", char)
                         if not unicodedata.category(c).startswith("M"))
        else:
            clean.append(char if char.isalnum() or unicodedata.category(char).startswith("M") else " ")
    return " ".join("".join(clean).split())


FOLDER = INDEX.parent / "editions"
EDITIONS = ("en", "ko", "ja", "zh-Hans", "zh-Hant", "es", "pt-BR", "de", "fr")


@lru_cache(maxsize=8)
def reading(tag):
    if tag not in EDITIONS:
        raise ValueError("Unknown reading edition")
    if tag == "en":
        return {}
    lines = (FOLDER / (tag + ".tsv")).read_text(encoding="utf8").splitlines()
    if lines[0] != "id\ttitle\ttest":
        raise ValueError(f"Wrong header for {tag}")
    result = {}
    for line in lines[1:]:
        key, title, test = line.split("\t")
        if key in result or not title or not test:
            raise ValueError(f"Invalid entry for {tag} {key}")
        result[key] = (title, test, normalize(title), normalize(test))
    return result


@lru_cache(maxsize=2)
def vocabulary(shortcuts=False):
    path = FOLDER / "shortcuts.tsv" if shortcuts else INDEX.parent / "phrases.tsv"
    lines = path.read_text(encoding="utf8").splitlines()
    if tuple(lines[0].split("\t")) != EDITIONS:
        raise ValueError(f"Check glossary header in {path.name}")
    result = {t: {} for t in EDITIONS} if shortcuts else {}
    for line in lines[1:]:
        words = line.split("\t")
        for tag, word in zip(EDITIONS, words, strict=True):
            key = normalize(word)
            if shortcuts:
                result[tag][key] = words[0]
            elif key != normalize(words[0]):
                if key in result and result[key] != words[0]:
                    raise ValueError(f"Conflicting technical term {word}")
                result[key] = words[0]
    return result


def choose_edition(query):
    query = unicodedata.normalize("NFKC", query)
    if re.search("[가-힣ㄱ-ㅎ]", query):
        return "ko"
    if re.search("[ぁ-ヿ]", query):
        return "ja"
    if re.search("[一-鿿]", query):
        return "zh-Hans"
    return "en"


def filtered(row, topic, scope, lang):
    if topic and row["topic"] != topic or lang and row["lang"] != lang:
        return False
    return not scope or row["scope"] == scope


def localized(rows, query, tag, topic, scope, lang):
    """Headings and exercise text first. The catalog keeps the source metadata."""
    table = reading(tag)
    needle = normalize(query)
    if not table or not needle or re.fullmatch(r"[nvpq]\d+", needle):
        return [], original(rows, query, topic, scope, lang)
    alias = vocabulary(True)[tag].get(needle)
    normal = original(rows, alias or query, topic, scope, lang)
    exact, ranked = [], []
    parts = needle.split()
    for row in rows:
        if not filtered(row, topic, scope, lang):
            continue
        heading, body = table[row["id"]][2:]
        if needle == heading:
            exact.append(row)
            continue
        if alias:
            continue
        score = 80 if needle in heading else 8 if needle in body else 0
        hit = False
        for word in parts:
            if word in heading:
                score += 10
                hit = True
            elif word in body:
                score += 2
                hit = True
            elif word not in fallback_words(row):
                break
        else:
            if hit:
                ranked.append((score, row))
    return exact, [r for _, r in sorted(ranked, key=lambda entry: -entry[0])] + normal


def fallback_words(row):
    source = row["source"]
    return (
        fold(row["tag"] + " " + source + " " + ALIASES.get(source, "")).split()
        + fold(row["topic"] + " " + row.get("keywords", "")).split()
        + fold(row["guide"] + " " + row["en"]).split()
    )


def find(rows, query="", topic=None, scope=None, lang=None, *, edition="en"):
    """Return original records. The reading edition is independent of source filters."""
    tag = choose_edition(query) if edition == "auto" else edition
    exact, candidates = localized(rows, query, tag, topic, scope, lang)
    term = vocabulary().get(normalize(query))
    if term:
        candidates += original(rows, term, topic, scope, lang)
    return list({row["id"]: row for row in exact + candidates}.values())


def translated(row, tag):
    if tag == "en":
        return row["tag"], row["en"]
    return reading(tag)[row["id"]][:2]


def fragments(text):
    """Use character pairs for Han, kana and Hangul. Use fours for Latin runs."""
    runs = re.findall(
        r"[\u1100-\u11ff\u3041-\u3096\u309d-\u309f\u30a1-\u30fa\u30fc-\u30ff"
        r"\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7a3\U00020000-\U000323af]+"
        r"|[a-z\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u024f\u1e00-\u1eff]+",
        text,
    )
    for word in runs:
        length = 4 if unicodedata.name(word[0], "").startswith("LATIN") else 2
        for i in range(len(word) - length + 1):
            yield word[i:i + length]


def partial(rows, query, topic=None, scope=None, lang=None, *, edition="auto"):
    """Rank partial text overlaps using the frequency in the full reading edition."""
    text = normalize(query)
    if not text or re.fullmatch(r"[nvpq]\d+", text):
        return []
    tokens = tuple(dict.fromkeys(fragments(text)))
    if not tokens:
        return []
    tag = choose_edition(query) if edition == "auto" else edition
    data = reading(tag)
    possible = []
    counts = dict.fromkeys(tokens, 0)
    for row in rows:
        if data:
            heading, body = data[row["id"]][2:]
        else:
            heading, body = normalize(row["tag"]), normalize(row["en"])
        hits = {part: 3 if part in heading else 1 for part in tokens
                if part in heading or part in body}
        for part in hits:
            counts[part] += 1
        if hits and filtered(row, topic, scope, lang):
            possible.append((row, hits))

    def weight(hit):
        return sum(v * (4096 // (5 + counts[k])) for k, v in hit[1].items())

    return [(row, list(hits)) for row, hits in sorted(possible, key=weight, reverse=True)[:4]]


def main(argv=None):
    rows = read_notes()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("words", nargs="*", help="ID, search words or a creator name")
    parser.add_argument("--edition", choices=("auto", *EDITIONS), default="auto",
                        help="Search and print exercises in this edition. Auto detects Hangul, kana and Han text.")
    parser.add_argument("--lang", choices=sorted({row["lang"] for row in rows}),
                        help="Filter the language of the original source, independently of --edition.")
    for field in ("topic", "scope"):
        parser.add_argument("--" + field, choices=sorted({row[field] for row in rows}))
    parser.add_argument("--limit", type=int, default=4, help="Maximum notes to print (default 4)")
    parser.add_argument("--partial", action="store_true",
                        help="On no matches only, show up to four partial character overlaps. "
                             "These may be unrelated. Adds fragments to partial JSON results.")
    parser.add_argument("--json", action="store_true", help="Emit a JSON array")
    args = parser.parse_args(argv)
    if args.limit < 1:
        parser.error("--limit must be positive")
    query = " ".join(args.words)
    tag = choose_edition(query) if args.edition == "auto" else args.edition
    matches = find(rows, query, args.topic, args.scope, args.lang, edition=tag)
    pieces = {}
    if not matches and args.partial:
        hits = partial(rows, query, args.topic, args.scope, args.lang, edition=tag)
        pieces = {row["id"]: words for row, words in hits}
        matches = [row for row, words in hits]
    shown = matches[: args.limit]
    if args.json:
        if args.edition != "auto":
            shown = [dict(row, edition=tag, title=translated(row, tag)[0], test=translated(row, tag)[1])
                     for row in shown]
        if pieces:
            shown = [dict(row, fragments=pieces[row["id"]]) for row in shown]
        print(json.dumps(shown, ensure_ascii=False, indent=2))
        return
    if pieces:
        print("No full matches. These notes share characters with your query and may be unrelated.")
    else:
        print(f"{len(shown)} of {len(matches)} matches. These are proposed tests.")
    if not shown:
        print("Try fewer words, an English technical term or another --edition. "
              "Use --lang only to restrict the original sources.")
        if not args.partial and next(fragments(normalize(query)), None):
            print("Try --partial to inspect shared characters. The topic may be different.")
    for item in shown:
        name, test = translated(item, tag)
        print(f"\n{item['id']} · {name} · {item['topic']}")
        if pieces:
            print("Shared text · " + " · ".join(pieces[item["id"]][:5]))
        print(test)
        if tag != "en":
            print(f"EN · {item['tag']} · {item['en']}")
        print(f"{item['source']} · {SCOPES[item['scope']]} · {item['lang'].upper()}")
        print(item["href"])
        print(f"Guide  references/{item['guide']}.md")
        print(f"Related example  {SITE}{item['related']}")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf8")
    main()
