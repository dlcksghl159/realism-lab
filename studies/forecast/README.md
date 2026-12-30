# Which three checks would you add?

A team already checks its two most familiar problem areas. It can study three more. Should it follow **what changed** or **what needed fixing**?

We tried both rules on two games, then opened four releases held back for scoring. Following changes won **3–1**. Every point for that rule depended on an arbitrary tie break. One game had **no evidence at all** for choosing among the remaining tests by changes.

![Out of 3,640 ways to settle tied ranks, 858 favor earlier repairs, 1,950 tie and 832 favor changes. Just 78 give changes the recorded three points.](ties.svg)

## What the lists actually caught

We made a historical replay on 30 December 2026. Before reading the notes we fixed [two projects and a date](scope.md), [16 possible checks](probes.tsv) and [the scoring rule](plan.md). We used the last three stable releases per game before 1 January 2025 to select tests, then the first two after to score. The same assistant made the selections and later judgments. The documents already existed. [Read the sources and chronology](reading.md).

We ranked by how many releases mentioned each check, then by item count and recency. A [fixed order](plan.md#choose-without-looking-ahead) settled any remaining ties. Both lists set aside the same two routine checks per game using earlier repairs and changes together. Each had three extra slots per game. A selected check earned one point if it matched at least one later correction.

| Game | Earlier repairs selected | Earlier changes selected |
| --- | --- | --- |
| [OpenRCT2](https://github.com/OpenRCT2/OpenRCT2) · 2D park | Depth order, camera movement, frame output | List interaction, **[panel fit](https://github.com/OpenRCT2/OpenRCT2/pull/23591)**, **[map cues](https://github.com/OpenRCT2/OpenRCT2/issues/23508)** |
| [Warzone 2100](https://github.com/Warzone2100/warzone2100) · 3D battlefield | Sound events, **[state readouts](https://github.com/Warzone2100/warzone2100/pull/4542)**, motion | Sound events, **[state readouts](https://github.com/Warzone2100/warzone2100/pull/4542)**, map input |

Bold links mark hits. The battlefield lists share two choices, including the one hit. The repair rule had evidence for it. The change rule filled all three slots from a 14-way tie at zero.

The park's map cue looks like a particularly good lead. The [earlier check](https://github.com/OpenRCT2/OpenRCT2/blob/c7c8fad822d10e7fbec26eeefbf2e552a02b8ea9/distribution/changelog.txt#L19) was to inspect the placement guide for a track. The [later correction](https://github.com/OpenRCT2/OpenRCT2/issues/23508) needs a ride tool left open while a second tool previews a raised path. Try both tools alone, then together. Count the guide planes and watch which one follows the pointer. **Replaying the old steps exactly earned neither list a single point.**

## What to do before trusting a ranking

1. **Check the clock.** A draft changelog already contained six of the 35 later fixes. Of the remaining 29, six named checks on our menu. Four of those six linked to reports that were [already open at the split](reading.md#what-players-or-developers-could-already-report). Read the open reports before spending a slot on a forecast.
2. **Mark forced and arbitrary choices.** Keep the common routine fixed. Try every tied set at the cutoff and show shared picks. Here the mean score for changes is 71/70 across ties, against 1 for repairs. Picking uniformly among the same candidates averages 9/7. [Counts, alternatives and losses](results.md) give little reason to prefer either rule.
3. **Write what would expose the failure.** Name an object, action, condition and visible or audible result. Keep a topic match and an exact replay in separate columns. Record these before opening the next release.
4. **Try a miss.** Both lists skipped the park's [repeating vocal cue](https://github.com/OpenRCT2/OpenRCT2/issues/19780), [location query at a distant zoom](https://github.com/OpenRCT2/OpenRCT2/issues/1479) and [brief sprite reversal](https://github.com/OpenRCT2/OpenRCT2/issues/21794). The last one led to a [2D and 3D animation check](joint.md) you can run on two keys of your own.

These are choices about **what to investigate**. The two games tell us little about typical defect rates, player impact or the cost of running a test. Our routine is hypothetical.

## What changes with the budget?

With two extra checks per game, changes still win 2–1 in the recorded order. Averaging over tied choices at this size puts **fixes ahead**. [Change the number of checks](budget.md) or [audit two rankings of your own](../../skills/realism-lab/references/scouting.md#when-the-last-slot-is-tied).

## Reproduce the study

Run this offline from the repository root with Python 3.10 or later.

```sh
python -B -S studies/forecast/check.py
```

Add `--selection` to print the two lists using only the earlier judgments. The default [checker](check.py) rebuilds the selections, score tables, rotation experiments and drawings from the saved records. [Optional source verification](reading.md#optional-verification-against-original-text) compares local copies of the original changelogs.

[Earlier items](training.tsv) · [Locked choices](selection.tsv) · [Later items](outcomes.tsv) · [Scoring code](score.py) · [Worked animation test](joint.md)
