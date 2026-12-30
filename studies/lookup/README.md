# What would you type if you didn’t know the name?

A flashlight turns off. A streak hangs in the fog. Try describing that in the [Korean notebook](https://dlcksghl159.github.io/realism-lab/library/ko.html?q=%EC%86%90%EC%A0%84%EB%93%B1%EC%9D%84%20%EA%BA%BC%EB%8F%84%20%EC%95%88%EA%B0%9C%EC%97%90%20%EB%B9%9B%EC%A4%84%EA%B8%B0%EA%B0%80%20%EB%82%A8%EC%95%84%EC%9A%94). The exact list is empty. Choose the partial list. The first exercise asks you to repeat the sweep without the flashlight contributing to the fog. [Read that note in English](https://dlcksghl159.github.io/realism-lab/library/?note=q291#results).

Now try [a sliding foot](https://dlcksghl159.github.io/realism-lab/library/ko.html?q=%EB%B0%9C%EC%9D%B4%20%EB%B0%80%EB%A0%A4%EC%9A%94&partial=1). The first note is about waves. The foot exercise comes third.

## One decision at a time

We wanted a developer with four slots to find a preselected, relevant exercise. A different exercise can be just as useful. We only measured the position of that particular ID. These are our own questions, with no query logs or user study.

| Panel | Search | Target in first four | First |
| --- | --- | ---: | ---: |
| 10 terms × 8 reading editions | [Old installed script](installed.tsv) | 3/80 | 2 |
| Same terms | [Old browser](web.tsv) | 39/80 | 20 |
| Same terms | Glossary matches promoted | 64/80 | 16 |
| Same terms | Translated hits first, then glossary | **70/80** | 27 |
| [New wording](other-words.tsv), same goals | Old browser or either glossary order | 10/80 | 10 |
| Same new wording | Open the extra list on every empty result | **35/80** | 21 |
| [Another author](queries.tsv), new goals | Full matches | 0/24 | 0 |
| Same new goals | Open the extra list on every empty result | **8/24** | 6 |

[Plan](plan.md) · [Terms](needs.tsv) · [Order comparison](orders.tsv) · [First decision](decision.md) · [Changed wording](reserve.tsv)

The technical terms cover jitter, roughness, captions, contrast, stick dead zone, camera shake, sliding feet, hitstop, color vision and waves. The author knew the targets while writing the [glossary](../../skills/realism-lab/references/phrases.tsv). It has 39 entries and no exercise IDs. Appending matches preserved all 39 top-four finds on this panel. Ten of the 80 targets still needed more than four slots.

We next used the 80 paraphrases to compare [six forms of partial search](follow.md). Each method saw the same 64 empty searches. [Rarity weighting](choice.md) recovered 25 targets, just one more than removing common fragments. It also offered a list for **29 of 32 unrelated requests**. Treat the overlap as a way to inspect a clue. The old zero stays visible until someone asks for the list.

[All six methods](fragments.tsv) · [Unrelated questions](unrelated.tsv) · [Second decision](choice.md) · [Korean results](korean.tsv)

A separate AI agent selected twelve different exercises from English instructions and IDs alone. It knew the goals when it wrote the Korean. We opened the file after choosing the score. Three of twelve symptoms and five of twelve technical phrases found their target. Both wordings missed the intended note on lip movement, water loss and carrying a held key into dialogue. These paired queries are correlated. The files and choices were recorded together. They are a replayable development trail, without independent registration or native-speaker review.

## Try the result

From the installed skill directory, these commands work offline.

```sh
python scripts/notes.py --edition ko "카메라 떨림"
python scripts/notes.py --edition ko --lang en "자막"
python scripts/notes.py --partial "손전등을 꺼도 안개에 빛줄기가 남아요"
python scripts/notes.py --edition fr q291 --json
```

Reading language selects the title and exercise. Source language filters the original work. The partial list preserves filters, uses at most four items and labels shared fragments. The browser remembers the search language when you change the reading language. The CLI guesses from script, with explicit selection for ambiguous cases. The two use different Unicode libraries. Our [replay](check.py) checks the recorded examples, without promising identical token boundaries on every string. See the [reading guide](../../skills/realism-lab/references/playtest.md#find-a-relevant-test).

If the target still fails, remove the suspected cause from the query. Try the object alone, then the action alone. Inspect a plausible miss and one independent source before recording a gap in our coverage. For example, searching `fog` reveals possible tests even without knowing the term *volumetric*.

## Reproduce from the repository root

```sh
python -B -S -X utf8 studies/lookup/check.py
python -B -S -X utf8 -m unittest discover -s tests -p test_notebook.py
npm run check:lookup
```

The first command checks the locked files and installed rankings against browser tables. The second opens the packaged skill in isolation. The last checks both orders and all partial scores against a separate implementation, then verifies navigation by all 8,000 translated titles. The [browser checks](../../tests/lookup.mjs) exercise the keyboard, source filters, text overflow and history in all nine editions. See [setup](../../web/library/README.md). The baseline [script](https://github.com/dlcksghl159/realism-lab/blob/e736497ea3680890d6eab1e479086644d4cdef15/skills/realism-lab/scripts/notes.py) and [browser](https://github.com/dlcksghl159/realism-lab/blob/e736497ea3680890d6eab1e479086644d4cdef15/docs/library/edition.js) remain available.
