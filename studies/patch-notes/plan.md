# What does one line buy?

**Decision recorded before reading the selected release bodies, 30 December 2026.** No external registration or blind review. We chose two projects on purpose and saw project pages, release dates, attachment counts, note lengths and list structure. A search for controls also exposed unassigned snippets from the 2D project’s general history, including examples of graphics settings, menus, playback and number keys. We had saved the eight selected bodies locally. We had not read those bodies, coded rows, or run the topic rules on them.

## Where to look

One test session is free before a release. Should we **compare what the game tells us with what has happened**, or **try to make the controls do what we asked**? Lots of printed changes could point one way. A few heavily documented updates could account for most of them. Record both, including a tie, a failure to reverse, or too little evidence.

Start from [Brogue CE](https://github.com/BrogueCE/BrogueCE), a 2D community dungeon game with switchable graphic tiles, and [Pioneer](https://github.com/pioneerspacesim/pioneer), a community 3D space flight game. We wanted different play surfaces and public release histories with builds. We have no measure of the size of either audience. Exclude issue trackers, search results and general change histories from the count.

Use the last complete UTC calendar year in which **each** project published at least two stable GitHub releases with attached files. This selects 2024 through the [Brogue CE](https://api.github.com/repos/BrogueCE/BrogueCE/releases?per_page=100) and [Pioneer](https://api.github.com/repos/pioneerspacesim/pioneer/releases?per_page=100) release indexes. Keep every such release, including small follow-ups. Use the preceding year separately to challenge the result, even if one project has only one release. Stable here means public, with both draft and prerelease flags false. Use publication time, ignoring tag order. Record metadata and omitted records. Do not investigate security reports.

## What to count

- Read every top-level Markdown list item in the eight English release bodies. Match a hyphen or asterisk in column one followed by whitespace or end of line. Attach indented continuations and subitems. Ignore pictures, headings, prose outside the lists and footer notices. Audit the omitted material separately. Older Brogue CE notes put the marker on a line by itself. This gives 164 items in 2024 and 103 in 2023 from structure alone.
- Code the **first practical test** per item in its own words and context. Assign **A** to a change in accepting a command, navigating, binding, targeting or controlling the view, including the act of changing a setting. Assign **R** to the information a game communicates through text, a symbol, a menu readout or another state cue. A wrong key hint goes to R, a wrong key action to A. Assign **S** to the appearance or sound of a scene without an explicit information or control test, including rendering defects. Assign **X** to other rules, content, setup, stability, internal work or changes too vague for one of these tests. Do not infer a new control from a new game mechanic alone. Keep a short reason for each call.
- A wins an explicit overlap with R, which wins one with S. Flag a defensible alternative when this order matters or inclusion is doubtful. For a sensitivity check give every flagged item either its recorded call or its alternative, seeking the greatest and least margin at fixed denominators. These are our judgment bounds. Other readers could find more disagreements.
- Mark direct corrections separately when the item or its governing heading indicates a defect or repair. Include explicit reversions here and log them. A change alone does not establish a defect. A fix alone does not establish a reversal.
- Finish the reading before computing totals and the [lab’s 30 topic matches](../horizon/signals.tsv). Apply its existing normalization to each list item including continuations without sibling text, heading or introduction. Treat any match as a hit. These rules were built for headings. A hit on the wrong word still costs a read. Keep zero-match items in the comparison.

## What would change our choice?

Compare **R minus A**. Show S and X to keep the denominator visible. We are choosing between two sessions, without assuming those are the only useful sessions.

1. **One item each.** Pool the year. Divide the margin by all items.
2. **One project each.** Within each project average the release margins, each divided by all items in that release. Give both projects equal weight. This asks what a uniformly chosen release of a uniformly chosen project suggests. A tiny corrective release gets the same weight as a large feature release within its project.
3. Call a reversal only when both signs are nonzero and opposite. Count all possible pairs consisting of one release from each project under the second rule. Compare release presence, one vote per category per release. To probe packaging, merge items within a release linked by shared numeric references, transitively. Give each resulting group one vote per represented category. A lone item stays separate. A link is a formatting clue, with no guarantee of independent work.
4. Repeat the two main comparisons for direct corrections and for topic hits separately, keeping all release denominators fixed. Compare retained R and A items with all such items. Show what either restriction loses. Repeat the main result on 2023 separately. These checks can weaken a story even when they agree on the sign.

Use one lead for an original follow-up. Prefer a concrete correction we could miss by testing only the reported state or only the action, with a related change from the other game. Inspect the surrounding release context and a contrary case. Prefer something testable without the games, beyond [prior lab checks](../), with a second condition that might defeat the proposed remedy. This last choice is editorial. Write its test contract before computing its outcomes. Do not infer player impact, current game behavior, or frequency outside these notes.

## Reading details fixed after seeing the bodies

Before recording the calls, settle two ambiguities. Both Pioneer years mix repairs with tweaks under one heading. Require a repair in the item's wording in those sections, such as fixing, a missing element, an error or something now correct. Keep a change of preference separate. For a reversal require an explicit undo or return to a prior choice. A removal or an unsuccessful repair alone does not qualify. Restrict A, R and S to the player experience, including options, play modes and save menus. Leave developer utilities, exported catalogs and editors in X. Read overviews for context. Require the counted item itself to name a useful test.

## Additional comparison after seeing the margins

The small 2024 topic list favored A. Would a different list with the **same reading budget per release** often do that? We added this question after seeing both yearly counts. For each release keep its exact number of topic hits but enumerate subsets of that size with equal weight. Leave the recorded judgments fixed. Use the pooled counts. Report the mean number of A or R items, the share of lists with at least the observed number, and the shares favoring each session or tied. This is a reference distribution over reading lists, conditional on these projects and our calls. It cannot estimate the usefulness of searching other sources.
