# Can an example hide in plain sight?

A team can list the games that taught it something. Naming what none of its searches found is harder. We need a list of possible examples drawn up independently of those searches. For this question we can make two such lists public.

## Where the question came from

In [a previous search](../borrow/), it mattered whether you fired an arrow once or twice. A player might hold the button, restart a wind-up or fire again while an earlier projectile is still in flight. Those are different tests. We wanted another source of questions besides reports of things going wrong.

A [Japanese DOTween demonstration](https://obecogames.com/dotween_docomplete/) starts a second move before a one-second move finishes. The end position depends on what the first move still owns. A developer can mean to keep the distance from each press. Another can mean to take the next press from wherever the object is now.

The distinction travels. A [Godot Timer](https://docs.godotengine.org/en/stable/classes/class_timer.html#class-timer-method-start) can restart its countdown. The [Tween documentation](https://docs.godotengine.org/en/stable/classes/class_tween.html) warns about two writers to one property. [Defold timers](https://defold.com/ref/stable/timer-lua/) return handles and can be cancelled. [Property animation](https://defold.com/manuals/property-animation/) also applies to UI elements. We cannot infer the intended behavior from the existence of a timer or a moving button. The [reading rule](reading.md) asks for a named second activation and something worth watching afterward.

## Where a search can go wrong

- [The TREC overview, section 2.1.3](https://trec.nist.gov/pubs/trec33/papers/overview_33.pdf#page=4) describes selection from the top of submitted lists and the risk around material that nobody judged. That gives us a reason to open some projects outside every shortlist.
- [Yilmaz, Kanoulas and Aslam](https://www.ccs.neu.edu/home/ekanou/research/papers/mypapers/sigir08b.pdf) investigate retrieval evaluation from sampled judgments. We use the simpler target of counting projects eligible for a specific test. We inspect every shortlisted project.
- [Statistics Canada](https://www150.statcan.gc.ca/n1/edu/power-pouvoir/ch6/5214809-eng.htm) explains how a sampled observation represents part of a population. [Penn State](https://online.stat.psu.edu/stat506/Lesson06) describes independent sampling within groups. We keep the sizes of the groups so that a quiet name can receive its proper weight.
- For a finite group read without replacement the unknown is an integer count of relevant projects. [Wang](https://doi.org/10.1080/01621459.2014.966191) studies exact intervals for that parameter. Our [plan](before.md) uses a conservative inversion of two tails with a correction for inspecting multiple groups. We make no claim of optimal length.

## Why these two shelves?

We looked for complete lists among [Game Off](https://itch.io/jam/game-off-2024), [js13kGames](https://github.com/js13kGames), [UNI JAM](https://itch.io/jam/unijam-1), [Phaser](https://github.com/phaserjs/examples) and [GDevelop](https://github.com/GDevelopApp/GDevelop-examples) as well as Godot and Defold. Public jam entries offer more complete games. Source publication, packaging and permissions can differ across entries. A Phaser example can be a single file. GDevelop also gives us a route into visual event sheets. We chose two catalogues with a comparable project boundary and short scripts we can inspect without downloading an executable. That choice makes our method especially weak at measuring art direction, authored animation and editor-only work.

We searched in English, Japanese, Korean and Chinese. Useful searches included `ゲーム アニメーション 途中 中断 キャンセル 連打`, `게임 UI 애니메이션 연타 중복`, `开源 游戏开发 比赛 game jam 开源名单`, `sampled judgments evaluation pooling bias` and `stratified sampling finite population total`. These are example searches, not a complete search log. Worldwide coverage cannot be inferred from the number of languages used.

## Rebuild the sampling frame

[Godot project convention](https://github.com/godotengine/godot-demo-projects/blob/64e8cd6dd1495acf1dfa1461d632b9b18abeab0e/README.md) · [Godot license](https://github.com/godotengine/godot-demo-projects/blob/64e8cd6dd1495acf1dfa1461d632b9b18abeab0e/LICENSE.md) · [Defold example convention](https://github.com/defold/examples/blob/8c6af7541c9ca10bed5481f82dda3d0a40fd7c39/README.md) · [Defold license](https://github.com/defold/examples/blob/8c6af7541c9ca10bed5481f82dda3d0a40fd7c39/LICENSE)

The pinned Defold tree puts category folders directly at the root. Its README shows another leading directory in a contribution example. We look for the actual project file anywhere in the tree. Individual examples can carry their own notices. Our results identify directories and locations in text. We distribute our checks and judgments. No game, art or script from either collection is bundled.

Save the public [Godot tree](https://api.github.com/repos/godotengine/godot-demo-projects/git/trees/ebf07882450a666e44dd9c3f50462543606d19ad?recursive=1) and [Defold tree](https://api.github.com/repos/defold/examples/git/trees/403bdaa02bc73068dd8999c1dd645b5a742a92a2?recursive=1) as local JSON. These links use the tree IDs. The earlier URLs used the commit IDs and returned those IDs in the response header. Both sets of entries matched exactly. The original script requires the tree IDs and stopped before scoring on its first run. Run from the repository root with Python 3.10 or later. Skip `--tree` for the offline replay once the rosters are published. Add `--write` with a tree to regenerate the selected roster.

```sh
python -B -S studies/again/frame.py G --tree godot.json
python -B -S studies/again/frame.py D --tree defold.json
```

## First reading

The [Godot roster](G.tsv) contains 140 directories. Fifteen names from each route gave us **34 distinct openings**. All three picked just one in common. In the remaining 106 directories, 54 names produced no search signal at all. We drew 12 of those and 24 of the other 52. This makes 70 packets to read in two different orders.

[Packet preparation](packets.py) reads the same tree and a private cache of pinned source as text. It fetched all 198 eligible scripts. One project reached the character limit. Both readers receive the same material. One starts from `north.txt` and one from `south.txt`. The packets contain keys and numbered lines. The directory list and scores are outside their instructions. Readings are AI judgments. Seeing a familiar codebase or inferring a topic from an identifier is possible.

To prepare local copies with network access, put `godot.json` in your working directory and run this from the repository root. Keep the source packets private and preserve the upstream notices. Once cached the same command works without `--fetch`.

```sh
python -B -S studies/again/packets.py G godot.json .local/frame-audit --fetch
```

## Second reading

[Both Godot judgments were saved](https://github.com/dlcksghl159/realism-lab/tree/d1cd2c85be630e8b4c74479a91a830c5d633d374/studies/again/godot/) before we scored the [Defold directories](D.tsv) or fetched any of their source text. The same budgets opened 35 different projects. One appeared on all three lists. The audit added 12 of the remaining 18 quiet names and 24 of the other 94. All 99 eligible scripts were available in full.

Two fresh AI readers received those 71 projects in their own orders with the same restrictions. For each collection the two order names are **north** and **south**. A key such as P015 refers to a single collection. To make this second set of packets, use the second tree and keep the same private work root.

```sh
python -B -S studies/again/packets.py D defold.json .local/frame-audit --fetch
```
