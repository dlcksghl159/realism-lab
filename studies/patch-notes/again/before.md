# Would you add that check before reading the next patch?

**Plan, 31 December 2026.** A game reports a visual repair. Give a tester the statement and room for one more case. If we read two more patches, does the second one supply a condition that both the original statement and that test missed?

The [scouting guide](../../../skills/realism-lab/references/scouting.md#get-outside-the-first-search) already recommends following a repair. [Pioneer](../reading.md) supplied a disputed example. The [earlier forecast](../../forecast/) chose among broad checks. Here we keep the **same visible object and symptom** and ask what would change the acceptance test.

## Two pilots outside the sample

In Wesnoth [1.16.1](https://github.com/wesnoth/wesnoth/blob/237adec3124345813445383f74ef35884d9c4069/changelog.md?plain=1#L21-L28) the team reported restoring missing sidebar tooltips. Hovering over a unit type was one example. [1.16.2](https://github.com/wesnoth/wesnoth/blob/a623cc2575fa365a60f745ec45e2ee6eb692a785/changelog.md?plain=1#L58-L61) mentions the missing tooltips at low resolutions such as 800 × 600. The section and ticket numbers changed. The earlier note about small displays concerned a different control, the add-ons search box. We would add a small display to the tooltip check. These notes leave the cause open.

OpenTTD advertised [a moving title camera in 12.0](https://www.openttd.org/news/2021/10/17/openttd-12-0). Its [12.1 announcement](https://www.openttd.org/news/2021/11/08/openttd-12-1) describes stopping the scroll during interaction. The [shipped code](https://github.com/OpenTTD/OpenTTD/blob/17dfc6e28aac5ad2290e849b03893a416be97b03/src/intro_gui.cpp#L190-L253) checks cursor movement, starts a two-second timer and keeps advancing camera time. A change of camera command bypasses the pause. Try moving the pointer through a cut. The [zoom limit correction](https://github.com/OpenTTD/OpenTTD/blob/17dfc6e28aac5ad2290e849b03893a416be97b03/changelog.txt#L1-L13) concerns another behavior on the same screen. The original camera was a feature, so this pair falls outside our repair count.

## Freeze the source and the order

Use four consecutive maintenance releases in each of two later series. The projects publish compact text histories with different conventions for organizing fixes. We checked tag references and page availability without reading these release sections. This is a historical review. The notes already exist, and prior familiarity with either game is possible.

| Game | First repair list | Second repair list | Third patch | Fourth patch |
| --- | --- | --- | --- | --- |
| OpenTTD | [13.1](https://github.com/OpenTTD/OpenTTD/blob/7f987c8d3aaa0dc1648d1351f3bcc7188d2be3a7/changelog.txt) | [13.2](https://github.com/OpenTTD/OpenTTD/blob/d4df692a707dcc428e98b11dfe4c2e51c922d661/changelog.txt) | [13.3](https://github.com/OpenTTD/OpenTTD/blob/d854bb82e51bb5a4bd59a0363f34d22384758aa0/changelog.txt) | [13.4](https://github.com/OpenTTD/OpenTTD/blob/7e457a367e67f4e1b7d28ebd769e3a649ea60175/changelog.txt) |
| Battle for Wesnoth | [1.18.1](https://github.com/wesnoth/wesnoth/blob/e461e357298d0c9175c58771db8329fb3e50a579/changelog.md?plain=1) | [1.18.2](https://github.com/wesnoth/wesnoth/blob/32b82e1c47159954ee626fb6ec3165bd6ede6ef2/changelog.md?plain=1) | [1.18.3](https://github.com/wesnoth/wesnoth/blob/c7ea504892cad0ac876d904c609362c584db39f8/changelog.md?plain=1) | [1.18.4](https://github.com/wesnoth/wesnoth/blob/d102e99d02d0dcfba483cf00ea9d5325573819c1/changelog.md?plain=1) |

Read only each tag's own section, down to the next version heading. Use every subsection. Count an OpenTTD change entry or a Wesnoth list item, joining wrapped lines. A parent that only names the subject gives context to its children. Keep file line numbers. If a section cannot be verified, flag the affected windows and omit them from both horizons without replacement.

1. Read patch 1 in each game. Freeze both lists of tests before opening patch 2.
2. Patch 2 serves twice. Freeze its tests before comparing its notes with patch 1 or opening patch 3.
3. Read patches 3 and 4 in order. Follow patch 1 through **2 and 3**, and patch 2 through **3 and 4**, within each game. Use publication sequence. We cannot date the original failure this way.

## One extra case from the repair alone

Take every explicit correction to a visible game object, readout, layout, view or motion. Require a named surface and an observable fault. Skip new features, preferences alone, general polish, crashes alone, rule changes and internal work. For a compound item take the first eligible correction. Within a release merge duplicates with the same object, action, symptom and stated conditions. Call each retained repair an **anchor**.

Show the test writer one statement at a time with only the parent noun if needed. Record the object, action or state, expected visible result and all conditions the statement names. Leave missing details open. Then write **one** extra case. Vary a single setting, scene state or event in the action. Specify which value or transition to try, what should stay true and the phrase that suggested it. If no case follows, record none and keep the anchor. Save these decisions before the next patch. A single reader may remember adjacent text. This measures the proposals actually written.

For the pilot, trying the same hover at 800 × 600 would anticipate the later condition. Moving away and hovering again would miss it. We already know both pilot outcomes.

## What counts as new?

Read every later item, including ones with different labels or references. Hide the extra test while deciding which items match. Require the same named object or control, compatible action and same observable fault. A later correction must **explicitly identify a circumstance** for exercising that fault. Keep all required parts of a circumstance together. Separate independently sufficient alternatives. Record the pair and circumstance before revealing the test.

- **Stated** if the original statement already specifies that case.
- **Anticipated** if only the frozen extra test exercises that case and checks the required result.
- **Missed** if neither does. A broad instruction to vary resolution cannot cover a named low-resolution case. A concrete example within an expressly named range can.

Keep repeats without a condition, changed requirements, related symptoms, doubtful links and no mention separate. Flag a regression or reversal only when the project says so. Preserve uncertain calls and show how accepting them would affect the conclusion. Use just these notes for scoring. Keep public records to source locations, short original judgments and counts.

## Decision

At each horizon count anchors with at least one condition absent from the original statement. Count again after allowing the extra test, leaving only anchors with a miss. Report both counts over all eligible anchors by game and starting patch. The primary difference is **anchors with a miss after two patches minus anchors with a miss after one**. Count an anchor once even if several conditions appear. Show later additions to already counted anchors separately.

Patch 3 can support both windows. Show the distinct later items and repeat the comparison assigning each qualifying later item to the most recent matching anchor, breaking ties by earliest source line. Make that assignment before determining whether the extra test covered the condition. The windows share evidence. Treat the counts as descriptive.

If the second patch adds at least one missed anchor under both readings, recommend checking a second patch before generalizing a repair in these series. If the readings disagree, show the shared evidence that changes the call. Otherwise the extra pass has no demonstrated gain on this measure. Keep zero matches. With no eligible anchors report no comparison. Silence cannot tell us whether a fix held.
