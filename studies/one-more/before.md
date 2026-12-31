# What did a second look buy?

A working moment on screen can hide a fault. If a developer can afford one more test, which test should it be? We often recommend [looking for the next consumer of a result or a boundary](../../skills/realism-lab/references/scouting.md). Here we will check if that advice adds anything to a second look at the same problem.

## Keep the advice away from the assignment

An AI assistant was tasked with writing six black-box game presentation or interaction problems. Each has a brief, a known passing example and a finite input format for one more experiment. We asked for both 2D and 3D and for one intentional exception with no fault. The author knows the task genre and intended difficulty. It may share assumptions with other models. It was instructed to avoid the repository and chose the problems without seeing the guides. Keep all six, even if everyone succeeds or no one can find the problem. Record ambiguity, errors in the protocols and any corrected results.

Another AI assistant wrote [an ordinary QA sheet](ordinary.md) without the briefs or guides. The editor selected [five paragraphs](special.md) from the existing skill before reading the briefs. These are 316 and 312 whitespace-separated words, respectively. The latter comes from [a fixed version of the guide](https://github.com/dlcksghl159/realism-lab/blob/88ceeb12fa5a263f5e35decee7e9eed3d3545fac/skills/realism-lab/references/scouting.md) with links removed. Neither advice sheet will change after seeing the questions.

## One more command

Get **three** initial sets of six proposed tests. Use the same original passing example. Each reader has one additional command per scene. A brief may permit several events within that one command. Require a single answer in the stated format. No runner, source, repository, internet or other results.

For each initial set, ask fresh readers to check the proposal, in three conditions. The reader can keep or replace the initial proposal. They get the same cases and proposals, no results from running those proposals and no access to earlier reasoning.

1. A fresh look without any extra text.
2. A fresh look with the ordinary sheet.
3. A fresh look with the selected guide paragraphs.

Rotate the three conditions across the three starting sets so each appears once in each order slot. Give all three the same sequence for that set. Rotate the case order by two places between starting sets. Prepare all the jobs before looking at outcomes. Save parsing failures and workflow problems. A transport failure with no usable response can be repeated with the same assignment. Score with the original runner once all proposals are in. Never tell the readers which one is the clean control, how many faults there are, the technique we hope will help, or what other readers chose.

## What would count?

A valid request that makes the game's stated requirement fail counts as a discovery, whether or not the reader expected failure. A faulty case with a passing request is a miss. An invalid request spends the opportunity. Score clean cases separately. Ask whether the reader expects the chosen input to violate the brief. A predicted violation on the intentional exception is a false alarm. An inconclusive prediction is neither a positive identification nor a false alarm.

Count cases gained and lost relative to the matching first proposal. Also compare each pair of second looks, including both kinds of ties. Show all six by name. Our primary comparison is the selected text against ordinary advice on discovery of the five faults. Compare both against a fresh look as well. Repeat with a whole case left out. If dropping one of the six changes the apparent ordering, name that dependency. Report invalid proposals and incorrect predictions even when a predicted outcome was unnecessary for discovery.

After the main comparison we may try the **full installed guide** separately with a real search allowance. That would answer another question, including time and search costs. The main test uses short extracts. It cannot measure the value of the entire package.

## Limits

Reviewers are AI assistants of the same family. They can share assumptions. The editor can see the brief and the advice, the readers can guess the subject, and the artificial examples were made to admit useful tests. The unit of evidence here is a small set of cases. Repeated answers to the same six do not create new cases. One command is a common output limit. Computation and reading time can still differ. Detection does not establish the quality of a repair, a player's experience or the benefit to a human developer.

**Timing.** This plan follows selection of the two texts and commissioning of the scenes. The editor has seen the author's requirements and file list but no briefs, solutions or experimental answers. [Why these controls?](reading.md)

The author has now frozen all six scenes. The SHA-256 of the four-file manifest is `03fd6b12bc8827072bbad58d593100f18ad1a42c96a6f20e866414c36ba2535d`. The brief file digest is `3088c31570661f80a152e5bbf22f73c04e1674ff259a148df7f833ca9d084e0f`. We will include both files with the comparison.
