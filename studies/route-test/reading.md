# How one omitted report changes the reading list

The [scouting guide](../../skills/realism-lab/references/scouting.md) asks where the next question comes from. Here a second piece of software assigns its own actions to the same keys as the game. We tried the instructions for operating it. The actionable decision was which three operations to add to a text-field test.

## What was fixed

[Scope](scope.md) → [menu and scoring](plan.md) → [page judgments](manuals.tsv) → [chosen lists](locked.md) → [primary](primary.tsv) → [extension](extension.tsv) → [stress plan](stress.md) → [remaining records](rest.tsv). These are internal work records. One assistant made all judgments. We knew Enter might do two jobs before searching. We saw aggregate sizes for the first two projects before preparing the menu. The four manuals preceded the issue titles. Current instructions can postdate older reports, and the projects may use some of the libraries being documented.

Each page gives one grade per operation. Rank first by how many of the two pages give direct support, then by how many give partial support. Require at least one direct page. The first three were **ACH** for implementation and **BEF** for operating the keyboard. The budget prices each check equally, regardless of how long a reproduction takes. A page supplying many details can influence more than one choice. We did not compare reading time.

## Recreate the frame

On 30 December 2026 we queried GitHub's public `GET /search/issues` endpoint, with `per_page=100`. Use each of `ddnet/ddnet`, `luanti-org/luanti`, `ppy/osu` and `OpenRA/OpenRA` in place of `PROJECT`. Each line gives the value of `q`.

```text
is:issue in:title repo:PROJECT created:2018-01-01..2025-12-31 IME OR IMEs OR "input method"
is:issue in:title repo:PROJECT created:2018-01-01..2025-12-31 Chinese OR Japanese OR Korean OR CJK
```

Each result fit on one page. No response indicated incomplete results. We required a case-insensitive match to `\b(?:IMEs?|input method)\b` or `\b(?:Chinese|Japanese|Korean|CJK)\b` in the respective titles. From 48 returns we removed [three failed word matches](reports.md#after-the-first-two-comparisons) and one duplicate, keeping the technical match. The [index](index.tsv) gives the IDs before and after these decisions. Titles can change. Reports outside these English terms, unavailable reports, other repositories and private support channels are outside this frame.

After sorting by issue number we used all six or fewer per project and route. Otherwise we took six centered ranks. Only the two osu! lists needed sampling. We read public issue titles and opening descriptions using the issue page or its public API entry. Some pages also displayed comments. We excluded them, attachments and linked work from scoring. The [case notes](reports.md) link each decision. The checker can verify the saved choices, arithmetic and membership. It cannot verify a reading against a changing page.

## A thin comparison

A report scores once if any extra operation applies directly. Exclude the whole report if the routine spelling check Z already applies directly, as in [osu! 8439](https://github.com/ppy/osu/issues/8439). Possible matches remain separate.

| Direct extra operations | Project reports | What distinguishes them |
| --- | --- | --- |
| B and J | [DDNet 1008](https://github.com/ddnet/ddnet/issues/1008), [10090](https://github.com/ddnet/ddnet/issues/10090) | Switching an active layout. Shift persisting after release. Only B was selected. |
| AB | [osu! 11573](https://github.com/ppy/osu/issues/11573) | Starting in a different mode and changing it during use. Both lists match this report. |
| C | [osu! 25851](https://github.com/ppy/osu/issues/25851) | The unconfirmed reading should already be visible. |
| BF | [osu! 28274](https://github.com/ppy/osu/issues/28274) | Finishing a Vietnamese word with Space and then switching modes. B alone reaches the report. |

Only two of the first 18 had any direct mark, triggering the 13-report extension. The direct scores in [the main table](README.md) also hold for distinct project and operation pairs. At **two tests** the extension still ties on reports, but AC covers two pairs and BE only one. At **one test** either A or C reaches one extension report. B reaches two and E zero. Choosing a tied leader can reverse the result.

A uniform choice among all 220 triples covers zero, one or two primary issues in 120, 90 or 10 choices respectively. In the extension 56 choices reach zero, 84 reach one, 69 reach two and 11 reach three. These are counts of menus. No sampling model for people or reports is implied.

- Require the field to be identified in 1008 and the primary result ties at zero. Dropping DDNet from the combined sample leaves 2 to 2. Dropping Luanti or OpenRA leaves 2 to 3. Dropping osu! leaves 0 to 1. Implementation comes first in these comparisons.
- No language-title report yields an extra direct match. The good draft followed by a broken returned message in [Luanti 13813](https://github.com/luanti-org/luanti/issues/13813) calls for checking the outgoing and returned values too. None of the field tests does that.
- Promote two ambiguous passages as [planned](stress.md) and ACF, ACH and ACJ tie for implementation. ACF beats BEF in the extension by 3 to 2. ACJ ties the primary result at one each. If every possible outcome counts, including possible Z for exclusion, ACH beats BEF 2 to 1 in the extension.
- The [full table](comparisons.tsv) includes every tied list. For manuals, `wide` accepts partial support. For issues, `field` discounts 1008, `routine` accepts possible Z, `actions` accepts possible extra operations, `wide` does both and `repeat` allows counting an issue already reached by Z. The extra F match under `repeat` is 8439.

## What the sample left out

The four remaining technical headings yielded [accepting with Enter](https://github.com/ppy/osu/issues/17231) and [candidate placement at changed display scale](https://github.com/ppy/osu/issues/30919). The nine remaining language headings gave no direct match. The only additional match for the keyboard guides depends on the short Enter report. If the title alone is too little evidence of conversion, both lists miss every skipped item. A simple post hoc list of confirmation, cancellation and shortcut clashes (FGJ) also reaches that report and scores one in each planned sample.

**Placement was already in the [SDL tutorial](https://wiki.libsdl.org/SDL2/Tutorials-TextInput).** Our choice of three excluded it. As a further check after seeing the miss, remove weak evidence from the tiebreak (`pages` in the table). D, G, H, K and L tie for the last slot. The first in menu order gives ACD. It reaches the placement report and ties BEF on the omitted set. Each list gives a different build check.

In all ten technical headings two reports favor BEF, one favors ACH and seven are neutral. Choose six of ten and six of fifteen in every way. The language choices just repeat the result 5,005 times.

| Reports used | ACH ahead | Tie | BEF ahead |
| --- | ---: | ---: | ---: |
| Extension alone | 105,105 | 385,385 | 560,560 |
| Including the first two projects | 0 | 105,105 | 945,945 |

## Would fitting the old reports have helped?

We looked back after seeing all cases. Only **BCJ** covers all five direct extras in the 31 selected reports. The two missed operations, D and F, both escape it. This unique fit depends on DDNet. Without that project eleven lists tie, three of which reach one missed operation.

We [planned a replay](replay-plan.md) of all 210 distinct technical splits to challenge this example. For each, fit the highest-scoring triples to the selected reports. Score each triple on the omitted four. Compare each fixed manual list to the full range of those scores.

| Fixed list on omitted cases | Above every tied fit | Within range | Below every tied fit |
| --- | ---: | ---: | ---: |
| ACH | 50 | 124 | 36 |
| BEF | 77 | 133 | 0 |
| ACH after discounting 1008 | 80 | 130 | 0 |
| BEF after discounting 1008 | 127 | 83 | 0 |

These splits overlap heavily. All variable cases come from one tracker. The fitting rule also spends slots on the same primary projects in every split. It has a different task and evidence budget. A good fit to the existing list is weak grounds for removing a check proposed by someone operating another part of the system.

**Repeat the method.** Pick one gesture shared by two systems. Read a user's guide to the second system. Write when the gesture changes meaning. Freeze a few checks before opening reports, then inspect at least one skipped operation. Keep a check if it changes which evidence you need from the build.
