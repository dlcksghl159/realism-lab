"""Search proposed game development tests in the installed field notes. Never visits a URL."""

import argparse
import json
import re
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


def find(rows, query="", topic=None, scope=None, lang=None):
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


def main(argv=None):
    rows = read_notes()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("words", nargs="*", help="ID, search words or a creator name")
    for field in ("topic", "lang", "scope"):
        parser.add_argument("--" + field, choices=sorted({row[field] for row in rows}))
    parser.add_argument("--limit", type=int, default=4, help="Maximum notes to print (default 4)")
    parser.add_argument("--json", action="store_true", help="Emit a JSON array")
    args = parser.parse_args(argv)
    if args.limit < 1:
        parser.error("--limit must be positive")
    matches = find(rows, " ".join(args.words), args.topic, args.scope, args.lang)
    shown = matches[: args.limit]
    if args.json:
        print(json.dumps(shown, ensure_ascii=False, indent=2))
        return
    print(f"{len(shown)} of {len(matches)} matches. These are proposed tests.")
    for item in shown:
        print(f"\n{item['id']} · {item['tag']} · {item['topic']}")
        print(item["en"])
        print(f"{item['source']} · {SCOPES[item['scope']]} · {item['lang'].upper()}")
        print(item["href"])
        print(f"Guide  references/{item['guide']}.md")
        print(f"Related example  {SITE}{item['related']}")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf8")
    main()
