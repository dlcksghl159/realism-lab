# Which examples would you open for a second press?

A message offers to bring a window forward in five seconds. Two seconds later you request attention instead. When the first timer finishes, what should happen to the **second message**?

In [a Godot example](https://github.com/godotengine/godot-demo-projects/blob/64e8cd6dd1495acf1dfa1461d632b9b18abeab0e/misc/os_test/actions.gd#L51-L64), two buttons can set the window title. Each schedules an operation and restores the original title. We found that example by opening a directory that scored **zero in every search**.

**Update.** [We read the remaining 146 directories](all.md). The three searches together missed 53 of 66 Godot leads and 51 of 67 Defold leads. Compare [all the ways to fill the last tied places](lottery.svg) with a random draw of 15.

[What we would test in a game](observations.md) · [Plan locked before ranking](https://github.com/dlcksghl159/realism-lab/blob/f364fde8d30b944b2e2bfdf5ab75d8ad8bd2358f/studies/again/before.md) · [Two lists of sources](search.md)

## A budget of fifteen examples

For a game with an effect that lasts longer than one press, we want a revealing test of the *next* press. We tried three ways to choose fifteen projects from each of two engine catalogues. Each method could see only directory names. Two AI readers per engine then read selected scripts without the rankings. A lead needs a control, a response that can still be in progress and a second action with something worth checking. Finding one says nothing about whether the game is broken.

| How we chose | Godot, out of 15 | Defold, out of 15 |
| --- | ---: | ---: |
| Match frequent words in earlier requests | 7 + 3 uncertain | 7 |
| Look for an action, a process and a result | 5 | 8 |
| Search directly for buttons, animations and related words | 6 + 4 uncertain | 7 |

A shared project only counts once in a comparison. We asked for a lead of at least two projects against both alternatives, in both engines, even if the rival got every exclusive doubt in its favor. **No method qualified.** In Defold the highest count beat the next by just one. In Godot the action and result vocabulary came last. A directory can contain several useful examples. Requiring both readers to name the same response removes one from the Godot direct search, leaving five.

The [last slot](lists.tsv) can be a lottery. Only seven Godot directory names matched even one direct search term. The last eight openings came from a tie among 133. In Defold, the action and result method drew twelve of 32 equally scoring projects at its boundary. We also [reversed every tie](pairs.tsv). Some of the replacements were outside the reading sample. The table keeps them unknown.

## We opened the rejects too

The three lists together opened 34 of 140 Godot projects and 35 of 147 Defold projects. In each engine we sampled 24 more names with a signal and 12 with no signal. We saved both [Godot](godot/) and [Defold](defold/) readings.

| First pass | On at least one list | Off all lists, with a word match | Off all lists, no match |
| --- | ---: | ---: | ---: |
| Godot | 13 of 34 | 11 of 24 | 7 of 12 |
| Defold | 16 of 35 | 11 of 24 | 7 of 12 |

Coincidentally the two outside samples give identical counts. They represent different numbers of projects. One Godot project drawn from a name without a match stands for 54/12 or 4.5 projects. In Defold it stands for 18/12 or 1.5. We used [the sample weights](strata.tsv) separately.

| What might be outside every list? | Godot | Defold |
| --- | ---: | ---: |
| Leads actually found outside | 18 | 18 |
| Projected outside, counting only two yes votes | 55.3 | 53.6 |
| Projected share of all leads outside | 81% | 77% |
| Sampling range for the share, including doubts | 61–87% | 67–83% |
| Range allowing every unread case to go either way | 47–88% | 53–86% |

It is easy to miss most of the leads when most of the shelf stays shut. Even a completely random list of the same combined size would leave about 76% of the shelf unopened in either engine. These data give us little reason to trust the order of the three lists. They do give us reasons to **open a few unpromising names before drawing conclusions about the collection**.

The [count ranges](totals.tsv) are per catalogue. The sampling range uses two-sided finite-population tail tests with a 5% error budget divided across the sampled groups. It allows uncertain votes. It assumes a random draw within each group and stable readings. It cannot catch errors that both reviewers make. For the logical range, even the unopened projects can be arbitrary. Percentages in this table are rounded to the nearest whole point.

## What did the search add?

- [The window](observations.md#two-operations-one-message) led to a sharper test of what should survive a delayed cleanup. Our skill already had the idea in audio and haptics.
- [A falling ball](observations.md#one-new-fall-one-old-bridge) led to a comparison against both a fresh launch and a moving support. Resetting everything would throw away a valid motion.
- Two disputed examples concern [continuous input](observations.md#two-votes-on-the-same-control). Keep the distinction between another press and a continued movement. A replay of two coordinates alone can hide it.

These are opportunities in published scripts, identified by a pair of AI contexts per catalogue. They are not reports of failures or measurements of player experience. Examples can share code. Later we decided to [read the rest and measure the repetition](census.md). The figures above are the first pass and stay fixed.

[Project key and vote for every directory](joined.tsv) · [First cases in audit order](first.tsv) · [Source and rebuild instructions](search.md)

```sh
python -B -S studies/again/check.py
```
