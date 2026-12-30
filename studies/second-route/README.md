# Is the test missing, or did we miss it?

A player typed Chinese into a game. The conversion choices never appeared. The unfinished word sat in the corner of the screen. Our lookup found a test about committing text with Enter. **Both readers gave it credit.** You can pass that test without finding out where the choices went.

[Original report](https://github.com/rime/weasel/issues/1664) · [27 requests](sealed/inputs.tsv) · [Decision before the search](plan.md) · [Methods](protocol.md) · [Replay](replay.md)

We wanted to decide whether to change how an agent finds a test in this skill. One AI agent reading the guides directly found useful material for **23 of 27** requests. The four automatic lookups reached **5 or 6** each. A closer check of what the passages actually tested exposed four more questions worth investigating.

![A matrix of 27 requests and five methods. Four automatic methods have two to four dots each under a stricter reading. A reader navigating the same passages has twenty. Six columns have no filled dot.](map.svg)

[Text version with item IDs](reach.tsv). A filled dot means the two original AI judges and a later critic accepted the same item. A ring means a match by the original pair alone. A dash means the original pair found no shared direct test in those results. The six shaded columns mark the remaining gaps. **Each edition has three different questions.** This figure cannot rank languages.

## What did each search return?

A separate AI collector adapted [public accounts](sealed/reading.md) into new questions, three per edition. An assistant translated each request and added a separate list of terms without seeing the desired checks. One reader searched the [1,748 passages](passages.tsv) freely. The four automatic searches each used one query and the first three results. We pooled duplicate results within each question, hid the methods and asked two fresh AI readers to grade every display. They had the intended decision, control and observable outcome. The searchers did not.

A direct result offers a useful action and a way to distinguish outcomes. The primary reading permitted a test of **part** of the decision. Both judges had to select D on the same result. A wrong first suggestion here means both called it off target. These are judgments about excerpts. No one attempted 27 game fixes.

| Method | First result direct | Direct within three | Off target first | No results | Mean characters per result |
| --- | ---: | ---: | ---: | ---: | ---: |
| A · Original request in the local catalog | 4 | 6 | 17 | 0 | 199 |
| B · Literal English in the English catalog | 3 | 6 | 10 | 0 | 188 |
| C · Literal English in the full passages | 2 | 5 | 13 | 0 | 449 |
| D · C plus separate technical terms | 4 | 6 | 10 | 0 | 459 |
| E · AI reader navigating the passages | 21 | 23 | 0 | 2 | 474 |

[Score table](scores.tsv) · [All pairwise changes](paired.tsv) · [Ranked grades](matrix.tsv) · [What the reader did](reader.md)

### Keep the automatic lookup optional

- **A tie hides eight changed outcomes.** Translating the query for B gained N08, N14, N18 and N26, and lost N05, N13, N17 and N23. Only two successes overlapped. The [wording review](wording.md) flags three borderline translations. None of those three explains these eight changes.
- **Longer passages gave more to read.** C gained two and lost three against B. The source text and ranking both changed. With only the added words changed, D gained N24 and N27 and lost N14 against C. That net gain of one misses the planned minimum of two. The passage candidate remains C. With five successes, three losses to A and a target of at least 14, it misses the promotion rule. Put C after A and it would add N08 and N14 but ask the reader to inspect up to three more results.
- **Direct reading deserves time.** E retained all six of A's successes and added 17. It alone reached 13 requests among these five methods. Automatic lists alone reached N14 and N27. E had permission to abstain, inspect neighboring paragraphs, use several search terms, revisit a candidate and select more than one result from a section. It returned 67 results. Each automatic route returned 81. We did not measure comparable time, model cost or developer effort.

### Ask what could still go wrong

The two judges agreed on 294 of 322 distinct displays. Only 67 were direct matches for both. Agreement also includes 159 joint rejections. [What the 28 disagreements teach](disagreements.md)

After seeing N14 we froze a [stricter question](scrutiny-plan.md). A fresh AI critic wrote a [minimum observation](demand.tsv) for **every** request before reading the deck. The critic then graded all 322 displays, including the ones both original judges rejected. Require all three to agree on a useful test of the main failure and the counts fall to **4, 2, 2, 4 and 20**. The extra reading was proposed after scoring. It changes both the reader and the question. It cannot qualify an automatic route for promotion.

| Still missing across all lists | Next comparison to ask for |
| --- | --- |
| N04 · A turn plays after a teleport | Compare body facing at the first presented frame with the requested rotation. Keep the later pose as a separate check. [Try the landing](../landfall/) |
| N05 · A rejected press interrupts walking | Hold an unavailable action while changing travel direction. Look for new movement before release. [Reverse the boat](../rowing/) |
| N12 · The clue gives coordinates the map omits | Compare the pin with an independent location. Change which survey supplied the numbers. [Try both maps](../almanac/) |
| N14 · Composition appears in a corner | Keep the words. Move the insertion point, scroll the field and check the choice panel separately. [Move the sign](../caret/) |
| N20 · Tires stop leaving marks on the road | Compare the distance of the last **new** imprint with the lifetime of existing imprints. [Compare tire marks](../treads/) |
| N21 · The player asks for a color by name | Give the same palette a stable name or number. Match the intended shade and confirm it after moving focus. [Move the paint](../swatches/) |

[Secondary counts](secondary.tsv) · [The critic's item decisions](scrutiny.tsv) · [Original hits lost and possible rescues](disagreements.md) · [A closer look at the tires](outside.md)

## What should an agent do?

1. Keep the original complaint and a working comparison in sight. Name what would still be broken if an apparent fix passed.
2. Try the existing lookup when a phrase is distinctive. Inspect the guide around a candidate and at least one plausible alternative when the check is weak. A title alone can hide the right paragraph or suggest the wrong one.
3. Complete the sentence **“Even if this test passes, the player could still…”**. If the original failure fits there, find a more direct check, ask for missing evidence or propose one small experiment. Mark the difference between a newly proposed test and one the project has already run.

[Use this in a project](../../skills/realism-lab/references/scouting.md#check-whether-the-gap-is-in-the-search)

## What the comparison cannot establish

This was a deliberately small collection from searchable public discussions. The collector knew the project. Twelve requests were [related to earlier topics](wording.tsv). None met one reviewer's definition of a close repeat. Another reviewer could judge overlap differently. Forum reports describe particular versions and circumstances. Our proposed comparisons are interpretations.

All search and judging roles were AI assistants. Fresh contexts and procedural separation limit direct leakage while shared model behavior can still create agreement. Display lengths and style can reveal where a result came from. We graded English renderings, including the English counterpart of localized catalog hits. We did not measure the quality of those translations, a person's ability to use the result or the chance that another assistant would find it. The pool cannot tell us how many tests everyone missed.

Original code [MIT](../../LICENSE) · Original text, data and figure by Realism Lab contributors [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The linked discussions and publications remain with their respective authors.
