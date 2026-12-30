# Find a test from a symptom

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

The [reader](../../skills/realism-lab/scripts/start.mjs) uses the same local files as the skill. It reads 90 prompts, 61 guide summaries, 1,000 exercises and [33 additional tests](../../skills/realism-lab/references/starts/en.tsv) in each of nine editions. The new tests include a moving stair crossing, two players swapping pads, the width of a painted cell and a delayed tap. Some were written in direct response to the development set.

We added words a creator might use, a long-standing [approach to vocabulary mismatch](https://zhang.ist.psu.edu/teaching/504/readings/Furnas.pdf). We also limited it. An English *stick* can mean a branch and a *controller* can mean software. We no longer use either bare term to translate a Korean device name.

The [ranking code](../../skills/realism-lab/scripts/find.mjs) uses the following rules.

- Normalize width and case and fold accents on Latin letters. Keep kana voicing. Use adjacent pairs for runs of Han and kana. Match Korean roots and leading syllables with a small set of ending rules. [Lucene’s bigram filter](https://lucene.apache.org/core/9_1_0/analysis/common/org/apache/lucene/analysis/cjk/CJKBigramFilter.html) and [Nori's compound options](https://www.elastic.co/docs/reference/elasticsearch/plugins/analysis-nori-tokenizer) illustrate different choices. This lightweight implementation has no morphological dictionary.
- Give a title more weight than the instruction. Use English technical terms alongside local words. Discount aliases and loose prefixes. Count only the strongest match for each distinct query part. Give a rarer term more weight using [inverse document frequency](https://nlp.stanford.edu/IR-book/html/htmledition/inverse-document-frequency-1.html). Reward coverage and give one bonus for an intact adjacent pair. Break ties by catalog order. These weights are editorial.
- Read at most 400 UTF-16 code units and 64 tokens per request. Hangul, kana and Han without kana select Korean, Japanese and Simplified Chinese respectively. The last case is ambiguous. Set `--edition` explicitly for Traditional Chinese, kanji-only Japanese or Latin-script editions other than English.

## How much confidence to place in a result

The [first plan](plan.md) and [judging rules](judging.md) separate development queries from new requests. In the [development runs](practice/runs.tsv), a new test took the first spot in 11 of 12 short searches. All nine editions found all 33 new titles at rank one when given the title itself. Neither result answers how often an unfamiliar request leads to a useful test.

Run these checks from the repository root. The [items](practice/items.tsv) show the actual instructions. No network calls are needed.

```sh
node tests/find-test.mjs
python -B -S studies/first-route/pool.py --practice
```

A future reader can compare editions, try an unrecognized phrase and report the smallest change that turns an off-topic suggestion into a useful check. Keep the missing decision with the example. A gap in phrasing and a gap in knowledge call for different work.
