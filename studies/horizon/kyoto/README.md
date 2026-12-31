# Why stop with three reports left?

We wanted to choose a handheld screen test from a game's award nomination. If it won attention for visuals, inspect the type. If it stood out for sound, inspect the button symbols. A player responding to a sound might need the right button quickly.

We gave ourselves **six reports to test that advice on 13 games**. Three reports in, we stopped. The remaining budget could tell us more about those games. It could no longer establish the lead we required.

## Which six would you open?

The [Japanese BitSummit nominations](before.md#one-question-per-game) gave us seven visual design games and seven sound design games. [Hauntii](../portable/choices.tsv) had already appeared in an earlier study. We published the [roster and decision rule](https://github.com/dlcksghl159/realism-lab/tree/93d47402b6106e36fd2bee1b1569db8f2914f010/studies/horizon/kyoto/) before requesting controller labels. Then we published [the assignments and first choice of reports](https://github.com/dlcksghl159/realism-lab/blob/d14873cd0deec68ddb9a7eb5ee81b2ffb82d4de8/studies/horizon/kyoto/choices.md) before opening any new Deck report.

Every eligible game advertised full controller support. Our [earlier rule](../portable/before.md) therefore agreed with always checking type. Both alternatives made exactly the same choices. The award rule differed from them **only on the seven sound games**. Any answer on a visual nominee would give all three rules the same score.

A simple way to spend six slots is to alternate between the sections. Even if all three sound games favored the new rule, four unopened ones could overturn the result. The [calculation before the first call](choices.md) found only **133 of 1,716** sets that could establish a lead. Each included at least five sound games. The first six sound nominees in organizer order made our initial shortlist. We opened one report at a time.

## What each answer changed

One point goes to a rule if its chosen field carries an explicit [Valve warning](https://partner.steamgames.com/doc/steamhardware/compat). Subtract the score from always checking type, then allow the removal of any one game. The range below gives all possible margins after that worst removal. The last column asks how high the lower end could rise if all remaining calls went our way.

| Latest report opened | Type | Symbols | Possible margin | Best lower bound within budget |
| --- | --- | --- | ---: | ---: |
| None | — | — | −7 to +6 | +4 |
| [Bits & Bops](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=1929290) | Pass | Pass | −6 to +5 | +3 |
| [Earthion](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=3597580) | Pass | Pass | −5 to +4 | +2 |
| [Electro Bop Boxing League](https://store.steampowered.com/saleaction/ajaxgetdeckappcompatibilityreport?nAppID=3211280) | Warning | Pass | −5 to +2 | 0 |

The third report put the new rule one point behind. Even three perfect calls would leave one unexamined sound game. Allow one loss there and remove one favorable game. We get **−1 + 3 − 1 − 1 = 0**. We needed a strict lead.

The answer remains **unresolved within budget**. If all four remaining sound games favored symbols, the new rule would still lead by two after removal. We left all four unopened, along with the six visual games. The one observed type warning does not identify which lettering caused trouble or whether it served a sound cue.

## Replay

From the repository root, run `python -B studies/horizon/kyoto/check.py --before` to choose reports from assignments alone. Drop `--before` to replay the [three archived responses](reports.tsv) and verify the stopping point. Both runs use local files and Python 3.10 or newer. The snapshot is from 31 December 2026.
