# What should a game graphics lab study next?

A search for blur would have found plenty of advice. Our own thirty search groups missed a report about a small SVG on a dense display. A separate pass through the **unmatched** headings found it. That report led to two different controls. Check whether the silhouette is correct, then whether the color at its edge is even possible.

[![Two tests of the same heading marker. A white icon disappears against white with the correct blend. At a steep angle a larger raster alone makes its edge worse.](icons/pixels.svg)](icons/)

[Start with the measurements](icons/) · [Browse the map](matrix.md) · [Inspect the sample](audit.tsv) · [Read the selection method](design.md) · [Run it offline](#reproduce)

For a limited set of checks, [find out whether the observations could change your choice](budget/) before collecting them. Three award lists gave us three different reasons to adjust the search.

## Five questions we took beyond the index

| What sent us looking | What we tried | When the easy answer failed |
| --- | --- | --- |
| An [unmatched display report](https://github.com/godotengine/godot/issues/117988) | [Rasterize a small icon with five Godot builds. Draw 1,080 views in WebGL.](icons/) | A larger raster helped the flat HUD and made one tilted sign worse. Changing the alpha treatment removed a rim without changing its shape. |
| A [crowd animation paper](https://doi.org/10.1145/3728306), a [game UI study](https://hcirxiv.org/2026.pacm-chiplay.13/) and a missing input path | [Budget pose refreshes for one or two viewers](attention/) | A perfect match at the point of interest still missed 3,677 of 5,376 sign requests in the zero-delay slice. Refreshing an onset alone left expired signs up. |
| [Korean technical artists and a contrasting archive sample](studios/reading.md) | [Track a tiny moving shadow over a painted cheek](studios/) | The single-threshold model got over 98% of the patch right but lost 78.57% of a passing feature. |
| [Cartography, type and compositing](edges/origins.md) | [Keep a passage open in a map and a perspective camera](edges/) | Thickening a line in every direction made a closed and an open path identical across all 128 tested alignments at 16 m. |
| [Player accounts and accessible game developers in different languages](access/signals.md) | [Interrupt a spoken label, move away and return](access/) | Matching the selected object alone let a previous reading finish in 960 of 1,296 simulated revisits with changed values. |

Only the first row uses captured graphics hardware here. The rest use mathematical models or controlled traces. The cards, face, road and gauges are original test cases. We have not run player studies or replicated the cited research. Each link includes its own failure cases, assumptions and reproduction steps.

## How the shortlist changed

Our [earlier search experiment](../discovery/) compared two ways of exploring papers in seven graphics venues. This pass starts from production catalogs, papers, public reports and accessibility guidance. Count a title once per signal within a stream. Then ask how much the reading list changes when we choose a different rule.

| How we would choose | First six signals |
| --- | --- |
| Most hits in the existing shelf | Light, animation timing, camera, physical access, contact, movement |
| Most hits in the outside lists | Animation timing, sound, contact, immersive displays, light, physical access |
| Fewest shelf hits among signals in three or more dated streams **in each year** | Immersive displays, point scenes, evaluation, crowds and detail, character poses, localization |

These are three ways to generate leads. They do not rank importance. The last reading put head and hand tracking near the top with only four hits on our shelf, including incidental mentions. It suggested checking what happens when a display depends on a signal that can disappear. The adjacent question about crowds led us to compare the animation that looked most accurate with the availability of an actual cue. [Inspect that decision](attention/plan.md).

The outside total alone would give a single open-source engine more than half the votes. Equal representation can also mislead. Dropping CEDEC removes every 2026 heading match for co-located play. Reading the three summaries shows [strategy for multi-agent play](https://cedil.cesa.or.jp/cedil_sessions/view/3395), [cooperation with an NPC](https://cedil.cesa.or.jp/cedil_sessions/view/3281) and [animating multi-combatant action](https://cedil.cesa.or.jp/cedil_sessions/view/3359). None of those descriptions establishes how a split screen should behave. The Japanese vocabulary is deliberately broad. A [household study](https://doi.org/10.1145/3748619) and a [working viewport example](https://github.com/gdquest-demos/godot-4-split-screen-coop) offer different starting points. [See the leave-one-stream-out comparison](matrix.md#what-changes-if-one-stream-disappears).

## What happened to the first three gaps?

We used the last shortlist to write three experiments. The first check in each row looked reasonable until we changed the comparison. All three use synthetic inputs. They test how a measurement can mislead.

| Lead | Seductive result | What to ask next |
| --- | --- | --- |
| [Head and hand tracking](../reacquire/) | A ring stays perfectly centered on the pen. | Does the tip still meet a fixed mark in the room? Move the eye and pen through the same bad transform. |
| [Point scenes](../points/) | The reduced image is the closest match on average. | Can the left and right lamps still change independently? Try a feature behind a post too. |
| [User evaluation](../choice-of-test/) | Reversing the order balances the comparison. | Did we measure the first encounter? Give both builds the same practice benefit near a deadline. |

Each question adds a control that could change which fix we ship. None of these tests establishes how common the defect is.

## Which leads did the words miss?

We grouped 3,592 index entries into **3,142 heading records**. Of these, 1,631 hit no rule. To see what that discarded, we examined eight hits and eight misses from each of five 2026 streams and the undated access list. We read the headings in a deterministic order unrelated to citation counts and wrote one decision per heading. [All 96 choices with reasons](audit.tsv).

| Editorial judgment from the heading | Among 48 hits | Among 48 misses |
| --- | ---: | ---: |
| T · Can already describe a relevant comparison | 25 | 8 |
| I · Read further before proposing a test | 13 | 19 |
| P · Pass for this scope | 10 | 21 |

This is a small, intentionally balanced editorial audit. A hit might refer to server elasticity, social friction or translation of a 3D shape. A missed title can suggest an open physical question. Neither column estimates precision, recall or a population rate. A different reviewer might disagree with our scope. A heading cannot establish a finding, an engine defect or the whole contents of a talk.

Use a second route. In the [NDC Replay study](studios/ranked.md), 32 descriptions from a visual art and sound slice of 699 archive entries gave no direct example of a traveling facial shadow encoded as thresholds. Targeted reading of [two technical accounts](studios/reading.md) did. The archive also sent us back to an [existing exercise](https://dlcksghl159.github.io/realism-lab/library/?note=p648#results) about an icon beside a sprite. Reusing the old test was the right decision there. Those 699 entries and the other targeted readings stay outside the 3,142.

## A decision log for the next pass

| Follow-up | Evidence needed | Current decision |
| --- | --- | --- |
| Does an actor remain readable in a real two-camera scene after a view change? | Per-view visibility, actual pose times, stale cues, a person identifying the actor and the end of the warning | The [simulated budget](attention/) exposed the withdrawal problem. Test a real scene before recommending a rate. |
| Can a narrow island of shadow survive a face turn? | An authored facial light sweep including a held-out turn, texture budget and an artist’s comparison at normal size | Use [the change-count diagnostic](studios/). Leave style and placement to the artist. |
| Can we maintain the identity of a tiny feature during a change of detail in a point scene? | A redistributable or procedural scene, prescribed camera paths, visibility at a measured cost, a fallback on limited hardware | Retain for a separate study. A point-cloud title is not evidence that a splat renderer suits a project. |
| Can two input hints disagree after a device reconnect? | A reported device identity, platform events, actual binding and visible glyph on two devices | [A keyboard report](https://github.com/godotengine/godot/issues/110906) motivates a check. A simulated device list alone cannot reproduce the hardware condition. |
| Do two spoken object names remain distinguishable with a particular voice? | Intentional replay, interruptions, speech speed, language and listener accounts | Use the [message test](access/) to remove provably stale outputs. Ask listeners before choosing speech order. |

Retire a question when the existing test covers the proposed change and boundary, or when it would dictate the creator’s game rules. Reopen it when a new source supplies a counterexample, a previously excluded player, a different cost constraint or a new way to measure the same outcome.

## Source boundaries

- [GDC 2025](https://gdcvault.com/browse/gdc-25/) and [2026](https://gdcvault.com/browse/gdc-26/). Grouped slides and videos by normalized displayed title per event. Of 914 groups, 429 displayed titles end in an ellipsis. A shortened prefix can merge different talks. No gate or playback was needed for the headings.
- [CEDiL 2025](https://cedil.cesa.or.jp/cedil_sessions/search?event=756) and [2026](https://cedil.cesa.or.jp/cedil_sessions/search?event=760). All returned CEDEC archive cards for each event. These reflect published material, with different coverage from the live timetable.
- [I3D 2025](https://i3dsymposium.org/2025/papers.html) and [2026](https://i3dsymposium.org/2026/papers.html). Program entries include invited work such as four JCGT presentations. The year of presentation can differ from the original publication year.
- [CHI PLAY 2025](https://hcirxiv.org/volumes/2025.pacm-chiplay/) and [2026](https://hcirxiv.org/volumes/2026.pacm-chiplay/). We used [Crossref metadata](https://www.crossref.org/documentation/retrieve-metadata/rest-api/) for PACM HCI 9(6) and 10(7), excluding the editorial. The collection used the journal issue metadata after the conference site could not be read. Companion proceedings are outside this count.
- [Godot public issues](https://github.com/godotengine/godot/issues). Twelve topic labels, bug label, January through September for each year. Take up to 100 newest per label. The 1,852 entries reduced to 1,627 distinct issue numbers. This is a recency-biased title sample. Reports include editor behavior, may be resolved, and can describe the same cause under several numbers.
- [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/). The 129 positions on the list collapse to 112 linked destinations. A link repeated across categories gets one opportunity to match. The undated column is excluded from annual breadth counts.
- **Our own 1,000 [exercises](../../docs/notebook.json).** Search the English label, exercise and optional keywords. The text is much longer than a heading. We compare which topics surface under different rules. We never divide one stream’s count by another to estimate coverage.

The [rules](signals.tsv) use normalized English and Japanese fragments with an extra pass over camel-case words. We inspected common terms and a deterministic sample in the 2025 streams to choose them. The 2026 application checks transfer to another year. Title checks during collection exposed some records in advance. The vocabulary is frozen here, including mistakes. If you change it, keep the results separate. These are public metadata snapshots from 30 December 2026. The API query on 2026 publications runs through 28 December. Some sources update retrospectively.

## Reproduce

From the root, use Python 3.10 or newer. The first command checks [grouped IDs and labels](labels.tsv), sampling, counts, ranking and [the matrix](matrix.md) without a network. The subsequent checks replay the five starting studies and the three follow-ups.

```sh
python -S studies/horizon/check.py
python -S studies/horizon/attention/check.py
python -S studies/horizon/icons/check.py
python -S studies/horizon/studios/check.py
python -S studies/horizon/edges/check.py
python -S studies/horizon/access/check.py
python -S studies/reacquire/check.py
python -S studies/points/check.py
python -S studies/choice-of-test/check.py
```

The audit sorts each stream by the hexadecimal SHA-256 of the UTF-8 text `lab-1|stream|year|firstID` and takes the first eight in each match group. The first ID is the lexicographically smallest string in a merged row. The undated year is zero. For the three shortlists, ties break on the signal key.

The published rows omit heading text. Repeated issue IDs preserve query overlap. Access IDs are one-based positions on the captured list. Other IDs identify a session, DOI, JCGT path or issue. The [receipt table](queries.json) hashes the exact inputs to our parser, including the small field projection returned by the GitHub CLI. It verifies provenance of cached inputs, without guaranteeing identical headings on a later date.

To run a **new** search, review the [24 index requests](indexes.json) and [24 public issue queries](issues.py) first. Use a new local directory and the GitHub CLI. The collector makes ordinary read requests and stops on errors. Service responses, page counts and archive labels can change. Verify the collection boundaries before comparing counts.

```sh
python -S studies/horizon/collect.py .local/new-headings --fetch
python -S studies/horizon/screen.py .local/new-headings .local/new-matrix
```

Only publish your own decisions and measurements with their sources. Keep copied pages, raw responses, personal details and third-party material out of the distribution. [Selection design](design.md) · [All studies](../) · [Using the skill](../../skills/realism-lab/SKILL.md)
