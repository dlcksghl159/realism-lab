# Would a translated word change our next experiment?

An artist has time to read four notes before testing the game camera. Adding Japanese **カメラ** to English **camera** changed the reading list in **24.37%** of possible orders. It replaced one chosen family of tests with another in **1.66%**.

Our most useful lead came from looking at one disagreement. A [Simplified Chinese title](https://dlcksghl159.github.io/realism-lab/library/zh-Hans.html?note=p429#results) said which object was closest *to the camera*. The [English title](https://dlcksghl159.github.io/realism-lab/library/?note=p429#results) left that implicit. Following the difference led to a [cabinet where saving more intersections improves overall accuracy and lets more clicks through a locked panel](cabinet.md).

![One possible reading order. Adding a Japanese match for a twig test moves a glossy surface check out of the first four. The decision changes from material to detail.](readings.svg)

The diagram is a constructed example. A [tree exercise](https://dlcksghl159.github.io/realism-lab/library/ja.html?note=p552#results) says to pan. Japanese names the camera. The new match joins a test of hand visibility and displaces a check on specular filtering. The [frozen view](https://dlcksghl159.github.io/realism-lab/library/?note=p934#results) uses a slot in both readings. Its variable is text fill.

[Study design](design.md) · [Audit the calls](audit.md) · [Count paired orders](paired.md) · [Try the cabinet](cabinet.md) · [Replay](#replay)

## The same 500 tests in nine editions

The [citation comparison](../discovery/) changed how we sampled papers. The [heading map](../horizon/) changed which sources and words we considered. Here we kept the underlying proposals fixed.

We used 500 of the lab’s 1,000 notes to develop the screen. For the other 500, we read each English exercise without its title, coded the action and froze the [judgments](judgments.tsv) before scoring the searches. **72 qualified**, 36 were borderline and 392 were outside the rule. We counted projection, camera control, material response, visible detail and cost separately. No clear cost-only test qualified. One reviewer also helped write both Chinese editions. The translations are dependent descriptions, with no independent native-speaker review.

We searched titles and exercises for [literal terms](queries.tsv), merging matches by ID. We gave each reading order equal weight. In the first four matches, advance the family with the most qualifying notes if it has at least two and wins outright. Otherwise defer. This policy is ours. The [library search](../../docs/library/edition.js) has its own ranking, aliases and fallback fields.

| Search | Eligible / matched IDs | Mean families in four reads | Defer | Lead among decisions |
| --- | ---: | ---: | ---: | --- |
| English camera | 31 / 43 | 2.20 | 47.07% | Detail |
| Add Japanese カメラ | 34 / 46 | 2.25 | 45.58% | Detail |
| Add English view | 45 / 81 | 1.78 | 63.26% | Material |

**The main language comparison kept the same lead.** The English expansion found more eligible tests but spent more reading slots on other things. Taking borderline judgments as eligible changes its lead back to detail. Deferral was the most likely single outcome in all three primary rows.

## Did the same reader change course?

After seeing those totals we asked a narrower question. Keep every ID in the same place and let the additional word admit new matches. We counted [all possible shared orders](paired.md) exactly. Each row below starts from English camera. The three decision columns are disjoint, each measured over all orders.

| Add one term | Reading list changes | Defer to decision | Decision to defer | Switch family |
| --- | ---: | ---: | ---: | ---: |
| Japanese カメラ | 24.37% | 5.22% | 3.72% | 1.66% |
| English view | 92.58% | 10.71% | 26.90% | 5.13% |
| Simplified Chinese 镜头 | 60.98% | 10.10% | 11.64% | 3.62% |

The same exercise can enter a reading list because a translator named an implied tool, chose a different noun or used a word with another meaning. A useful second search at our desk is to **inspect the new IDs separately**. Ask whether one supplies a different intervention. Also keep a sample neither search found. All eighteen main terms together still missed [a comparison of zooming versus walking toward a tree](https://dlcksghl159.github.io/realism-lab/library/?note=q295#results).

The percentages describe this hypothetical reading rule on one camera brief. To learn what game developers actually type, collect independent descriptions of a task before showing the source wording. [UQV100](https://www.microsoft.com/en-us/research/publication/uqv100-a-test-collection-with-query-variability-2/) gathered query variants from people given a search problem. [TyDi QA](https://aclanthology.org/2020.tacl-1.30/) collected questions directly in each language. Those are two ways a follow-up could separate editorial wording from a reader’s own vocabulary.

## Replay

From the repository root, use Python 3.10 or newer. Both commands are read-only and offline. The second also prints the comparisons.

```sh
python -S studies/parallax-search/check.py
python -S studies/parallax-search/check.py --report
```

[Exact draws](draws.tsv) · [Per-ID matches](matches.tsv) · [Order changes](changes.tsv) · [Full paired probabilities](paired.tsv) · [Cabinet results](cabinet.tsv) · [All studies](../)
