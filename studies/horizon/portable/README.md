# What should we check on a handheld?

A game advertises full controller support. Check the **size of the type** first. For any other game, check whether the **pictured button** matches the control. How well does that advice spend one review slot per game?

It caught all four warnings in 29 games with answers to both questions. **We would still leave the advice out.** One extra warning gave it the entire lead over always inspecting type. Four of the seven games sent to the symbol check had a missing answer.

## Before opening the answers

We published [the plan and roster](https://github.com/dlcksghl159/realism-lab/tree/104ad9118f3cc3edbd2d54fbc06b43a85245412b/studies/horizon/portable) first. Then we published [the choices](https://github.com/dlcksghl159/realism-lab/blob/573f68e3bb4b546dee567c2de658cc7e01270263/studies/horizon/portable/choices.tsv) before requesting Steam Deck reports. This hid the answers during selection. The labels and reviews share a platform and can refer to different builds.

We took 36 art and narrative nominations at the [2023](https://igf.com/archive-2023/), [2024](https://igf.com/archive-2024/) and [2025](https://igf.com/archive-2025/) Independent Games Festivals. Two games appeared twice. Of 34 distinct games, 33 matched a base game in the US English Steam search. [Butterfly Soup 2](https://igf.com/entry/2023/butterfly-soup-2) had no match. The festival pointed to itch.io. We kept the empty row.

## Where the apparent success came from

[Valve checks](https://partner.steamgames.com/doc/steamhardware/compat) cover interface legibility and agreement between the input in use and the symbols on screen. We counted an explicit warning in the chosen field once. A general compatibility rating cannot answer either question on its own.

| First check by store label | Games | Type only | Symbols only | Both warn | Both pass | Incomplete |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Type, full support | 26 | 3 | 0 | 0 | 23 | 0 |
| Symbols, partial support | 5 | 0 | 1 | 0 | 2 | 2 |
| Symbols, neither label | 2 | 0 | 0 | 0 | 0 | 2 |

The type warnings in complete reports came from [Citizen Sleeper](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=1578650), [1000xRESIST](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=1675830) and [Closer the Distance](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=1991300). The single symbol warning came from [Anthology of the Killer](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=3212530). Remove it and the controller label ties always checking type.

| Warnings found | 2023 | 2024 | 2025 | Total | Missed |
| --- | ---: | ---: | ---: | ---: | ---: |
| Complete games | 9 | 10 | 10 | 29 | — |
| Controller label | 1 | 2 | 1 | 4 | 0 |
| Reverse the label | 0 | 0 | 0 | 0 | 4 |
| Type for narrative nominees, symbols for the rest | 1 | 2 | 1 | 4 | 0 |
| Always type | 1 | 1 | 1 | 3 | 1 |
| Always symbols | 0 | 1 | 0 | 1 | 3 |

The label gave type 8 of 9 slots in 2023, 8 of 10 in 2024 and all 10 in 2025. Hold those counts fixed. There are 9 × 45 × 1 = 405 assignments. **64 find all four**, including the original assignment. In 2025 every assignment necessarily finds the type warning. No pair sharing the same festival section and full support status required opposite choices. The minimum unavoidable misses with those clues and hindsight is zero.

## Four incomplete reports

[Afterglitch](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=594030), [How Deep Is the Dark Water?](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=3568480) and [The Wreck](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=1687960) returned empty Deck item lists. [No Case Should Remain Unsolved](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=2676840) carried a type warning and no answer about symbols.

The first three games can each move the label's lead over always checking type by −1 to +1. The fourth can only add −1 or 0. Starting at +1 gives **−3 to +4** across all 33 matches. The lead over always checking symbols stays at +3 because both rules check symbols in all four incomplete cases. Neither the deletion test nor the missing answers justify adopting the label. These are bounds on warnings, with no estimate of how many people would struggle.

## Which observation would help next?

We asked this after scoring. The label and festival rules chose different checks on 11 complete games. Every one passed both. Two more disagreements remain unresolved. The Wreck needs both answers. For [No Case Should Remain Unsolved](https://store.steampowered.com/app/2676840/), one answer suffices.

When selecting a fragment of testimony on Deck, is a button shown? If so, does it match the active control? If a future review supplies a symbol pass, the festival rule leads the label 5 to 4 across 30 complete games. A symbol warning ties them at 5. A missing prompt or an inapplicable test leaves the question open. A local play check could guide the next drawing without filling a missing Valve record.

## Repeat the count

Run `python -B studies/horizon/portable/check.py` from the repository root with Python 3.10 or newer. It uses only [finalists](finalists.tsv), [choices](choices.tsv) and [reports](reports.tsv). The [plan](before.md) defines the fields. The controller column keeps IDs 28 and 18 only. A dash in either token field means there was no recognized answer.

For a new sample, search by [title](https://store.steampowered.com/api/storesearch/?term=Citizen+Sleeper&l=english&cc=US), inspect [store categories](https://store.steampowered.com/api/appdetails?appids=1578650&l=english&cc=US&filters=basic%2Ccategories) and save every choice before opening the reports. These public JSON links can change. The tables capture 31 December 2026. Valve [prioritizes widely played titles](https://partner.steamgames.com/doc/steamhardware/compat), so equal weight inside this festival sample cannot guarantee equal coverage.
