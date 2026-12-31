# A test we could settle before opening the reports

The [first study](../portable/) suggested a possible advantage from reading a controller label before choosing a handheld screen test. In Germany's game awards we had **only one chance for that advice to beat always checking type**. Leaving that game out would erase even a perfect result.

We recorded this [limit on the design](https://github.com/dlcksghl159/realism-lab/blob/de8741f16b4e30287f6c240a31a90bd0313ea828/studies/horizon/preis/reach.md) before requesting any of the new Deck reports. We went ahead because a [second question](https://github.com/dlcksghl159/realism-lab/blob/46dd0a55626feed06ac79d5a7f2b539739e3bf60/studies/horizon/preis/before.md) remained. Could two games with the same clues require opposite checks?

## What happened to that one chance?

The [German nominations](before.md#a-different-jury) for story and graphic design covered 15 games in 2024–26. Under our [title rule](reach.md), 11 matched a Steam base game. Ten advertised full controller support. The [frozen choices](https://github.com/dlcksghl159/realism-lab/blob/de8741f16b4e30287f6c240a31a90bd0313ea828/studies/horizon/preis/choices.tsv) sent all ten to a type check. Only [The Bear](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=3118630) went to the button symbol check. **Its list of Deck findings was empty.** [Mini Mini Golf Golf](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=3188050) passed for type and had no recognized symbol finding.

| Year | Matched | Both answers | Type warning only | Both pass |
| --- | ---: | ---: | ---: | ---: |
| 2024 | 4 | 3 | 1 | 2 |
| 2025 | 4 | 3 | 1 | 2 |
| 2026 | 3 | 3 | 0 | 3 |

[Ad Infinitum](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=1234430) and [Vampire Therapist](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=2481020) had the two warnings. The label, always checking type and checking type for story nominees each found both. Reversing the label or always checking symbols found zero. All nine complete games went to type under the label. Preserving the number of type checks per year left exactly one assignment.

The label's lead over type was zero and its lead over symbols was two. After any one deletion the worst margins were zero and one. Allow the three missing answers to vary and the respective margins across 11 games range from −1 to +1 and +1 to +2. Keep the original decision to leave this rule out.

## Could identical clues force a miss?

Among 38 games with both answers across the two juries, no pair sharing a label and section needed opposite checks. Another six games had ten missing fields in total. We allowed all 1,024 ways of filling them, using the same answer for each game in every comparison.

| Full support | Section | Festival games | German games | Possible minimum misses if both use one choice per row |
| --- | --- | ---: | ---: | ---: |
| Yes | Story | 13 | 4 | 0–1 |
| Yes | Visual | 11 | 4 | 0 |
| Yes | Both | 2 | 2 | 0 |
| Other | Story | 2 | 0 | 0–1 |
| Other | Visual | 5 | 0 | 0–1 |
| Other | Both | 0 | 1 | 0 |

With hindsight, a shared rule could miss **zero to three** warnings. Letting each jury set its own rule would save **zero** in every completion. Two of the three uncertain rows have games from only one jury.

The remaining row explains the distinction. Suppose Mini Mini Golf Golf received a symbol warning. Its type pass would make it disagree with three earlier story nominees. It would also disagree with both German games that warned on type. Even the German list alone would already force one miss. This is a possible answer to a missing field. We observed no such warning.

## Before spending another review slot

Run `python -B studies/horizon/preis/reach.py` on the choices alone. A rule that must survive one deletion needs at least two assignments away from each fixed choice. Check that requirement while the answers are hidden.

Run `python -B studies/horizon/preis/check.py` to replay [this snapshot](reports.tsv) from 31 December 2026 with Python 3.10 or newer. It reuses the [original scoring code](../portable/check.py), retains all exclusions and reads the two sets of saved findings offline. The bounds describe possible reviewer warnings. They say nothing about their probability or the effect on a player.
