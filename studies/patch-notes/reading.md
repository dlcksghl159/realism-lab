# What a release list leaves out

We wanted a review session we could run on a build. One candidate compares reports with game state. The other exercises the controls. We read changes **before filtering for either subject**.

[Brogue CE](https://github.com/BrogueCE/BrogueCE) is a 2D dungeon game where the player can switch to graphical tiles. [Pioneer](https://pioneerspacesim.net/) is a 3D space flight game. Its [joystick configuration work](https://github.com/pioneerspacesim/pioneer/pull/5477) includes a physical landing gear lever or three-position switch as well as gamepad triggers. We chose these projects for contrast. English GitHub release notes leave out games with different publishing practices.

[Plan and pilot reading](plan.md) · [Calendar](calendar.tsv) · [All readings](items.tsv) · [Results](counts.md) · [Scanner](drill.md)

## The eight releases

Among completed years, 2024 was the latest with two or more published releases with files per game. The [Brogue CE index](https://api.github.com/repos/BrogueCE/BrogueCE/releases?per_page=100) had none in 2025 and [Pioneer](https://api.github.com/repos/pioneerspacesim/pioneer/releases?per_page=100) had two. We kept 2023 as a separate check and omitted years before it and the unfinished 2026. We found no prereleases or releases without files to exclude in 2023–25. Each selected release had builds attached. We did not download them.

| Key and source | Items | Nonblank lines outside the items | Some context lost when taking list items alone |
| --- | ---: | ---: | --- |
| [B14 · 1.14](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.14) | 31 | 8 | Overview, credits, headings and installation notice |
| [B14p · 1.14.1](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.14.1) | 2 | 1 | Windows notice |
| [P24f · February](https://github.com/pioneerspacesim/pioneer/releases/tag/20240203) | 71 | 31 | Manual docking, recovery limits, experimental rendering and omitted internal changes |
| [P24m · March](https://github.com/pioneerspacesim/pioneer/releases/tag/20240314) | 34 | 10 | Which planets still gave trouble |
| [P24j · July](https://github.com/pioneerspacesim/pioneer/releases/tag/20240710) | 26 | 6 | Save regression, alternate load gesture and scope of translation work |
| [B12 · 1.12](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.12) | 9 | 5 | Intro, credits and list wrapper |
| [B13 · 1.13](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.13) | 14 | 6 | How to reach a newly supported variant |
| [P23 · February](https://github.com/pioneerspacesim/pioneer/releases/tag/20230203) | 80 | 20 | Cockpit examples, a returning mission, controls and save compatibility |

These counts include headings and markup in the outside column. The 267 list items occupy 295 source lines. The 2023 dungeon notes put each marker on its own line. The 2024 dungeon overhaul of achievements has five nested items. Keeping those under the parent gives a new menu option and several rule changes one vote between them. The [February 2024 flight notes](https://github.com/pioneerspacesim/pioneer/releases/tag/20240203) explicitly include repairs made during development. A repair in a published note need never have affected a previous public build.

## Five actions under one number

![Action votes fall from 22 items to 16 reference groups. Readout votes fall from 18 to 17. The largest reduction comes from five actions sharing number 5371.](patches.svg)

In the [2023 flight list](https://github.com/pioneerspacesim/pioneer/releases/tag/20230203), try following another craft, setting a speed ceiling, opening the orientation wheel, binding a key combination and choosing a wheel entry with an axis. The same number appears beside all five. The [author of the change](https://github.com/pioneerspacesim/pioneer/pull/5371) describes how an effort to help with manual landing grew to include cruise behavior, follow modes and input work.

Within a release we joined items that mention the same number, including chains of shared numbers. A group gets one vote per represented category. The other reductions come from [configuring axes](https://github.com/pioneerspacesim/pioneer/pull/5477), [clearing a binding](https://github.com/pioneerspacesim/pioneer/pull/5415) and [two missing readouts](https://github.com/pioneerspacesim/pioneer/pull/5439). Clearing a binding illustrates why grouping can help. Two bullets describe consequences of the same uninitialized value.

None of the dungeon items carried such a reference. Grouping can give a project more weight simply because it omits numbers. Even a single [March 2024 change](https://github.com/pioneerspacesim/pioneer/pull/5794) covers orbital motion, a travel effect and market demand.

## Read a miss beside a hit

Use the release key and the first line number of each item in the raw release body to find its [classification](items.tsv). The 30 [topic rules](../horizon/signals.tsv) ran on individual list items. The same assistant chose the projects, read the notes and designed the scanner. The vocabulary was familiar before coding. There was no independent adjudication.

- **B14, lines 37–41.** [Target assistance and monster details](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.14) make a useful pair. The lighting rule caught reflection as a combat property. It missed the targeting repair on line 39 and two adjacent display changes. We called 39 an action because cycling is a practical probe. A readout test is also defensible. The note does not identify our particular sorting mechanism. [B13, line 20](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.13) also changes automatic movement with unidentified protective gear.
- **P23, lines 53–60.** A collision rule found the word *contact* in a [selection command](https://github.com/pioneerspacesim/pioneer/releases/tag/20230203). The [edited proposal](https://github.com/pioneerspacesim/pioneer/pull/5429) distinguishes choosing near the center of view from stepping through hostile contacts. The input rules found joystick options. A neighboring miss led to [discussion of marking a port behind a planet](https://github.com/pioneerspacesim/pioneer/pull/5438). That icon could intentionally disclose what the camera cannot show. The right information policy depends on the control.
- **B14, lines 19–24.** The physical access rule picked up *mobile* inside *immobile*. This counted as an action hit through the [nested menu change](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.14). Removing just that accidental hit ties the 2024 topic tally. The raw counts retain it. A different false lead came from the token *Hand* in the name of a [secondhand sale](https://github.com/pioneerspacesim/pioneer/pull/5593).

## Challenge the decision

Try counting the menu in B14 line 19 as a readout instead. In P23 line 56, treat mission titles as new content. In line 57, count the smoothed label edges as rendering. These are alternatives we recorded before computing totals.

```sh
python -B -S studies/patch-notes/check.py --swap B14.19 P23.56 P23.57
```

The 2024 topic tally changes from 5 readouts and 6 actions to 6 and 5. The 2023 linked tally changes from 17 and 16 to 15 and 16. Both choices reverse. This later demonstration uses deliberately influential calls. The [intervals for all flagged calls](counts.md) give the range of the two main margins. Other readers could legitimately dispute more.

We also checked the [same reading budget](counts.md#same-reading-budget) after seeing the topic result. For each release with `n` items and `b` hits, give all `choose(n,b)` subsets equal weight. Count the ways to take each possible number of readouts, actions and remaining items totaling b. Multiply across releases and add ways with the same combined totals. Actions led in **31.00%** of these 2024 lists. Even a change of sign can be unremarkable at this budget. The comparison controls the number of items read. A release with zero hits still gets skipped, and long items can cost more time.

## Look for a reversal in the release itself

We found no list item explicitly reverting an earlier design decision under the [planned rule](plan.md). Change the unit to include the introduction and the history looks different. [Pioneer in 2023](https://github.com/pioneerspacesim/pioneer/releases/tag/20230203) lists a new type of scanning mission on line 36. The introduction on line 14 describes the return of scouting after eleven years, with new equipment. A return can include new work.

[B12, line 22](https://github.com/BrogueCE/BrogueCE/releases/tag/v1.12) withdraws in-play commands while retaining access elsewhere. [Pioneer in July](https://github.com/pioneerspacesim/pioneer/releases/tag/20240710) reports a regression after the previous corrective release. The [repair discussion](https://github.com/pioneerspacesim/pioneer/pull/5798) describes a compatibility test missed on older saves. These suggest checking the alternate route and an existing save alongside a clean start.

A stronger warning came from a disagreement. The [March overview](https://github.com/pioneerspacesim/pioneer/releases/tag/20240314) describes a previous atmosphere repair as missing authored systems and gives examples in our solar system. Yet [the earlier change](https://github.com/pioneerspacesim/pioneer/pull/5728) describes hand-set densities for that system, and the [follow-up](https://github.com/pioneerspacesim/pioneer/pull/5766) distinguishes that manual adjustment from a general fallback for older authored systems. We cannot settle which planets worked in each build from those accounts. Keep the release-only call for February line 118, flagged as ambiguous. To test it, compare a generated world, a manually filled one and a legacy one with the value absent. Inspect both the drawn limb and whether the ship can gather fuel.

## Verify the extraction

The [calendar](calendar.tsv) gives release IDs, tags, timestamps, file counts and SHA-256 digests of the eight release bodies in UTF-8 with CRLF changed to LF. For an optional fresh audit, save each [release by tag](https://docs.github.com/en/rest/releases/releases#get-a-release-by-tag-name) JSON response in a private directory under its key. For example, save [this response](https://api.github.com/repos/BrogueCE/BrogueCE/releases/tags/v1.14) as `B14.json`. Use the same directory for all eight.

```sh
python -B -S studies/patch-notes/check.py --bodies .local/patch-notes
```

The [extractor](editions.py) checks metadata, line ranges, reference numbers and topic labels. Edited upstream notes or different topic rules can cause a mismatch. The check cannot validate the editorial choices. To dispute one, compare the item with the alternative column before reading the totals. The [calculation](survey.py) keeps every item in the denominator when restricting the votes to hits or repairs.
