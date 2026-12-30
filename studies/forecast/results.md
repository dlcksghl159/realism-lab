# How much of the lead came from the order?

The [predeclared question](plan.md) allows three extra probes per game. **F** follows earlier fixes. **C** follows additions and changes. Each view of the data below uses the same [judgments](outcomes.tsv), except where an alternate reading is explicitly stated. [Selection](selection.tsv) · [Code](score.py)

## From 60 later lines to six tests

| Slot | Items | Labeled fixes | Fixes with probes | Earlier items | Earlier fixes | Fresh fixes with probes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| R1 | 39 | 21 | 11 | . | . | . |
| R2 | 21 | 16 | 4 | . | . | . |
| R3 | 16 | 8 | 5 | . | . | . |
| R4 | 21 | 13 | 6 | 13 | 6 | 1 |
| R5 | 18 | 9 | 4 | 0 | 0 | 4 |
| W1 | 11 | 9 | 1 | . | . | . |
| W2 | 16 | 8 | 4 | . | . | . |
| W3 | 5 | 3 | 0 | . | . | . |
| W4 | 11 | 6 | 1 | 0 | 0 | 1 |
| W5 | 10 | 7 | 0 | 0 | 0 | 0 |

There were 35 labeled fixes in the four later stable sections. Six of those fixes already appeared in the earlier file comparison. Of the remaining **29**, six named a check from our menu. Each mapped to a different game and probe. The other 23 earn no points for either method. They include technical work, game rules, vague descriptions and visible issues beyond our choices.

For example, [four consecutive park fixes](https://github.com/OpenRCT2/OpenRCT2/blob/8c19879e6f0cb13a63569a20f6ccaf0d9c739b39/distribution/changelog.txt#L20-L23) concerned water colors in preview art. We allowed a second reading under M, object drawing. A check on the map object can miss a separately prepared preview. We left all four outside the main counts. This is a reason to inspect the misses before expanding the most popular subject.

## What was available to pick?

The menu covered 25 of 65 earlier fixes and 10 of 43 other changes. The remaining 73 gave no usable test. The counts under F and C below are **earlier items**. The ranking first considers the number of distinct releases, then these counts, then the most recent slot.

The two routine probes per game use both labels together. They had no eligible later matches. On the other 14 candidates each route ranks just its own labels. A question mark marks a pick with **no evidence** in that route. The individual letters in the first column are [probe IDs](probes.tsv).

| Probe | Park F / C | Picks | Fresh fixes | Field F / C | Picks | Fresh fixes |
| --- | ---: | --- | ---: | ---: | --- | ---: |
| A · Shortcut | 0 / 1 | . | 0 | 0 / 0 | . | 0 |
| B · Map action | 0 / 0 | . | 0 | 0 / 0 | C? | 0 |
| C · Panel action | 1 / 0 | . | 0 | 1 / 2 | routine | 0 |
| D · List or field | 0 / 1 | C | 0 | 0 / 0 | . | 0 |
| E · Camera move | 2 / 1 | F | 0 | 0 / 0 | . | 0 |
| F · Preference | 2 / 1 | routine | 0 | 0 / 0 | . | 0 |
| G · Panel fit | 0 / 1 | C | 1 | 0 / 0 | . | 0 |
| H · Text rendering | 1 / 0 | . | 0 | 0 / 0 | . | 0 |
| I · State readout | 1 / 0 | . | 1 | 1 / 0 | F, C? | 1 |
| J · Command hint | 0 / 1 | . | 0 | 0 / 0 | . | 0 |
| K · Map cue | 0 / 1 | C | 1 | 0 / 0 | . | 0 |
| L · Depth order | 3 / 0 | F | 0 | 0 / 0 | . | 0 |
| M · Object drawing | 8 / 0 | routine | 0 | 1 / 1 | routine | 0 |
| N · Motion or effect | 0 / 0 | . | 1 | 1 / 0 | F | 0 |
| O · Sound event | 0 / 0 | . | 1 | 1 / 0 | F, C? | 0 |
| P · Frame output | 2 / 0 | F | 0 | 0 / 0 | . | 0 |

The battlefield had two earlier additions involving panel actions and one change involving object drawing. Both probes were already routine. The change rule still had to spend three slots. Its choices for this title came entirely from the final sort. The methods shared sound events and state readouts on the battlefield. A match on a shared probe counts for both.

## All tied choices

The [locked order](choose.py) uses a stable hash after the three evidence scores. The hash contains only the split date, game and probe ID. It cannot reward a better test on purpose. Reusing the same order for both rules matters. If both rules had one free slot and tied the same two probes for it, a shared final order would always give them the same pick. Letting them choose independently could manufacture a lead. Here only one rule has ties across the boundary, so the two counting conventions agree.

- In the park the change rule must pick list interaction, then choose **two of five** tied probes. The options are shortcut, camera, panel fit, command hint and map cue. Only panel fit and map cue get points. Of ten possible pairs, three miss both, six hit once and one hits twice.
- On the battlefield the same rule can take **any three of 14**. Of 364 lists, 78 include the one later match and 286 miss it.
- Neither the routine sets nor the repair sets have a tie across their cutoff. Repairs always get one point. The two games vary independently in this enumeration. Every legal pair of lists has equal weight.

| Change points minus repair points | Lists |
| ---: | ---: |
| -1 | 858 |
| 0 | 1,950 |
| +1 | 754 |
| +2 | 78 |

There are 3,640 possibilities. Changes win 832, repairs win 858 and 1,950 tie. The recorded choices are among the **78** with the widest lead for changes. The change rule's mean score when we average over ties is **4/5 + 3/14 = 71/70**, just **1/70** above repairs. The deterministic score remains three points to one. These two answers tell us how much the fixed order mattered.

## Base rate

What would we get without using either ranking? Keep both routine sets. Choose three uniformly among the remaining 14 in each game. Five park probes and one battlefield probe have eligible fixes. The mean over **364 × 364 = 132,496** plans is **3 × (5/14 + 1/14) = 9/7**. The [checker](check.py) enumerates the plans and independently verifies the counts by combinations.

| Points | Number of plans | At least this many |
| ---: | ---: | ---: |
| 0 | 24,024 | 132,496 |
| 1 | 58,032 | 108,472 |
| 2 | 39,780 | 50,440 |
| 3 | 9,880 | 10,660 |
| 4 | 780 | 780 |
| 5 | 0 | 0 |
| 6 | 0 | 0 |

Both rankings averaged over their ties fall below that mean. A score of three or more occurs on 10,660 plans. These are reference counts conditional on two games, an authored menu and one reading. They give no significance level or estimate of success on another project.

## What changes the result?

The first six numeric columns count distinct probes by title and in total. The last two count individual correction lines. The last two rows use the [later ticket dates](reading.md#what-players-or-developers-could-already-report), a question added after scoring.

| Choice or scoring rule | Park F | Park C | Field F | Field C | Total F | Total C | Lines F | Lines C |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Locked choices | 0 | 2 | 1 | 1 | 1 | 3 | 1 | 3 |
| Count only supported choices | 0 | 2 | 1 | 0 | 1 | 2 | 1 | 2 |
| Same concrete replay | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Use all alternate training calls | 1 | 2 | 0 | 0 | 1 | 2 | 1 | 2 |
| Leave all 16 probes available | 0 | 2 | 1 | 0 | 1 | 2 | 1 | 2 |
| Include earlier public lines | 0 | 2 | 1 | 1 | 1 | 3 | 1 | 3 |
| Add the battlefield beta repairs | 0 | 2 | 1 | 1 | 1 | 3 | 5 | 7 |
| Later linked tickets only | 0 | 1 | 1 | 1 | 1 | 2 | 1 | 2 |
| Later tickets and supported choices | 0 | 1 | 1 | 0 | 1 | 1 | 1 | 1 |

- **Hold the choices fixed.** Allow each recorded alternate reading of a later correction independently. A row may belong to only one probe at once. Across all such assignments, the lead for changes is one or two points. The [design installer's alignment](https://github.com/OpenRCT2/OpenRCT2/pull/23591) can fall outside play if we class it as a tool.
- **Change the earlier readings.** Using every marked alternative in [training](training.tsv) at once, including for routine selection, leaves a one-point lead. This single stress test does not bound every possible change in interpretation.
- **Add beta repairs.** The [extra reading](beta.tsv) adds four matches per route to individual lines, all on a battlefield probe both lists already chose. It adds no new point.
- **Follow the exact steps.** No selected earlier example requires the same action, object and condition as a later fix. Here is every match, with the shared one listed once.

| Broad match | Earlier replay | Later trigger | Why it gets no replay point |
| --- | --- | --- | --- |
| Park panel fit | [Inspect theme controls](https://github.com/OpenRCT2/OpenRCT2/blob/c7c8fad822d10e7fbec26eeefbf2e552a02b8ea9/distribution/changelog.txt#L16) | [Inspect the install button in a design manager](https://github.com/OpenRCT2/OpenRCT2/pull/23591) | The layout belongs to another panel. |
| Park map cue | [Use a modifier during track placement](https://github.com/OpenRCT2/OpenRCT2/blob/c7c8fad822d10e7fbec26eeefbf2e552a02b8ea9/distribution/changelog.txt#L19) | [Keep a ride tool open and raise a path](https://github.com/OpenRCT2/OpenRCT2/issues/23508) | The second tool is absent. |
| Battlefield state readout | [Time out while joining](https://github.com/Warzone2100/warzone2100/blob/37bed99d224949a9ba107d697e03d79223cc719f/ChangeLog#L17) | [Check names on a strategy panel after a reveal](https://github.com/Warzone2100/warzone2100/pull/4542) | The earlier attempt ends before the reveal. Only repairs supplied an example. |

## How many changed readings would reverse the score?

This question came **after** we opened the choices. So far we have varied the earlier and later calls separately. Now allow edits to both lists. There are 32 earlier rows with a marked alternative, plus 12 among the eligible later fixes. Switch up to four of these 44 rows. Rebuild both routine sets and both lists every time. Keep the original tie order.

| Switched rows | Repairs win | Tie | Changes win | Total subsets |
| ---: | ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 1 | 1 |
| 1 | 0 | 0 | 44 | 44 |
| 2 | 0 | 1 | 945 | 946 |
| 3 | 0 | 51 | 13,193 | 13,244 |
| 4 | 1 | 1,161 | 134,589 | 135,751 |

The [enumeration](edits.py) finds a unique tie with two edits and a unique reversal with four. Here is the path to both. All four switches are in the park.

1. Read the [scenario index](https://github.com/OpenRCT2/OpenRCT2/blob/c1082a3d6ca9167832578fc50c0d128b565943c9/distribution/changelog.txt#L16) as an observable list of available scenarios. That assumption puts state readout on the repair list. Exclude the [installer panel](https://github.com/OpenRCT2/OpenRCT2/pull/23591) as a tool. This removes a point from changes. The result is **2–2**.
2. Give both [trails at uncapped frame rates](https://github.com/OpenRCT2/OpenRCT2/blob/c7c8fad822d10e7fbec26eeefbf2e552a02b8ea9/distribution/changelog.txt#L35) and [the lean of an animated train](https://github.com/OpenRCT2/OpenRCT2/blob/c1082a3d6ca9167832578fc50c0d128b565943c9/distribution/changelog.txt#L8) to motion. That puts motion on the repair list with evidence from two releases. It now matches the [later reversal](joint.md). Repairs win **3–2**.

We kept the original calls. In particular the index entry alone does not establish a wrong on-screen list. The four-row limit is a local check on our own choices. Related calls can move together and no row has an estimated probability of being wrong. Even this fragile reversal needs four switches. The arbitrary order alone can reverse the score with **zero**.

These tests measure which areas would have earned further attention under one rule. The later notes alone cannot show which faults a real tester would have found. Dates and links were checked on 30 December 2026.

[How the clock works](reading.md) · [Try one missed case](joint.md) · [Return to the study](README.md)
