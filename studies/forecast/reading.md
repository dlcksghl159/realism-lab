# Which clock is the forecast using?

A release can include a correction announced in an earlier draft. Even a line missing from that draft can describe a problem reported years earlier. We separated the **stable release**, the **dated changelog** and the **linked report**. All web records below were inspected on 30 December 2026.

## The stable releases

We chose [OpenRCT2](https://github.com/OpenRCT2/OpenRCT2), a park management game with [directional sprites](https://github.com/OpenRCT2/OpenRCT2/issues/21794), and [Warzone 2100](https://github.com/Warzone2100/warzone2100), a 3D strategy game. We call them the park and the battlefield. Both offer maps, panels and controls that can take similar checks. Both also favor desktop interfaces. We selected them deliberately. They tell us little about touch games or first-person games.

The [scope](scope.md) fixed the titles and date before we looked at the indexes. We kept stable entries with game packages from the maintainers’ [park](https://api.github.com/repos/OpenRCT2/OpenRCT2/releases?per_page=100) and [battlefield](https://api.github.com/repos/Warzone2100/warzone2100/releases?per_page=100) lists. This left 64 of 69 and 37 of 54 entries respectively. The [saved calendar](calendar.tsv) contains identifiers, release status, package counts and UTC dates.

Use the last three releases per game before 1 January 2025 for selection, then the first two after for scoring. R1 and R2 have the same publication day despite different dates in the notes. We used the GitHub publication timestamps throughout. In particular the two titles face very different waits until their next release.

| Slot | Release | Published UTC | Heading date | Tagged text | Items |
| --- | --- | --- | --- | --- | ---: |
| R1 | [v0.4.15](https://github.com/OpenRCT2/OpenRCT2/releases/tag/v0.4.15) | 2024-11-03 | 2024-10-06 | [Lines](https://github.com/OpenRCT2/OpenRCT2/blob/c7c8fad822d10e7fbec26eeefbf2e552a02b8ea9/distribution/changelog.txt#L1-L42) · [Raw](https://raw.githubusercontent.com/OpenRCT2/OpenRCT2/c7c8fad822d10e7fbec26eeefbf2e552a02b8ea9/distribution/changelog.txt) | 39 |
| R2 | [v0.4.16](https://github.com/OpenRCT2/OpenRCT2/releases/tag/v0.4.16) | 2024-11-03 | 2024-11-03 | [Lines](https://github.com/OpenRCT2/OpenRCT2/blob/c1082a3d6ca9167832578fc50c0d128b565943c9/distribution/changelog.txt#L1-L24) · [Raw](https://raw.githubusercontent.com/OpenRCT2/OpenRCT2/c1082a3d6ca9167832578fc50c0d128b565943c9/distribution/changelog.txt) | 21 |
| R3 | [v0.4.17](https://github.com/OpenRCT2/OpenRCT2/releases/tag/v0.4.17) | 2024-12-08 | 2024-12-08 | [Lines](https://github.com/OpenRCT2/OpenRCT2/blob/60dc190e1b79a0a91bc1da68184afef8041a1624/distribution/changelog.txt#L1-L19) · [Raw](https://raw.githubusercontent.com/OpenRCT2/OpenRCT2/60dc190e1b79a0a91bc1da68184afef8041a1624/distribution/changelog.txt) | 16 |
| R4 | [v0.4.18](https://github.com/OpenRCT2/OpenRCT2/releases/tag/v0.4.18) | 2025-01-08 | 2025-01-08 | [Lines](https://github.com/OpenRCT2/OpenRCT2/blob/8c19879e6f0cb13a63569a20f6ccaf0d9c739b39/distribution/changelog.txt#L1-L24) · [Raw](https://raw.githubusercontent.com/OpenRCT2/OpenRCT2/8c19879e6f0cb13a63569a20f6ccaf0d9c739b39/distribution/changelog.txt) | 21 |
| R5 | [v0.4.19](https://github.com/OpenRCT2/OpenRCT2/releases/tag/v0.4.19) | 2025-02-01 | 2025-02-01 | [Lines](https://github.com/OpenRCT2/OpenRCT2/blob/088081dae628046b1f35db47790b992a3cc38dcc/distribution/changelog.txt#L1-L21) · [Raw](https://raw.githubusercontent.com/OpenRCT2/OpenRCT2/088081dae628046b1f35db47790b992a3cc38dcc/distribution/changelog.txt) | 18 |
| W1 | [4.5.3](https://github.com/Warzone2100/warzone2100/releases/tag/4.5.3) | 2024-09-12 | 2024-09-12 | [Lines](https://github.com/Warzone2100/warzone2100/blob/9045591c5f447fb0913db9f8d4ab32b0ad4aa347/ChangeLog#L1-L17) · [Raw](https://raw.githubusercontent.com/Warzone2100/warzone2100/9045591c5f447fb0913db9f8d4ab32b0ad4aa347/ChangeLog) | 11 |
| W2 | [4.5.4](https://github.com/Warzone2100/warzone2100/releases/tag/4.5.4) | 2024-11-07 | 2024-11-06 | [Lines](https://github.com/Warzone2100/warzone2100/blob/37bed99d224949a9ba107d697e03d79223cc719f/ChangeLog#L1-L25) · [Raw](https://raw.githubusercontent.com/Warzone2100/warzone2100/37bed99d224949a9ba107d697e03d79223cc719f/ChangeLog) | 16 |
| W3 | [4.5.5](https://github.com/Warzone2100/warzone2100/releases/tag/4.5.5) | 2024-11-13 | 2024-11-13 | [Lines](https://github.com/Warzone2100/warzone2100/blob/96ce8bf73a90498895b4fa6c2b98eb76a6852cfb/ChangeLog#L1-L11) · [Raw](https://raw.githubusercontent.com/Warzone2100/warzone2100/96ce8bf73a90498895b4fa6c2b98eb76a6852cfb/ChangeLog) | 5 |
| W4 | [4.6.0](https://github.com/Warzone2100/warzone2100/releases/tag/4.6.0) | 2025-09-08 | 2025-09-08 | [Lines](https://github.com/Warzone2100/warzone2100/blob/df83549ff2b8c34de5200c084fa4532aa1879d3c/ChangeLog#L1-L20) · [Raw](https://raw.githubusercontent.com/Warzone2100/warzone2100/df83549ff2b8c34de5200c084fa4532aa1879d3c/ChangeLog) | 11 |
| W5 | [4.6.1](https://github.com/Warzone2100/warzone2100/releases/tag/4.6.1) | 2025-09-16 | 2025-09-16 | [Lines](https://github.com/Warzone2100/warzone2100/blob/beb73f7934df061873f4e43ab3a62d38c69aca28/ChangeLog#L1-L17) · [Raw](https://raw.githubusercontent.com/Warzone2100/warzone2100/beb73f7934df061873f4e43ab3a62d38c69aca28/ChangeLog) | 10 |

The [exact window](window.tsv) gives tagged commits, line positions and checksums. A position like R5.13 uses the file's line number starting at one. A version section ends just before the next header. Three intervening [beta releases](https://github.com/Warzone2100/warzone2100/releases/tag/4.6.0-beta2) in the battlefield project were marked as prereleases. The [adjacent beta sections in W4](https://github.com/Warzone2100/warzone2100/blob/df83549ff2b8c34de5200c084fa4532aa1879d3c/ChangeLog#L21-L228) contained 185 bullet positions. We read the [81 labeled repairs](beta.tsv) separately. A problem reported during testing may have disappeared before stable distribution.

## What stayed out of sight

1. A structural pass extracted counts and headings. The [test menu](probes.tsv), [scoring plan](plan.md) and [selection code](choose.py) were fixed before reading the ten sections. The preliminary scope had suggested a routine based on frequent corrections. At this stage we chose to count additions and changes too, so both policies would contribute to that routine.
2. The assistant read and classified [108 earlier lines](training.tsv). The selector generated a [file of choices](selection.tsv) and returned only its size and checksum. The reader kept it closed until the later judgments were written. To rerun just the selection from the repository root, use `python -B -S studies/forecast/check.py --selection`.
3. The assistant read [60 later positions](outcomes.tsv) in mixed order, with release numbers and issue references removed where possible. The beta check used a separate order. The draw column records these orders. Subject matter and section headings could still identify the games. A reader who knows the earlier calls can anticipate some of the choices.
4. After assigning probes, we restored source locations, checked the cutoff and compared concrete earlier tests with later corrections. Opening [the report behind R5.16](https://github.com/OpenRCT2/OpenRCT2/issues/23508) clarified which two tools must be open together. Then we opened the choices and counted matches.

This sequence tests a rule against material held back during selection. The source texts already existed. The same assistant designed and scored the study. The checksums guard against later changes to the records. They cannot date that work, establish an independent assessment or rule out prior exposure.

## What was already in a draft?

For each held-out tag we took the latest commit touching the changelog on its ancestry with a commit time before the split. Both tags in each project gave the same snapshot. See the GitHub queries for [R4](https://api.github.com/repos/OpenRCT2/OpenRCT2/commits?sha=8c19879e6f0cb13a63569a20f6ccaf0d9c739b39&path=distribution%2Fchangelog.txt&until=2024-12-31T23%3A59%3A59Z&per_page=1), [R5](https://api.github.com/repos/OpenRCT2/OpenRCT2/commits?sha=088081dae628046b1f35db47790b992a3cc38dcc&path=distribution%2Fchangelog.txt&until=2024-12-31T23%3A59%3A59Z&per_page=1), [W4](https://api.github.com/repos/Warzone2100/warzone2100/commits?sha=df83549ff2b8c34de5200c084fa4532aa1879d3c&path=ChangeLog&until=2024-12-31T23%3A59%3A59Z&per_page=1) and [W5](https://api.github.com/repos/Warzone2100/warzone2100/commits?sha=beb73f7934df061873f4e43ab3a62d38c69aca28&path=ChangeLog&until=2024-12-31T23%3A59%3A59Z&per_page=1). A commit date is an imperfect proxy for when a document became public.

The [park draft](https://github.com/OpenRCT2/OpenRCT2/blob/9ba4beb1dc9a121676e48a55124da2c86f4ce4ae/distribution/changelog.txt#L1-L16) already listed work for the January update. Twelve lines matched R4 literally. A thirteenth shared reference 23431. The [battlefield snapshot](https://github.com/Warzone2100/warzone2100/blob/96ce8bf73a90498895b4fa6c2b98eb76a6852cfb/ChangeLog) was W3 itself.

We compared normalized lines, numeric references and commit IDs across each project's own file. Any overlap removed the later item from the primary score. The prior column records earlier line numbers. An old number can also refer to new work or a different component. [Including those 13 rows](results.md#what-changes-the-result) leaves the main scores unchanged.

## What players or developers could already report

We added this check after opening the forecasts. All six remaining corrections with probes gave us a linked issue or pull request. [UTC timestamps](tickets.tsv) come from GitHub's issues API, which also covers pull requests.

| Source line | Probe | Linked record | Opened UTC | Closed UTC |
| --- | --- | --- | --- | --- |
| [R4.12](https://github.com/OpenRCT2/OpenRCT2/blob/8c19879e6f0cb13a63569a20f6ccaf0d9c739b39/distribution/changelog.txt#L12) | O | [Issue 19780](https://github.com/OpenRCT2/OpenRCT2/issues/19780) | 2023-03-30 | 2025-01-03 |
| [R5.12](https://github.com/OpenRCT2/OpenRCT2/blob/088081dae628046b1f35db47790b992a3cc38dcc/distribution/changelog.txt#L12) | I | [Issue 1479](https://github.com/OpenRCT2/OpenRCT2/issues/1479) | 2015-06-25 | 2025-01-12 |
| [R5.13](https://github.com/OpenRCT2/OpenRCT2/blob/088081dae628046b1f35db47790b992a3cc38dcc/distribution/changelog.txt#L13) | N | [Issue 21794](https://github.com/OpenRCT2/OpenRCT2/issues/21794) | 2024-04-14 | 2025-01-09 |
| [R5.16](https://github.com/OpenRCT2/OpenRCT2/blob/088081dae628046b1f35db47790b992a3cc38dcc/distribution/changelog.txt#L16) | K | [Issue 23508](https://github.com/OpenRCT2/OpenRCT2/issues/23508) | 2024-12-30 | 2025-01-10 |
| [R5.19](https://github.com/OpenRCT2/OpenRCT2/blob/088081dae628046b1f35db47790b992a3cc38dcc/distribution/changelog.txt#L19) | G | [PR 23591](https://github.com/OpenRCT2/OpenRCT2/pull/23591) | 2025-01-10 | 2025-01-10 |
| [W4.10](https://github.com/Warzone2100/warzone2100/blob/df83549ff2b8c34de5200c084fa4532aa1879d3c/ChangeLog#L10) | I | [PR 4542](https://github.com/Warzone2100/warzone2100/pull/4542) | 2025-09-05 | 2025-09-06 |

**Four reports predate the split.** For instance the [last park changelog commit](https://api.github.com/repos/OpenRCT2/OpenRCT2/commits/9ba4beb1dc9a121676e48a55124da2c86f4ce4ae) carried a time of 11:02:25 UTC on 30 December 2024. The [two-tool report](https://api.github.com/repos/OpenRCT2/OpenRCT2/issues/23508) opened 50 minutes and 10 seconds later, while there was still time to read it before January.

The two later links are pull requests. Their dates do not establish when the problem first appeared or who knew about it. A forecast about future published corrections is a different task from finding defects no one knows about yet.

## Optional verification against original text

The default [checker](check.py) uses the saved records offline. For an additional check, place the ten linked raw files in one directory named by slot, such as `R1.txt` through `R5.txt` and `W1.txt` through `W5.txt`. Add [the cutoff draft](https://raw.githubusercontent.com/OpenRCT2/OpenRCT2/9ba4beb1dc9a121676e48a55124da2c86f4ce4ae/distribution/changelog.txt) as `R0.txt`. W3 doubles as the battlefield cutoff. Run `python -B -S studies/forecast/check.py --sources DIRECTORY` with that directory.

The [source check](source.py) verifies section fingerprints, all labels and line positions, earlier matches and the six linked reference numbers. It cannot automate the judgment that a particular action would expose a fault.

[Results and alternatives](results.md) · [Return to the study](README.md)
