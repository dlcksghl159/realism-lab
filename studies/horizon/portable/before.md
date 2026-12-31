# Which screen test gets the next ten minutes?

A game is moving to a handheld. You have one review slot per game. Inspect **type** or **button symbols**? Would it help to read the store's controller label first?

This is a test of [how we choose questions](../../../skills/realism-lab/references/scouting.md). The [earlier forecast](../../forecast/) chose checks from repair histories. Here the selector gets a public feature label or the subject of a festival nomination. A separate compatibility review supplies the answers. All three records can change at different times. The test concerns a present choice with the answers hidden, without assuming we can predict a future release.

## What stays hidden

Written on 31 December 2026 before requesting the finalists' store labels or Deck reports. One researcher saw the roster, [Valve's criteria](https://partner.steamgames.com/doc/steamhardware/compat) and five excluded pilots to check access, missing items and field names. The pilots were Steam apps 620, 22380, 289070, 281990 and 47810. Two of these showed a symbol warning, one of them also a type warning. This is a purposeful comparison with a known source of examples. There is no independent blind reviewer.

1. Freeze this plan and [the roster](finalists.tsv).
2. Match titles and save all choices before opening **any** finalist's Deck report. Use Steam's public store search for names and IDs, then `appdetails` with basic fields and categories only. Keep the base game with the same title, ignoring punctuation, capitalization and trademark marks. Resolve any ambiguity through a direct link from the festival or developer. Leave uncertain and absent matches out and show each reason. Count a listed game even if release or review is pending. Never substitute a sequel, demo, edition with different content or another nominee.
3. Request each matched game's public [Deck report](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=620) once, retrying transport errors only. Save the two findings and their source fields. Keep the same choices if a report is unavailable.

Use all Excellence in Narrative (N) and Excellence in Visual Art (V) finalists including winners in the [2023](https://igf.com/archive-2023/), [2024](https://igf.com/archive-2024/) and [2025](https://igf.com/archive-2025/) Independent Games Festival archives. Leave out honorable mentions. Venba and Consume Me each get one slot across two nominations (NV). That makes 36 entries and 34 games. Count each game equally. The festival selects the field and [Valve prioritizes frequently played games](https://partner.steamgames.com/doc/steamhardware/compat). Review coverage can still favor popularity.

## Two questions

- **T** Can you read the smallest interface text at handheld size? [Valve](https://partner.steamgames.com/doc/steamhardware/compat) specifies a 9 pixel minimum character height at 1280 × 800 and a 30 cm viewing distance.
- **G** Does the pictured button match the active control? The [art for a prompt can depend on the physical binding](https://partner.steamgames.com/doc/features/steam_controller/getting_started_for_devs) even when the action itself works.

Read only `results.resolved_items` for Steam Deck. Strip the prefix `#SteamDeckVerified_TestResult_` from `loc_token`. Each explicit warning scores 1 and its corresponding pass scores 0.

| Test | Warning | Pass |
| --- | --- | --- |
| T | `InterfaceTextIsNotLegible` | `InterfaceTextIsLegible` |
| G | `ControllerGlyphsDoNotMatchDeckDevice` | `ControllerGlyphsMatchDeckDevice` |

A missing or conflicting pair of tokens for a test leaves that test unknown. Ignore the overall badge, keyboard entry, whether the controller works and reports for other hardware. The score measures recovery of a reviewer warning. It cannot tell us the offending text, how many players struggled, how long either check takes or which fix matters more.

## Choices before opening reports

| Rule | Choose T when | Otherwise |
| --- | --- | --- |
| **Controller label**, primary | The categories include Full controller support (ID 28) | G |
| Reverse the label | The categories lack 28 | G |
| Festival | The game has an N nomination, including NV | G |
| Type throughout | Always | G unused |
| Symbols throughout | Never | G |

A team advertising full support may have checked the prompt artwork already. That leaves a change of scale worth inspecting first. The reverse rule tests whether more controller prompts instead create more chances for a mismatch. The festival rule bets that story-heavy works put more weight on reading. These are hypotheses. Keep partial support (18) separate from no such label in the record. A failed category request leaves the game outside the comparison.

## Decide

Report all 34 dispositions. Among games with **both** findings, count type only, symbols only, both and neither. Score the five choices overall and by year. One slot finds at most one warning even when both apply. Show opportunities missed against choosing correctly with hindsight. Put the primary result beside every way of giving the same number of type slots to games within each year. Count allocations with a score at least as high. This tests whether the assignment matters beyond the mix of questions.

Give the controller label a place in the next review only if it beats **each** fixed question after dropping any one complete game and its lead over both stays positive across every completion of missing findings among matched games with known categories. For bounds let each unknown take 0 or 1, keeping each value identical across rules. Show the signed margins. A tie, no complete games or an unresolved advantage stops adoption. The other rules are comparisons only.

Finally group complete games by the two clues available to the selector, presence of 28 and section N, V or NV. A type-only warning and a symbol-only warning in the same group force opposite choices. Sum the smaller such count per group to bound misses even with hindsight for anyone using those two clues alone. If a conflict occurs, show the first pair in roster order and ask what an actual screen or control binding could add.
