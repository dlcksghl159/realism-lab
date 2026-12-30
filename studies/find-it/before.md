# The comparison before opening the cases

All three [collectors](collection.md) returned counts of six sourced and six invented requests. We have yet to open their files or see any examples. They worked while the new reader was under construction. The plan and collector messages were written locally before dispatch and [published](https://github.com/dlcksghl159/realism-lab/tree/abf39808dc4a096d88210d751c66de232b83c02b/studies/find-it) before the implementer saw any requests. The writing editions and topics for the invented half were known from the start.

The reader now presents the 33 exercises and the other 62 checks together. It can find titles and phrases while leaving ambiguous results in their original order. An optional ordering also scores matches on individual terms. Here are the exact methods we will test. Each result consists of the title and the text in the editor. Do not count a diagram, link or chapter name as part of the answer.

| Label | List | Order |
| --- | --- | --- |
| before | [The earlier 62 checks](https://github.com/dlcksghl159/realism-lab/tree/fbc1a4b8f38d1f9d2d0aeca7fb33ec77ceba99fa/web/guide) | All terms as substrings, list order |
| plus | Those 62 and the 33 exercises | Same filter and order, exercises at the end |
| ranked | Updated 95 | **Candidate.** Titles and continuous phrases first, then a score for matching the individual terms |
| stable | Updated 95 | As above, preserving list order among ambiguous matches |
| wide | Earlier optional command line index with 1,185 texts | Its own weights |
| old-prompts | Earlier Prompts tab | Original substring filter |
| prompts | Updated Prompts tab | Stable order |

Use **ranked against before** for the [decision](plan.md#decision). We are shipping the conservative **stable** order first. The numbered and translated texts, [filter](../../skills/realism-lab/scripts/reader.mjs), [comparisons](lists.mjs) and [record of the preceding version](baseline.json) are fixed. The new filter retains Latin accent folding, preserves kana voicing, recognizes Korean initial consonants and requires a Korean search to start at a word boundary. This last restriction can lose genuine compounds. The additional cases supplied to a reader by other methods receive the same review as the candidates.

The mechanical check uses the text of each item as input. We found three pairs of identical titles across collections, one each in English, Brazilian Portuguese and German. Each described an unfinished scene. We clarified the general title to distinguish following an action from testing the cue that follows it. The 1,665 distinct titles **within their respective languages and lists** now open their intended checks or prompts first in both HTML copies and the matching command line mode. The browser test includes 27 development phrases from the existing texts. This says nothing about the usefulness of a match for a newcomer.

For an offline source check use `node studies/find-it/freeze.mjs`. Digests cover the plan, the question instructions, both search implementations and the materials needed to recreate the two lists. The [browser comparison](../../tests/guide-search.mjs) runs against an installed file and the site. It also checks a linked control using a full turn of 360 example directions.

The [earlier 18-question study](../first-route/) used 61 guides. We restored the original inputs for that analysis with [the first archive](../first-route/baseline.json). Adding the play-log guide later changed the third position for D09's long form in the development set. No original score or review was changed.
