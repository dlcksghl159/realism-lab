# We opened the other 146 directories

A Godot directory about [occlusion and mesh detail](https://github.com/godotengine/godot-demo-projects/blob/64e8cd6dd1495acf1dfa1461d632b9b18abeab0e/3d/occlusion_culling_mesh_lod/door.gd#L5-L29) contains an excellent test of a **second press**. Start closing the door, then reopen it. Look through the gap at the moment the original close would have finished. Is the room still there?

No word in that directory's name scored a point in any of our three searches. We found the test by reading the rest of the catalogue. We would now keep room for examples that matched nothing, and **compare a promising search with a random draw at the same cost**.

![Every spine represents one directory. Three lists found 13 of 66 Godot leads and 16 of 67 Defold leads. In the names with no match we found 27 of 54 and 11 of 18.](shelves.svg)

[First sample](README.md) · [Plan before the extra readings](https://github.com/dlcksghl159/realism-lab/blob/f24680084397db193f3b21345a3f84882d7f07b6/studies/again/census.md) · [Every directory and judgment](all.tsv) · [Votes and source locations for Godot](all-godot/) and [Defold](all-defold/)

## How good was the first estimate?

We asked whether the scripts suggested an action a player could take again while a response was in flight. Two independent AI readings had to support a test. The rule deliberately counts a useful guard or a refusal. A positive tells us to try something. It cannot establish a defect.

The three searches each chose 15 directories. They overlapped. Together they opened about a quarter of each collection. We then sampled names left out. The [original weights](strata.tsv) estimated how many more leads we would get by opening *all* the names off the lists. We kept each first judgment and read the remaining directories under the same rule.

| Leads outside the three lists | Godot | Defold |
| --- | ---: | ---: |
| First estimate, including the sample | 55.33 | 53.58 |
| First sampling band, including doubts | 31–90 | 32–79 |
| First logical range, even if the unread names are arbitrary | 18–94 | 18–95 |
| First sample plus newly found | 18 + 35 | 18 + 33 |
| Observed outside / total confirmed | **53 / 66** | **51 / 67** |
| Estimated share → observed | 81.0% → 80.3% | 77.0% → 76.1% |
| Share allowing all unresolved labels to change | 72.6–82.4% | 76.1–78.1% |
| Share of the catalogue left outside | 75.7% | 76.2% |

Both projections came within three of the later count. The bands were wide. We have two checks on a particular question and two particular collections. This cannot validate sampling small groups elsewhere. For the range in the second-to-last row, assign every doubt inside to yes and every doubt outside to no, then do the reverse. Even that misses shared reader mistakes.

The last two rows matter together. A search that opened 35 random Defold projects would also leave about 76% of the leads outside on average. The high missed count alone tells us little about the choice of words.

## Fifteen openings apiece

A single list can appear to win because of a tie at the cutoff. In Defold, looking for names that cover different parts of an action found eight leads. Reverse the very same tie order and it finds four. There are 12 openings left among 32 tied projects with 11 leads. Adding the two leads already above them gives an average of `2 + 12 × 11/32 = 6.125`.

![Thin lines give every possible count across ties. The dot is the actual first list and the bars show the fifth to 95th percentiles. The random means are 7.07 and 6.84.](lottery.svg)

| Rule | Godot, possible confirmed | Mean | Defold, possible confirmed | Mean |
| --- | ---: | ---: | ---: | ---: |
| Words frequent in earlier requests | 5–7 | 5.769 | 5–10 | 7.353 |
| Category coverage | 5 | 5.000 | 2–13 | 6.125 |
| Direct terms | 1–9 | 4.910 | 0–11 | 4.258 |
| Uniform draw from all names | 0–15 | 7.071 | 0–15 | 6.837 |

We used equal probabilities among tied names. These ranges describe the opportunity to draw a different list. They hold every judgment fixed. [The table](ties.tsv) separates confirmed and unresolved labels. At the fixed cutoffs, the three methods in order had 3, 0 and 4 unresolved cases in Godot and none in Defold. Giving every unresolved case to a method can make a difference. No revised ordering can win the [original comparison](before.md) after the fact.

## What if the same thing occurs eight times?

Two Defold directories cite an identical projectile script. Eight share a cited camera script. We joined projects by **complete matching script text** of at least 120 characters, after newline and byte order mark normalization. The source needed a citation from each reader in each confirmed project. We connected matches transitively. All 66 Godot leads remained separate by this rule. Similar cameras written in slightly different code can stay separate, and identical code can serve different purposes.

| Original openings | Godot components reached / 66 | Defold components reached / 59 |
| --- | ---: | ---: |
| Frequent | 7 | 7 |
| Category | 5 | 8 |
| Direct | 6 | 7 |
| Together | **13** | **15** |

So 44 of 59 Defold components were still out of reach. See the [component membership and shared text digests](components.tsv) and [counts](reach.tsv). These groups do not measure creative novelty.

## How often did a second reading change the answer?

Each catalogue included 18 hidden repeats selected by the [saved procedure](census.md). In Godot three of 18 changed from unresolved to no. In Defold all 18 retained their label. No initial yes turned into a no in either repeat set. The repeats were small, and a fresh context can share biases with earlier readings.

We separately included every other unresolved case. Of the seven extra Godot cases four now got two yes votes, one got two no votes and two stayed unresolved. The single Defold case now got two yes votes. Both readers saw a meaningful target change in [the mouse joint](observations.md#two-votes-on-the-same-control). The first disagreement remains in the count. Pooling these deliberately difficult cases with the 18 repeats would answer a different question.

## What to try in a game

- **Reopen a shutter.** The door example suggests a control that protects a view. A fixed occluder may be valid only while the opening is fully covered. Close, reopen, then close again. When the first close was due, the latest intent can be “closed” while the view is still open. Test actual coverage and try translucent material. We added that problem to [the ferry exercise](ferry/before.md).
- **Change language during a font load.** In a [Defold localization helper](https://github.com/defold/examples/blob/8c6af7541c9ca10bed5481f82dda3d0a40fd7c39/gui/localization/example/localization_helper.lua#L36-L73), focus can be released while switching. The [interface](https://github.com/defold/examples/blob/8c6af7541c9ca10bed5481f82dda3d0a40fd7c39/gui/localization/example/main.gui_script#L92-L116) can clear its text. Start another switch during the gap. Record whether the second command was accepted before judging which language should win. Check the first readable line, alignment, focus and the very next successful choice. A game can deliberately refuse the second command.
- **Let two effects coexist.** A [projectile example](https://github.com/defold/examples/blob/8c6af7541c9ca10bed5481f82dda3d0a40fd7c39/factory/bullets/example/player.script#L6-L24) gives each shot its own life. Try another shot halfway through the first. At the first expiry, a second visible shot can be exactly right. Compare that with [a shared sign](observations.md#two-operations-one-message) where the newest operation owns the text and both jobs must finish.

These examples were chosen after reading. They give us tests to try on original material. We have no observations of a player encountering any of these situations.

[Reproduction and data guide](reading-order.md) · [Original decision](README.md#a-budget-of-fifteen-examples)
