# Could this advice expose the same mistake?

[The questions](cards.md) and [search terms](questions.tsv) came first. For each we imagined a build that could pass a weaker check. In 2V, for instance, give all four characters an excellent outline, then make the outlines identical. A team check can succeed while a player still loses their own character.

We looked for a usable test in each source. **T** means the same task, **C** the same condition and **O** the same observable result. A dash means none of those requirements survived the reading. **TCO** requires all three and a test that would catch the [specific mistake](questions.tsv). We allowed equivalent actions and substitutions of game assets. The detailed reports supplied the questions, so they have no scores.

## What the counts mean

| Reading route | Sections out of 8 | Distinct tests out of 7 | Distinct with other readings |
| --- | ---: | ---: | ---: |
| Short account | 2 | 2 | See note below |
| First exercise | 2 | 1 | 0 to 1 |
| Best of six | 3 | 2 | 0 to 2 |
| Best of 36 | 3 | 2 | 0 to 2 |
| Selected guidance | 3 | 2 | 1 to 3 |
| Best of six or guidance | 4 | 3 | 1 to 4 |

One hearing question appears twice. A distinct test counts once if either occurrence is covered. For the two reports' own summaries, only the 2D page gave us enough to recover the hearing test. Requiring an explicit compact device in its control summary too would bring that route down to one distinct test.

The range uses the weaker or stronger readings recorded in [our notes on exercises](choices.tsv) and [our notes on guidelines](guides.tsv). For the last row either route must supply the whole test. We gave no credit for assembling a new one from partial instructions.

- We applied [p986][p986] to music and effects in the game’s own settings. The exercise itself omits music. A developer could isolate channels in a studio and still ship just one volume slider. Likewise, we treated combining the two abilities as the gesture in [p762][p762]. The gesture alone may leave the relationship unexplained. Both exercises lose full credit if we disallow those substitutions.
- For 2C, [XAG 107](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-107-input) rules out a late requirement for two sticks. We counted that as enough to expose the proposed failure. A one-stick layout might still need buttons the smaller device lacks. Requiring explicit hardware fit removes the match.
- For 3V, [XAG 101](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-101-text-display) includes character text. An exhaustive check of every line would cover unvoiced dialogue too. Giving credit for that broader route adds one match.

The equal totals for exercises and guidelines can disappear with these choices. No recorded reading asks both roles to steer with one stick each under the same automatic camera. These are editorial judgments by one assistant, with no independent coding or blinding. The ranges only describe the alternatives we wrote down.

## The six retrieved exercises

We ranked English titles and instructions from [the lab notebook](../../docs/notebook.json), inspected 30 December 2026. Each column is a rank from the [planned search](plan.md). Letters reflect the subsequent reading. The codes H, U, V and C after each number mean hearing, understanding, seeing and controls.

| Test | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| 2H | [p986][p986] **TCO** | [p960][p960] – | [p630][p630] – | [p375][p375] T | [p631][p631] – | [p874][p874] – |
| 2U | [p466][p466] TO | [p762][p762] **TCO** | [p922][p922] – | [p980][p980] – | [p463][p463] – | [p680][p680] TO |
| 2V | [p980][p980] – | [p789][p789] – | [p922][p922] – | [p503][p503] – | [p590][p590] – | [p978][p978] – |
| 2C | [p937][p937] TO | [p994][p994] – | [p362][p362] T | [p999][p999] T | [p472][p472] – | [p965][p965] – |
| 3H | [p986][p986] **TCO** | [p960][p960] – | [p630][p630] – | [p375][p375] T | [p631][p631] – | [p874][p874] – |
| 3U | [p952][p952] – | [p328][p328] T | [p716][p716] – | [p763][p763] – | [p945][p945] – | [p703][p703] – |
| 3V | [p922][p922] – | [p762][p762] – | [p958][p958] TO | [p837][p837] T | [p767][p767] T | [p986][p986] – |
| 3C | [p964][p964] – | [p944][p944] – | [p472][p472] – | [p976][p976] – | [p688][p688] – | [p708][p708] – |

Only 2U had a tie at the top. [p466][p466] and [p762][p762] both matched all three term families with a rarity sum of 2,924. Taking the other one first would already give the best-of-six total.

The cutoff split one tie. For 3U, [p703][p703], [p911](https://dlcksghl159.github.io/realism-lab/library/?note=p911#results) and [p973](https://dlcksghl159.github.io/realism-lab/library/?note=p973#results) tied at 1,979 across two families. File order kept p703. A later check of the other two found target prediction and subtitle backing. Neither asks about a reward changing with difficulty. We kept both outside the pool.

Across the seven distinct tests, the six places on each list yielded 36 different notes. We checked all 36 against each question. Four extra partial matches appear at the bottom of [the exercise ledger](choices.tsv). All unlisted combinations in that pool scored zero. No test gained a higher score.

Just outside the pool, [p690](https://dlcksghl159.github.io/realism-lab/library/?note=p690#results) came seventh for 3C. It divides steering and propulsion between two roles, so only one has to steer. The wider [follow-up](turn-plan.md) was exploratory. [n174](https://dlcksghl159.github.io/realism-lab/library/?note=n174#results) at rank 40 checks what the camera can see from different companion positions. [p974](https://dlcksghl159.github.io/realism-lab/library/?note=p974#results) at rank 59 tests a guided camera. Neither asks two roles to steer at once. The other 964 exercises did not receive a full reading against every test.

## The published advice

We used the [Xbox Accessibility Guidelines contents](https://docs.xbox.com/build/game-principles/accessibility/xbox-accessibility-guidelines) and its linked chapters, checked 30 December 2026. The index identifies version 3.2, dated 8 June 2023. We [chose up to two chapter numbers](reading-order.tsv) per task from the contents before reading them. Fourteen chapter choices gave ten different pages. We had much more space to find a test in each page than in a short exercise.

| Test | XAG | Match | What following it would check |
| --- | --- | --- | --- |
| 2H | [105](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-105-audio-accessibility) | **TCO** | Separate level controls for music and effects reject the common volume control. |
| 2U | [103](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues) | C | Icons for nonreaders address a visual route. They do not demonstrate learning a combined move. |
| 2U | [114](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-114-ui-context) | – | Clear UI labels leave the pictured lesson and execution unspecified. |
| 2V | [109](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-109-objective-clarity) | – | The detail concerns objectives, wayfinding and recall. No player identity test follows. |
| 2V | [103](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues) | – | Marking allies and enemies distinguishes sides. It can leave every member of one side looking identical. |
| 2C | [107](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-107-input) | **TCO** | An equivalent control path without dual sticks or stick plus directional pad rules out the late two-stick demand. Exact hardware fit remains open. |
| 2C | [112](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-112-ui-navigation) | T | Coverage of menus and play through several input methods leaves which stick is needed open. |
| 3H | [105](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-105-audio-accessibility) | **TCO** | The same two independent volume controls answer the repeated question. |
| 3U | [108](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-108-difficulty-options) | T | Preset descriptions give a reason to check the choice. A description of the challenge alone can omit the reward. |
| 3U | [114](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-114-ui-context) | – | General interaction expectations name neither the difficulty choice nor its consequences. |
| 3V | [101](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-101-text-display) | TO | The page names character lines, size and visibility against a background. A check of all such text would include unvoiced lines without isolating them. |
| 3V | [102](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-102-contrast) | T | Contrast applies to gameplay text. Classifying text by size for contrast does not by itself check whether the size suffices. |
| 3C | [107](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-107-input) | C | Avoiding a mandatory second stick covers the input constraint. A camera button or the lead role alone would not settle the test. |
| 3C | [117](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-117-visual-distractions-motion) | – | Opting out of automatic movement gives no evidence that both roles remain steerable on one stick. |

The index led us toward 109 for distinguishing objects. Both the [linked chapter](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-109-objective-clarity) and the [Microsoft Learn edition](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/109) focus on knowing and remembering objectives. A different use for [109](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-109-objective-clarity) emerged after scoring. Its tutorials could help a designer plan 2U. Likewise [103](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-103-additional-cues) identifies unvoiced dialogue and asks for speaker cues. Pair it with 101 for a stronger 3V audit. Neither discovery changed the chapter lists.

## What the shorter accounts kept

These are the matching sections of the same German reports, checked 30 December 2026. For 3C a reader willing to combine several sections can recover the link between the partner, camera and stick. The summaries show what survived compression. They share the original testing and editorial process.

| Summary | Match | What survives |
| --- | --- | --- |
| [2H](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-star-allies/#overview) | **TCO** | The short account explicitly separates the two kinds of sound and says independent adjustment is missing. |
| [2U](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-star-allies/#overview) | – | The explanation problem survives but the specific combination and picture lesson do not. |
| [2V](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-star-allies/#overview) | T | Per-character color points to identity. Similar actors and recovery go untested. |
| [2C](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-star-allies/#overview) | **TCO** | We take the few buttons and one stick stated as sufficient to describe the play path. A stricter reading would ask for an explicit device check. |
| [3H](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-und-das-vergessene-land/#overview) | T | Audio settings and music are mentioned. Keeping two active layers independently adjustable is unspecified. |
| [3U](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-und-das-vergessene-land/#overview) | T | The difficulty choice survives without the difference in reward or a check on advance disclosure. |
| [3V](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-und-das-vergessene-land/#overview) | C | The summary calls out the absence of voices. A general text contrast warning loses the specific dialogue surface and size test. |
| [3C](https://www.gaming-ohne-grenzen.de/spiele/uebersicht/kirby-und-das-vergessene-land/#overview) | C | The control summary retains one stick. The camera and secondary role appear under different headings. |

To inspect one judgment from the repository root, run `python -B -S studies/player-questions/check.py --question 3C`. Replace `3C` with any row key. It prints the original English exercises, matching word stems, search scores, credited letters and our reasons. For [p964][p964], the best steering result by words alone, the two roles belong to the sticks.

The [checker](check.py) rebuilds the rankings two ways and regenerates the tables from our saved judgments. It checks the text of the plans, the recorded sample and the notebook fields we searched. It cannot establish when the records were written or independently evaluate our readings of live web pages. The judgments make no claim about current game versions or how often players face these barriers.

[Return to the two couriers](README.md)

[p328]: https://dlcksghl159.github.io/realism-lab/library/?note=p328#results
[p362]: https://dlcksghl159.github.io/realism-lab/library/?note=p362#results
[p375]: https://dlcksghl159.github.io/realism-lab/library/?note=p375#results
[p463]: https://dlcksghl159.github.io/realism-lab/library/?note=p463#results
[p466]: https://dlcksghl159.github.io/realism-lab/library/?note=p466#results
[p472]: https://dlcksghl159.github.io/realism-lab/library/?note=p472#results
[p503]: https://dlcksghl159.github.io/realism-lab/library/?note=p503#results
[p590]: https://dlcksghl159.github.io/realism-lab/library/?note=p590#results
[p630]: https://dlcksghl159.github.io/realism-lab/library/?note=p630#results
[p631]: https://dlcksghl159.github.io/realism-lab/library/?note=p631#results
[p680]: https://dlcksghl159.github.io/realism-lab/library/?note=p680#results
[p688]: https://dlcksghl159.github.io/realism-lab/library/?note=p688#results
[p703]: https://dlcksghl159.github.io/realism-lab/library/?note=p703#results
[p708]: https://dlcksghl159.github.io/realism-lab/library/?note=p708#results
[p716]: https://dlcksghl159.github.io/realism-lab/library/?note=p716#results
[p762]: https://dlcksghl159.github.io/realism-lab/library/?note=p762#results
[p763]: https://dlcksghl159.github.io/realism-lab/library/?note=p763#results
[p767]: https://dlcksghl159.github.io/realism-lab/library/?note=p767#results
[p789]: https://dlcksghl159.github.io/realism-lab/library/?note=p789#results
[p837]: https://dlcksghl159.github.io/realism-lab/library/?note=p837#results
[p874]: https://dlcksghl159.github.io/realism-lab/library/?note=p874#results
[p922]: https://dlcksghl159.github.io/realism-lab/library/?note=p922#results
[p937]: https://dlcksghl159.github.io/realism-lab/library/?note=p937#results
[p944]: https://dlcksghl159.github.io/realism-lab/library/?note=p944#results
[p945]: https://dlcksghl159.github.io/realism-lab/library/?note=p945#results
[p952]: https://dlcksghl159.github.io/realism-lab/library/?note=p952#results
[p958]: https://dlcksghl159.github.io/realism-lab/library/?note=p958#results
[p960]: https://dlcksghl159.github.io/realism-lab/library/?note=p960#results
[p964]: https://dlcksghl159.github.io/realism-lab/library/?note=p964#results
[p965]: https://dlcksghl159.github.io/realism-lab/library/?note=p965#results
[p976]: https://dlcksghl159.github.io/realism-lab/library/?note=p976#results
[p978]: https://dlcksghl159.github.io/realism-lab/library/?note=p978#results
[p980]: https://dlcksghl159.github.io/realism-lab/library/?note=p980#results
[p986]: https://dlcksghl159.github.io/realism-lab/library/?note=p986#results
[p994]: https://dlcksghl159.github.io/realism-lab/library/?note=p994#results
[p999]: https://dlcksghl159.github.io/realism-lab/library/?note=p999#results
