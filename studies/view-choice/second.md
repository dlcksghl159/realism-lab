# Checking the saved views in a second archive

[Artist’s guide](README.md) · [Plan before either table](https://github.com/dlcksghl159/realism-lab/blob/6b851f6c7fb9fc06bfa9b6527a59e29a7760553b/studies/view-choice/before.md) · [Predictions before S1](https://github.com/dlcksghl159/realism-lab/blob/b95510587795de023be99d4f528d19ed029ab64c/studies/view-choice/first.md#choices-saved-before-opening-the-second-table) · [DEMOS checks](method.md)

## Source and credit

Kaat Alaerts, Evelien Nackaerts, Pieter Meyns, Stephan P. Swinnen and Nicole Wenderoth, 2011. [Table S1](https://doi.org/10.1371/journal.pone.0020989.s001) from [Action and Emotion Recognition from Point Light Displays](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0020989). The [PLOS Figshare record](https://api.figshare.com/v2/articles/136075) lists version 1 under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). The other input is [DEMOS by Mingming Zhang and colleagues](method.md#source-and-credit), also CC BY 4.0.

We transcribed only the percentages in the last column, the emotion task with 32 viewers. In [s1.tsv](s1.tsv) we retained the printed actor, action and state, and put all three views on one line. The first display number identifies the front view. The next two identify the intermediate and side views. The [methods](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0020989#s2) give angles of 0°, 45° and 90°. We calculated the comparisons and drew the figures. No individual responses or clips are included.

The repository download returned HTTP 429. The [publisher’s PDF](https://journals.plos.org/plosone/article/file?type=supplementary&id=10.1371/journal.pone.0020989.s001) matches the repository’s 124,401 bytes and MD5 `7ab975fb1e0248582bcc746f8e96d5da`. Its SHA-256 is `75d39e683649fc68b364dce646879d7c5b5ee998affe43a57d3819ee8af8e05f`. Two independent visual readings of the rendered pages agreed. A separate text extraction matched all 72 display numbers, labels, perspectives and emotion percentages, including the triplet split between pages at displays 35 and 36.

## Planned comparison

We matched the three views by actor, action and printed state. There were 24 complete triplets, zero repeated or conflicting keys within the table, zero missing views, zero invalid percentages and zero exclusions. All choices use these same takes. The design pairs each target with both other angles of a neutral lead-in. S1 supplies one value per target, with no breakdown by lead-in. We used those whole percentages directly. We cannot isolate the effect of the target angle from the two possible lead-ins or recover the individual votes.

Each row below averages six takes, one per actor and action, in percent correct. Neutral means the viewer correctly judged that the expression stayed the same.

| Printed state | Front | 45° | Profile | All views |
| --- | ---: | ---: | ---: | ---: |
| Happy | 60.00 | 55.50 | 54.50 | 56.67 |
| Sad | 80.33 | 78.17 | 72.83 | 77.11 |
| Angry | 86.00 | 87.00 | 88.67 | 87.22 |
| Neutral | 78.83 | 85.50 | 81.67 | 82.00 |

For each rule we averaged within happy, sad and angry, then averaged those three means. Neutral remained separate. In DEMOS, [scores.tsv](scores.tsv) already holds the predictions made without each target actor. In S1, [locked.tsv](locked.tsv) fixes each choice using **all** DEMOS actors. The six tie orders in that file agree everywhere. No saved rule always chose one fixed view.

The next table gives the earlier recognition rule’s change in percentage points. Each omission keeps all three expressive states. F and M identify individual actors. Removing one actor leaves the other.

| Left out of S1 | Takes | Over 45° | Over front | Over profile |
| --- | ---: | ---: | ---: | ---: |
| None | 18 | +2.22 | +0.33 | +3.78 |
| F | 9 | −3.00 | +1.56 | −2.44 |
| M | 9 | +7.44 | −0.89 | +10.00 |
| Walk | 12 | +2.67 | −0.08 | +5.92 |
| Jump | 12 | +0.83 | +0.50 | −0.17 |
| Kick | 12 | +3.17 | +0.58 | +5.58 |

To check the third of a point against front by hand, look at the six angry triplets. The 45° scores for F differ from front by −3 on the walk, −3 on the jump and −2 on the kick. For M the changes are +10, +3 and +1. The other twelve takes use front either way. The sum of the changes is six points divided across eighteen takes.

[transfer.tsv](transfer.tsv) includes all four rules and all three fixed views for both archives. The `omit` column names the removed actor or action. The `shared` group gives the expressive mean. The `Neutral` group uses the same omissions for inspection. The `n` columns count angle choices. The `vs` columns give changes from fixed angles in percentage points. Wins, ties and losses count takes, including unchanged choices. `fall10_45` counts losses of at least ten points from 45°.

[decisions.tsv](decisions.tsv) records each planned test, with 1 for pass. In each archive `both` requires positive gains over front and 45°, and `quiet` allows a loss of at most two points to 45° on all neutral takes. `S1_actors` and `S1_actions` require both gains to stay positive under every single omission of that kind. No rule passed all six checks. The reported profile comparisons do not enter this decision.

## A discrepancy in the summaries

We made this extra check **after** opening S1. With four answers available, subtracting 25 points from each all-view mean gives different values from the [article’s above-chance results](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0020989#s3). All entries here are percentage points above 25%.

| State | Printed labels | Article | Group by position only |
| --- | ---: | ---: | ---: |
| Happy | 31.7 | 44.2 | 44.2 |
| Sad | 52.1 | 45.8 | 45.8 |
| Angry | 62.2 | 58.6 | 58.6 |
| Neutral | 57.0 | 54.3 | 54.3 |

The first walk lists neutral, sad, happy and angry. Assigning that order to every actor and action reproduces all four article values to one decimal place, while disagreeing with **11 of 24** printed triplet labels. The correspondence cannot establish what happened. The article might use a different aggregation or sample. We cannot verify the state of each original performance from these summaries.

[positions.tsv](positions.tsv) shows this hypothetical grouping separately. Earlier recognition would then gain 4.50 points over 45° and 1.28 over front, yet still lose 0.67 to front with F alone. With M alone, the change against 45° would flip from −3.00 to +1.33. The size and even direction of some differences depend on which labels we use. This diagnostic leaves the planned scores and decisions unchanged. Any advice that requires resolving the discrepancy should wait.

## How much could rounding matter?

This is another exploratory check. Suppose each printed percentage is within half a point of an underlying value. The difference can then move at most one point on a take where the two choices differ. Identical choices cancel. Six of 18 takes differ between earlier recognition and fixed front. The observed gain of 6 divided by 18 points is as small as this conservative bound. Without walking, the change is −1 divided by 12 with four changes of view, so even the sign is fragile. For F alone the loss to front is 8 divided by 9 with three changed views. For M alone the loss to 45° is 27 divided by 9 with six changes. Both losses exceed their rounding bounds. This calculation says nothing about variation across viewers or performers.

## Reproduce the comparison

From the repository root, Python 3.10 or later checks both archives without packages or a network connection.

```sh
python -B -S studies/view-choice/both.py
```

[both.py](both.py) runs the original [DEMOS check](check.py). It compares the new tables with [transfer.py](transfer.py), recounts every S1 row from integer sums, checks both groupings against the printed summaries and tests missing, repeated and impossible entries. It checks the exact decision boundaries and regenerates [the new chart](comparison.py) in memory. To regenerate the three new score tables and this chart on disk use the following commands.

```sh
python -B -S studies/view-choice/transfer.py --write
python -B -S studies/view-choice/comparison.py
```

For a separate source check, save the publisher’s PDF as `.local/view-choice/Table S1.PDF`. [s1_source.py](s1_source.py) requires pypdf, tested with 6.14.2. It verifies the file identity and compares the PDF text with the visual transcription. The [first source check](method.md#run-offline) covers the original workbook.

```sh
python -B studies/view-choice/s1_source.py ".local/view-choice/Table S1.PDF"
```
