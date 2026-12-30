# One more row to read

**Plan fixed before coding the examples, 30 December 2026.** This is a design note, without external registration or blind review. We had read the earlier lab methods, searched our exercises, chosen a question and inspected search results and table structure. That pilot exposed column names, some identifiers, names for a few classes and the presence of timed examples. No example timelines, retrieval scores or pair outcomes had been recorded. Report any changes separately.

## Decision

A game identifies two objects partly by repeating movement. The camera affords a short glimpse. Could two *different* full motions give exactly the same busy glimpse? Which rival should a developer inspect if there is time to compare an anchor with just one other entry?

Take the organization of a signal handbook seriously. **Look one row away**, without reading the words or the seconds. Authors who group alternatives together might put troublesome neighbors close. They might also go out of their way to make neighbors distinct. Compare the same anchors, same candidate set, same pair budget and same outcome under every route.

## Fixed frame

Use the printed order of all numbered class and subclass rows in Table 2 of [IALA E-110, edition 4, December 2016](https://www.iala.int/content/uploads/2017/03/E-110-Ed.4-Rhythmic-Characters-of-Lights-on-Aids-to-Navigation_16Dec2016.pdf#page=5). This historical table supplies a bounded set of contrast cases. We want an example where the author supplies both a verbal description and a timing diagram. We are studying game presentation. Keep all decisions about equipment and real navigation out of scope.

- Keep one example per numbered row. Take the first complete worked cycle in reading order with two states, light and dark, and a number for the duration of each part, including explicitly repeated variables. Use exact decimals. Check their sum against a printed period if given. A constant color is fine. Exclude changes of color or brightness within the lit state, always-on signals, headings without examples, unresolvable diagrams and inconsistent durations. Do not infer times from widths, recommendations or other editions. Log every exclusion.
- For words take the row’s own class and general description, ignoring capitalization for comparison. Join wrapped lines with spaces, keeping lexical hyphens. Omit footnote markers and other columns. Recheck transcriptions on the actual page. Make these decisions before computing pair outcomes. Below eight usable rows, abstain from a comparison of routes. Keep this source even if the result is empty.
- Record IDs, pages, inclusion decisions and counts. Keep third-party prose, diagrams and timing sequences out of the release. Supply an offline calculation from the saved comparisons and code for a fresh extraction from a reader’s own transcription.

## Reading routes

Give each eligible row a turn as anchor. The candidate list is every other eligible row. For each route share ties uniformly, without replacement for a second choice. Compute the average over *all* tie resolutions. Do not favor any particular identifier or choose a seed after looking.

| Route | Preference |
| --- | --- |
| Neighbors, the proposal | Smallest absolute difference in position in the retained table |
| Game vocabulary | Largest Jaccard similarity of matched tag sets from the [30 heading rules](../horizon/signals.tsv) and [10 paper rules](../discovery/analyze.py), maintaining separate tag names and each screen’s text normalization. Score two empty sets zero. |
| All words | Largest weighted Jaccard similarity of distinct English letter runs after case folding. Give a word appearing in `d` of `n` rows weight `n + 1 − d`. No stop list or stemming. |
| Period | Smallest ratio of longer to shorter total cycle time. A numerical challenger with access to one timing summary. |
| Any row | Tie all candidates. |

The game rules originally screen for topics. Overlap as a way to pick a rival is our adaptation. All routes get the same table, including the rows a game search might discard. The all-words route can use vocabulary the lab never thought of. Budget counts pair inspections. Record differences in the information needed to make a shortlist.

## Outcome fixed before ranking

Treat the worked examples as ideal binary signals repeating forever. The entry phase of each is unknown and may differ. A pair qualifies if the complete signals differ even after any time shift, but for a **positive interval** of entry phases an identical **1.2 s** segment is possible. Require at least two state changes strictly inside the segment. A single long plateau, one edge and isolated endpoint coincidences do not count. Use continuous time with exact arithmetic. Record complete equivalences separately. Keep all eligible anchors including the ones with no possible hit.

For each route, count anchors where the selected rival qualifies, averaging ties exactly. Also show certain and possible hits across ties and the ceiling from inspecting all pairs. Give each anchor equal weight. Report how many rows escape all game rules, as distinct from poor ranking among hits. Call the proposed ordering useful for this particular search only if it beats game vocabulary, all words and any row on this primary comparison. Report the period result either way. No inference to other sources. The two directions of a pair and rows of the same family are related.

Repeat at 0.6, 2.4 and 4.8 s and with two rivals at 1.2 s, counting at most one success per anchor. Check whether a primary lead depends on duration, budget or tied choices. These are sensitivity checks. Keep a negative result. The lengths come from an original camera exercise below, independent of the tabulated speeds.

## Try to break the transfer

An object carries a raised or recessed tab. Only the tab differs. The two game loops each last 16 ticks. A is raised on ticks 0, 1, 6 and 7. B is raised on ticks 0, 1, 7 and 8. Each tick lasts 0.1 s. At 60 frames per second enumerate every starting frame of both loops. Keep these made-up motions even if the catalog supplied no qualifying pair.

- In a 2D side view move the tab at 100 pixels per second. In 3D project a lateral motion of 2 metres per second through a camera with focal length 400 pixels at constant depth 8 metres. Also try 4 and 16 metres. Admit the indicator when its projected center falls inside a fixed 120-pixel horizontal window, including the left edge and excluding the right.
- Compare one window with two identical windows whose leading edges are 160 or 240 pixels apart. Keep the clock running during the gap. Also try an uninterrupted 240-pixel view. Same number of exposed frames need not mean same opportunity to tell the objects apart.
- For each view count starting phases of A and B admitting an exact match to some phase of the other object. Count matches with at least two changes inside one window separately. Check a common starting phase as well. Check that the matched 2D and 3D traces agree. Expect repetition after a full period to add no information. Try to defeat a successful spacing by changing depth.

This tests the evidence available before an identification input. It cannot show what a player sees, enjoys or chooses. A successful timing change may be fragile. Preserve an alternative cue and ask for a separate test in the intended game.
