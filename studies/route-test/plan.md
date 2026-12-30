# What would earn a check?

This sheet precedes the four manuals and the outcome reports. A check of the public issue service returned aggregate counts alone. The raw technical and language queries returned 7 and 6 items for DDNet, 1 and 6 for Luanti, before filtering and removing overlap. No issue text or ID was displayed. [Project and sampling choices](scope.md).

## Menu

The routine check, **Z**, commits one word in the intended script by typing. Inspect the final field for missing, doubled, corrupt or unwanted letters. Keep this same check for both routes. Run it before adding anything.

| ID | Extra check | Evidence required to select it from a manual |
| --- | --- | --- |
| A | Open the game field with the input method already selected. Start typing. | How text input or the input method becomes active at a field or session boundary. |
| B | Switch modes or scripts with the field open. Type again. | A control that changes input mode, language or character set during use. |
| C | Pause and change a reading before committing. Inspect the temporary text. | Temporary text is displayed, replaced or distinguished from committed text. |
| D | Move the caret or field. Check where the candidate window appears. | Placement or control of the candidate or composition window. |
| E | Request or move among conversion candidates. Keep track of which candidate is selected. | A way to open or navigate candidates. |
| F | Accept a conversion with a key. Inspect both the word and the game command on that press. | A key or specific gesture that confirms a conversion. |
| G | Back out of a conversion. Inspect the draft and the field. | An explicit operation to cancel a pending conversion. |
| H | Move the insertion point or delete part of the uncommitted reading. | A way to edit within temporary text or to locate its internal selection. |
| I | Change focus or shut the field with conversion still in progress. Check what survives. | Described handling of a composition on focus loss, blur or deactivation. |
| J | Type while a game shortcut uses the same key. Look for an unrelated action. | How composition or entry consumes, blocks or passes keys to other actions. |
| K | Delete or move through a committed word one visible unit at a time. | Navigation or deletion that explicitly addresses multi-unit text. |
| L | Hit the game field's length limit during conversion. Inspect the boundary. | A limit on text length or incoming text chunks. |

A source can motivate the operation without predicting a game bug. For example, a key that confirms an IME conversion supports F even if the manual never mentions chat. A key that submits an ordinary line is weaker evidence. An unrelated UI element that happens to use that key supplies none.

## Score the reading routes

Give each source and operation a 2 for direct support as defined above, a 1 when the corresponding operation appears but a required distinction or context is missing, and 0 for neither. Score one point of support at most once per page at each level. Record a reason for every nonzero support judgment. Z stays outside this ranking.

Rank by number of direct pages, then number of weak pages. Select up to **three** extra tests using only checks with direct support. Use the same number on both sides, reducing both to the smaller available count if necessary. Break remaining ties in menu order for the first printout. Also show every tied selection. Keep the labels fixed before seeing any issue. A separate wide reading treats direct and weak support equally. Inspect smaller budgets and remove each project once. The uniform reference draws the same number of checks from A through L.

## Outcome score

Open the reports selected in [the scope](scope.md). Read the opening description and title. Exclude later comments, external links and screenshots from scoring. Use the stated symptom as reported. No attempt to confirm that a build had a defect.

- **Direct.** The report describes an actual failure in an in-game text-entry path, and enough of the specified operation and consequence to justify reproducing that check. Missing input on activation needs an activation context. A specific candidate window in the wrong place warrants D. Failure while typing alone does not identify a press, conversion phase or cause. Z needs a final text failure. Give multiple marks only for separately described operations.
- **Possible.** An incomplete symptom, a requested capability without an observed failure, an uncertain match to the operation, or an issue requiring inference. Keep it separate. A reference to an IME alone supplies no operation.
- **Outside.** Translation, static font rendering, keyboard layout without a text field, operating system installation alone, or other work outside the decision. Keep a row. Do not resample a miss.

For the fallback threshold in the scope count reports with any direct mark, including Z. If the opening text is unavailable mark it unknown and report the loss. A primary point is a distinct sampled issue covered directly by at least one extra test **and not already covered by Z**. Also count occupation of distinct project and operation pairs, using only those same issues. Inspect the reports lost when Z already covers one part. Compare wider judgments, all ties and the language-title stratum by itself.

The two projects are held apart from the inputs used to choose questions. This is a comparison of transfer across public documents. It cannot estimate the value of an intervention, the rate of a problem or the experience of a person. Keep a useful test even if the route proposing it loses. Write the implementation comparison and its failure condition before running it.
