# The menu closed. Which tool is active?

OpenTTD [13.2](https://github.com/OpenTTD/OpenTTD/blob/d4df692a707dcc428e98b11dfe4c2e51c922d661/changelog.txt#L15) says a dropdown should close when focus leaves. Our [extra test](openttd-13.2.tsv) was to press Tab and check that the menu disappeared. Two patches later, [13.4](https://github.com/OpenTTD/OpenTTD/blob/7e457a367e67f4e1b7d28ebd769e3a649ea60175/changelog.txt#L4) addresses a toolbar option taking effect on focus loss. A menu could pass our check and still run a command.

**The two outcomes are different.** We looked for a later condition on the same visible fault. Among 20 repairs, reading a second patch added **zero** such cases. Counting the two menu outcomes as equivalent would change that answer.

## Try it in a game

Start with **Inspect** active and three beacons in stock. Open the toolbar, highlight **Beacon** and press Tab to move focus away. In this example, only an explicit choice should equip a tool. Click once on an empty tile.

| What to inspect | Cancel the preview on Tab | Equip the highlighted tool on Tab |
| --- | --- | --- |
| Menu immediately after Tab | Closed | Closed |
| Active tool | Inspect | Beacon |
| Effect of the next click | Read the tile, 3 left | Place a beacon, 2 left |

The first row is our proposed check. The last row exposes a change even if the game hides the active tool. This is an original example. We did not run either game or establish how the two OpenTTD changes were related.

## What could the first statement tell us?

One AI reader wrote an extra test for each repair, called an anchor, before opening the next patch. A fresh AI reader reviewed possible matches without seeing the tests. The first reader then scored the tests against the locked judgments. Either reader could have prior knowledge of the games.

[Plan](https://github.com/dlcksghl159/realism-lab/blob/a6a74b6766e63ec403eef88aa1ddf2ffc94d6c14/studies/patch-notes/again/before.md) · [First lists](https://github.com/dlcksghl159/realism-lab/blob/e1a0927fed9fb26a7a770b8e49fd7b58f8666a2f/studies/patch-notes/again/first.md) · [Second lists](https://github.com/dlcksghl159/realism-lab/blob/a46666b296995152a1d9a0a35d6f032cbd281ec7/studies/patch-notes/again/second.md) · [Review before revealing the tests](https://github.com/dlcksghl159/realism-lab/blob/8b422b21c65cf3458c2a943dc7f97b11900d21a2/studies/patch-notes/again/discovery.md)

Count an anchor once if a later correction adds a condition. Count it again as missed if the extra test fails to exercise that condition or check the required result. Each cell shows **one patch → two patches**, cumulatively.

| Starting release | Anchors | Absent from statement | Still missed after extra test |
| --- | ---: | ---: | ---: |
| OpenTTD 13.1 | 5 | 0 → 0 | 0 → 0 |
| OpenTTD 13.2 | 11 | 0 → 0 | 0 → 0 |
| Wesnoth 1.18.1 | 4 | 0 → 0 | 0 → 0 |
| Wesnoth 1.18.2 | 0 | No comparison | No comparison |
| **Combined** | **20** | **0 → 0** | **0 → 0** |

The [review](discovery.md) covered 108 entries in eight releases. Of 40 anchor and release pairs, 30 yielded no candidate. The remaining pairs produced 15 [links](links.tsv) to 11 distinct items. Twelve links concerned related symptoms, one concerned a different requirement and two were doubtful. No link met the same-fault rule. This leaves the value of the proposed tests unmeasured. Silence cannot establish whether the fixes held.

## What would change the decision?

Each [doubtful link](scores.tsv), if admitted, adds a condition missing from both the original statement and the proposed test. Each row uses all 20 anchors.

| Links admitted | Missing from statement | Still missed | Extra anchors found on second pass |
| --- | ---: | ---: | ---: |
| Strict matches only | 0 → 0 | 0 → 0 | 0 |
| Also padding | 1 → 1 | 1 → 1 | 0 |
| Also toolbar | 0 → 1 | 0 → 1 | +1 |
| Both | 1 → 2 | 1 → 2 | +1 |

- **Padding, first pass.** The [13.1 clear button](https://github.com/OpenTTD/OpenTTD/blob/7f987c8d3aaa0dc1648d1351f3bcc7188d2be3a7/changelog.txt#L6) ignored padding. We proposed 200% interface scale. The [13.2 width calculation](https://github.com/OpenTTD/OpenTTD/blob/d4df692a707dcc428e98b11dfe4c2e51c922d661/changelog.txt#L14) involves controls whose widths are synchronized. The note leaves the button unnamed. Our test could run with independent widths.
- **Toolbar, second pass.** The Tab test left both the toolbar location and the resulting selection unchecked. This link alone changes the decision. The [default tool after two closes](https://github.com/OpenTTD/OpenTTD/blob/7e457a367e67f4e1b7d28ebd769e3a649ea60175/changelog.txt#L7) was another, separate symptom.

Patch 3 appears in both windows. Assigning each qualifying item to the latest matching anchor gave the same [totals](totals.tsv) in every row. The two disputed items belong to separate anchors. No later item added to an already counted miss. Dropping the three debatable simulation cases in the [first](first.md) and [second](second.md) lists after scoring leaves 17 anchors and the same gains.

**Decision.** The planned rule required at least one additional missed anchor under both ways of assigning evidence. The strict comparison gives no reason here to require a second pass. The broader toolbar reading clears that threshold. For the practical test, inspect the side effect as well as the closing menu.

## Replay

From the repository root with Python 3.10 or newer, run

```sh
python -X utf8 -B -S studies/patch-notes/again/check.py
```

Add `--table` to print the totals. Add `--sources` to check the [source lines and hashes](sections.tsv) against the pinned releases in memory. Each hash covers the original bytes through the last listed line, including its line ending. The [script](check.py) checks file integrity and recalculates counts from recorded judgments. A reader must still decide whether the links and proposed tests fit.
