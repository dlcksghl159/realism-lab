# Can you find a test from a symptom?

The first suggestion for a search about distinguishing ripe fruit was **color bleeding between sprites**. Third came an exercise about changing a reticle's shape and checking recognition in grayscale. The third one offers a useful test for the fruit.

**Keep the new search optional.** Two AI readers agreed that 4 of 18 searches reached a usable exercise in the first three. They also agreed that the first result went off target 13 times. The stricter searches returned nothing on the same input. None makes a reliable first step for this set.

## Eighteen new cases

A separate collector drew on [eighteen firsthand reports across nine writing editions](collection.md). Here are three ways to read the [short phrases](questions.tsv), with a fourth run to test the extra content. We passed the entire pair of phrases each time, including the slash. Each method got three places.

| Search | Empty | Direct first | Direct in three | Off target first |
| --- | ---: | ---: | ---: | ---: |
| Notes | 18 | 0 | 0 | 0 |
| Prompts | 18 | 0 | 0 | 0 |
| New search | 1 | 1 | 4 | 13 |
| Same ranking without the 33 new tests | 1 | 1 | 3 | 12 |

Direct means the action and observation would help a creator decide what to do. A useful diagnosis may still need adapting. Each count requires agreement. Direct in three can overlap with off target first. See [the five disagreements](reading.md) and [all scores](scores.tsv), including each reader alone.

We met two of the three conditions we set [in advance](plan.md). Four gains cleared the goal of three. No losses were possible because both original searches stayed silent. Their zero misleading first results also set a limit of zero. The candidate missed that condition by thirteen. Even removing the slash with [a later check](slash.py) left all 72 lists unchanged.

### What changed when the words changed?

- **One phrase at a time.** On the first phrase, notes answered four and prompts three. On the second, notes answered three and prompts two. Notes found a direct test for F01 on the first phrase. Prompts found one for F13 on the second. The new search reached one direct test with first phrases and three with second phrases. Each try has its own budget.
- **The full request.** The new method reached three cases, F08, F09 and F13. The Portuguese mobile question moved from reflection resolution to the control's visible and active areas. The English fruit and key-binding cases lost their useful results.
- **Partial notes.** With the original short terms and the optional partial search, the first suggestion was off target 15 times. Only F02 had a direct test in three by both readings.
- **Without new tests.** F08 lost its Spanish exercise measuring a boot against the platform. Its first result improved from off target to partial in the same run. Removing rows also changes the word weights.

## Which work should come next?

A separate [inventory](inventory.tsv) followed the request across English guides, examples and code. That reader could recover a first test in 12 cases. This longer, directed reading has a different budget and a single judgment per case.

| What the two reviews suggest | Cases | Next decision |
| --- | --- | --- |
| Useful exercise found in both | F01, F02, F08, F13 | Try it in the new scene. A reticle exercise may still fail on a berry. |
| A test found with more reading | F04, F06, F09, F11, F15, F16, F17, F18 | Show the existing action and observation in the creator's terms. Try a case that might defeat it. |
| Pieces of an answer | F03, F05, F07, F10, F12, F14 | Write down the missing experiment. Check the second behavior a shortcut could break. |

The [matrix](matrix.tsv) preserves all 306 result lists. For every case we kept two query lengths, two single phrases, four methods and one extra partial search. That produced 476 returned cards including repeats and [195 distinct case and card pairs](deck.tsv). Pooling limits what we can see. These counts do not measure all the material in the skill, the quality of agent answers, demand in any language or the experience of real users.

### Follow one answer

Read F08 in [the questions](questions.tsv) and [the criteria](rubric.tsv). In [the matrix](matrix.tsv), find `terms / candidate / F08`. R039 is second. Compare [Orange](orange.tsv) and [Spruce](spruce.tsv) on that masked ID. The [original runs](runs.tsv) link back to [their titles and tests](items.tsv). [Other queries](extra.tsv) share the same [judging rules](judging.md). The [additional conditions](phrases.md) followed discovery of the two phrases.

Run `python -B -S studies/first-route/check.py` to recompute the counts with Python 3.10 or later. `results.py` prints the table. With Node 22 available, `python -B -S studies/first-route/supplement.py` reruns the retrieval and `python -B -S studies/first-route/slash.py` checks the delimiter. For historical reproduction use [the frozen search files](https://github.com/dlcksghl159/realism-lab/tree/0306c39bf116f034b830458e8cd3d6217ce814c9/skills/realism-lab) alongside this study. All checks run offline. Keep this sample for regression checks. Use fresh requests to judge the next change.

## Try the optional search

A Korean search for `스틱 하나` once suggested a material test. The letters for “stick” also appear inside the Korean word for plastic. Switching to English aliases found an exercise about collecting twigs. [The development cases](../doors/) helped expose both mistakes.

Try a short request in the installed skill directory. These commands work offline with Node 22.

```sh
node scripts/start.mjs "스틱 하나"
node scripts/start.mjs --edition ja "写真 採点"
node scripts/start.mjs --edition es "cámara túnel"
node scripts/start.mjs --json "one switch"
```

Check the action against the problem. The tool searches wording. It can match a different object, miss a negation or suggest a perfectly good test for another game. The [note search](../../skills/realism-lab/scripts/notes.py) still supports source language, topic, author, note ID and strict filters.

## What changed

At the [original freeze](https://github.com/dlcksghl159/realism-lab/tree/0306c39bf116f034b830458e8cd3d6217ce814c9) the reader used 90 prompts, 61 guide summaries, 1,000 exercises and [33 additional tests](../../skills/realism-lab/references/starts/en.tsv) in each of nine editions. The new tests include a moving stair crossing, two players swapping pads, the width of a painted cell and a delayed tap. Some were written in direct response to the development set.

We added words a creator might use, a long-standing [approach to vocabulary mismatch](https://zhang.ist.psu.edu/teaching/504/readings/Furnas.pdf). We also limited it. An English *stick* can mean a branch and a *controller* can mean software. We no longer use either bare term to translate a Korean device name.

The [ranking code](../../skills/realism-lab/scripts/find.mjs) uses the following rules.

- Normalize width and case and fold accents on Latin letters. Keep kana voicing. Use adjacent pairs for runs of Han and kana. Match Korean roots and leading syllables with a small set of ending rules. [Lucene’s bigram filter](https://lucene.apache.org/core/9_1_0/analysis/common/org/apache/lucene/analysis/cjk/CJKBigramFilter.html) and [Nori's compound options](https://www.elastic.co/docs/reference/elasticsearch/plugins/analysis-nori-tokenizer) illustrate different choices. This lightweight implementation has no morphological dictionary.
- Give a title more weight than the instruction. Use English technical terms alongside local words. Discount aliases and loose prefixes. Count only the strongest match for each distinct query part. Give a rarer term more weight using [inverse document frequency](https://nlp.stanford.edu/IR-book/html/htmledition/inverse-document-frequency-1.html). Reward coverage and give one bonus for an intact adjacent pair. Break ties by catalog order. These weights are editorial.
- Read at most 400 UTF-16 code units and 64 tokens per request. Hangul, kana and Han without kana select Korean, Japanese and Simplified Chinese respectively. The last case is ambiguous. Set `--edition` explicitly for Traditional Chinese, kanji-only Japanese or Latin-script editions other than English.

## How much confidence to place in a result

The [first plan](plan.md) and [judging rules](judging.md) separate development queries from new requests. In the [development runs](practice/runs.tsv), a new test took the first spot in 11 of 12 short searches. All nine editions found all 33 new titles at rank one when given the title itself. Neither result answers how often an unfamiliar request leads to a useful test.

The [historical reader](snapshot.mjs) restores the [changed fields](baseline.json) and checks the original guide and all search records against their fingerprints. The current skill has since added a guide on play logs. When we reran the same 24 development searches, only D09's full sentence changed. The third result went from the pixel guide to p642. The original comparison tables remain unchanged.

Run these checks from the repository root. The [items](practice/items.tsv) show the actual instructions. No network calls are needed.

```sh
node tests/find-test.mjs
python -B -S studies/first-route/pool.py --practice
```

A future reader can compare editions, try an unrecognized phrase and report the smallest change that turns an off-topic suggestion into a useful check. Keep the missing decision with the example. A gap in phrasing and a gap in knowledge call for different work.
