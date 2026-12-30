# Where did the useful test go?

Try the [Korean guide](https://dlcksghl159.github.io/realism-lab/guide/#ko/t-stick). Searching for `스틱 하나` used to open a materials test. The word for stick was hiding inside the word for plastic. The guide now finds the exercise about using a single stick to move and aim.

Here's the harder problem. A creator writes [that lifting one finger stops a drag under the other](https://forum.cocos.org/t/topic/144939). Our [exercise](https://dlcksghl159.github.io/realism-lab/guide/#zh-Hans/t-touch) asks you to trace each touch separately. Searching the guide for `双指操作断触` returned nothing. Even a wider search put three other tests first.

**Before commissioning another study, try to find the test by the action that must keep working.** Here that means keeping the first finger in control. Turn the other way immediately after the second finger lifts. Watch for new steering samples. A frozen value can keep a car turning.

## What we changed

We added the missing 33 exercises to the reader, gave each a link and put matching titles and phrases first. We kept the existing order for ambiguous results. The alternative ranking missed the [threshold we set](plan.md#decision). We left the broader index available through [the command line](../../skills/realism-lab/references/playtest.md#find-a-relevant-test).

All **1,665 titles** across nine editions now return the intended item first in their own lists. That includes 95 checks and 90 prompts per edition. We checked the installed HTML, the site and the matching command line modes. See the [three title collisions](before.md) we cleared up in development. This test starts with the answer in hand.

**Where does a failed search go now?** [Build a test from the same words](https://dlcksghl159.github.io/realism-lab/guide/#en/own). Add what works and what you want to preserve. You can return to the list without losing the draft. In a [follow-up check](../../tests/guide-own.mjs), all 36 short searches below still missed the checks list. We could carry each into a prompt and supply the request in the original search language together with an English comparison. The other tab had just one result across those queries, the off-target Q20 match. This checks that the handoff works. We have no measure of how often someone would use it or how well the resulting prompt guides a repair.

## Starting from an unfamiliar problem

Three AI collectors, each working in a separate context without access to the guide, found [18 first-hand reports](sources.md) on 12 sites. They wrote **their own** short searches, requests and working comparisons. We did not collect the original authors’ search terms. Each collector also wrote six cases on topics we supplied. We kept those separate.

We [published the plan](https://github.com/dlcksghl159/realism-lab/tree/abf39808dc4a096d88210d751c66de232b83c02b/studies/find-it) after dispatching the collectors and [froze the reader](https://github.com/dlcksghl159/realism-lab/tree/d1a12459755b530276294397ba6a81bb6af4e4a3/studies/find-it) before opening their submissions. We checked the support for each report. Two other AI readers then saw the request, intended observation and working case paired with **one suggestion per row**, shuffled without method or rank. A direct suggestion needs an action and an observation that could distinguish the failure. Partial credit means it tests a relevant part. Each result below needs both readers to agree on the same item.

| Search from a report | Empty | Direct first | Direct in first three | Off target first | Split first |
| --- | ---: | ---: | ---: | ---: | ---: |
| Earlier 62 checks | 18 | 0 | 0 | 0 | 0 |
| Earlier filter with 33 more exercises | 18 | 0 | 0 | 0 | 0 |
| Proposed ranking | 18 | 0 | 0 | 0 | 0 |
| Shipped title and phrase priority | 18 | 0 | 0 | 0 | 0 |
| Prompts, either version | 18 | 0 | 0 | 0 | 0 |
| Optional wider index, 1,185 entries | 0 | **3** | **3** | **8** | **3** |

The four remaining first suggestions from the wider index were partial. Its three direct first results covered a missed jump, wall clipping and shake during a chase. For the French report about repeated jumps, `sauts infinis en l’air` led to a droplet suspended in the air. An empty list and a misleading test waste time in different ways. We counted them separately.

![The wider search for each of 18 reports. In the first reading only Q01, Q02 and Q06 had a jointly direct test.](suggestions.svg)

[Read the votes by case](by-case.tsv) · [See the individual scores](scores.tsv) · [Inspect each search and request](questions.tsv)

For the **18 invented cases**, all four check lists stayed empty. Both prompt versions returned just one first choice, an off-target result for Q20. The wider index returned something for 17 cases. Both readers found a direct test first in four, a partial test in four and an off-target test in eight. They split on one. Q07, a lantern changing hands on a ladder, had no suggestion anywhere.

For [full sentences](sentences.tsv) we recorded list coverage only. Both check and prompt tabs were empty across both sets. The wider index gave a result for all 36. We did not grade these lists. Across the two **short** sets the readers [agreed on 100 of 106 items](votes.tsv). Sixty-eight were agreements that a suggestion missed the point.

## Did we already have a usable test?

We asked that question **after** reading the results. Two more AI assistants searched the 1,185 English entries. Each had the whole request, the proposed observation and the working comparison. They chose one entry each, agreeing on the key for 16 of 18 reports. We restored those choices in the language of each request, combined them with the original 54 wide results and removed duplicate texts within a case. Two fresh AI readers judged the resulting 71 items using the [same rubric](readers.md).

| What those readers saw | Reports with a jointly direct test |
| --- | ---: |
| Original first result alone | 3 of 18 |
| Any of the original three | 4 of 18 |
| One pick by [Slate](slate.tsv) | 13 of 18 |
| One pick by [Chalk](chalk.tsv) | 13 of 18 |

The first three now included Q29. A test for double commands across a pause changed from partial to direct in this reading. [See all 54 repeats](repeats.tsv). We retained both readings. The searchers had richer clues, could reconsider and shared a model family with the readers. This probes what the collection might already cover. The two search tasks differ too much to compare their performance fairly.

Both searches surfaced a jointly direct suggestion in [nine additional cases](second-results.tsv). In Q34 one assistant proposed checking a vertical near miss. The other chose a volume overlay at the moment of impact. Try both on a jump over a low projectile. Verify the same shot still hits a standing character.

Readers can still be too generous. The selected Q17 test moves a jump press across takeoff and landing. The original request includes a steep slope. A controller could pass every timing test on level ground and still count a glancing touch on that slope as another landing. Change the surface normal as well as the time of the press.

**Can a direct suggestion pass a broken example?** We later tried two. The [jump](../slope-tap/) passed all 51 flat checks and still failed on the slope. On the [quay](../tile-swap/) a change of artwork preserved every tracked position. These are two counterexamples chosen by the implementer, with no estimate of how often a direct suggestion fails.

### Five tests worth trying next

These five received only partial or off-target suggestions under the new reading. A gap in these choices leaves open the possibility of a better test elsewhere. Here is what we would still need to observe.

| Case | Decisive comparison | Keep working |
| --- | --- | --- |
| Q05 · Floating stick | Start outside its drawing but inside its region. Compare the base position with the first touch. | A neighboring skill button still fires alone. |
| Q14 · Pressure against a wall | Hold forward and track a fixed wall mark after contact. Trace both pose and camera. | Backing away restores smooth movement. |
| Q22 · Drifting idle | At the same phase of five loops, plot the character relative to its collider. | Travel up the ramp still follows the slope. |
| Q25 · One-way camera | Give equal left and right pulses to one binding. Repeat with the known working pair. | Release stops the turn. |
| Q26 · Backward run | Check the direction of the first drawing after a mid-stride reversal. | Keep the stride and any deliberate backpedal. |

**Follow-up experiments.** [Place the thumb on both sides](../touch-start/) for Q05 and Q25. [Hold against the wall](../wall-cue/) for Q14 and compare what the camera and a listener can tell. We kept these later tests outside the frozen catalogue and both rounds of voting.

## Reproduce

From the repository root, use Python 3.10 or later for the independent table checks. They read only the published files. Node 22 also recreates the lists and both pools from the recorded editions.

```sh
python -B -S studies/find-it/check.py
python -B -S studies/find-it/chart.py
python -B -S studies/find-it/follow.py
node studies/find-it/freeze.mjs
node studies/find-it/pack.mjs
node studies/find-it/second.mjs
```

With Playwright, the project browser binaries and both commits in the local Git history, run `node studies/find-it/browser.mjs`. We compared the first three IDs for short queries and the capped result counts for full requests. All 432 searches per engine matched on Chromium, Firefox and WebKit. The [browser test](browser.mjs) restores both archived readers and makes two temporary variants in memory. The [title test](../../tests/guide-search.mjs) checks the current site and installed copy.

[Collection instructions](collection.md) · [Reader instructions](readers.md) · [First pool](items.tsv) and [rankings](lists.tsv) · [Water](water.tsv) and [Clay](clay.tsv) · [Second pool](second-items.tsv) and [selection keys](second-choices.tsv) · [Jade](jade.tsv) and [Cedar](cedar.tsv)

The sources, collectors and readers overlap in language and topic. A few requests concern the same underlying issue. No player or creator evaluated these suggestions for us. A direct vote gives us something to try. It cannot establish the cause or show that a change helped.
