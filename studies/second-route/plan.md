# A second way in · fixed before reading the cases

The [first trial](../first-route/) found an exercise for four of eighteen new symptoms in the first three suggestions. A reader with access to the full guides found useful material for eight more. We since added content for problems discovered in that trial. Repeating those prompts would reward memory. Keep that test frozen.

## Decision

When the first search does little for a creator, should an assistant default to looking up **short passages of the full skill**? Does restating the operation help? A useful passage should tell the agent what to do on the player's behalf and what to watch for. Topic similarity is insufficient.

Use the 61 English guides and the installed catalog from [revision 7beff94](https://github.com/dlcksghl159/realism-lab/tree/7beff9443c599721610c9f70801f238d87aa8aa6/skills/realism-lab). Do not edit the baseline. We have seen earlier tasks, written some of the material and know which areas are covered. Development checks use freely invented prompts. Keep the full guide candidate separate until evaluated.

A colleague working as an AI collector was asked to build **27 new requests**, three per reading edition, based on public firsthand accounts. The collector has previously contributed to this project. We asked them to stay out of the guides and ranking code during collection and to keep their selected tasks from the editor. They know the broad scope. Their requests are original local-language paraphrases for a study. Preserve the account, the interpretation and the proposed test separately. Flag overlap with older topics after scoring. Keep difficult, out-of-scope and weakly supported questions visible. We plan no exclusions.

## Five lists per request

Use the original local sentence in A. Give a new assistant only the request IDs, editions and local sentences. No access to sources, solutions, reference answers, guides or ranking code. Ask for a literal English translation, then a short, separate English list of search terms for the action and observed failure. Preserve English originals for the translation column. The second formulation may add likely technical vocabulary but must not assert a cause or omit an important constraint. Freeze both together. Another assistant, also without the goals, can read the passages directly for E.

| Route | Input | Search space |
| --- | --- | --- |
| A | Original sentence and explicit edition | Installed `start.mjs` |
| B | Literal English and English edition | Same catalog |
| C | Literal English | English passages |
| D | Literal English plus the separate terms | Same passages |
| E | Original and literal English | AI reader with the same passage inventory, titles, and permission to inspect it directly |

Each list returns at most three items. For E, ask for up to three passage IDs in order. No original answers or invented test steps may enter the pool. E is a reference for what one agent browsing that frozen inventory actually manages. We will report missing items explicitly even if it finds none.

- A and B separate a change of language from a change of source material. Show both in English for judgment using the stable catalog key. Preserve the actual retrieved edition separately. Disclose any keys that fail to map. Check translation drift before reading success into the scores.
- B and C change both corpus and ranking. They **cannot** attribute a difference to a tokenizer, the full text alone or a translation advantage.
- C and D change query terms only. E can consider the whole problem. Report selections that only E finds and passages that only a mechanical route returns.
- Use short, bounded passages with a title or section name. Keep text in reading order. Link stripping, chunking, weights, ties, length caps and normalization will be fixed with the implementation and the saved corpus **before anyone searching for candidates opens the requests**. The collector necessarily sees their own inputs.
- Save source IDs, counts, rankings and display lengths. Give A–D the original whole sentence without breaking it into extra queries. Record results even if all choices are wrong.

## Judgment and operating rule

Pool and shuffle all retrieved items within each request. Send two independent AI readers the request, intended decision, control, diagnostic outcome, and English title and excerpt. Hide sources, methods, search terms, rankings, original identities and each other's scores. Avoid headings from the research report itself. Some formats may reveal their origin. This is a masked editorial comparison, not a double-blind user study.

- **D** offers an action or inspection and a discriminating observation directly useful for this case. It can cover a material part of the decision without solving the whole request.
- **P** gives a relevant topic, operation or transferable analogy but leaves the decisive test for the reader to invent.
- **X** leads elsewhere, is technically inapplicable or misses the decision.

Keep one rationale per judgment. Primary success at rank three requires at least one item with **two D ratings on the same item**. Also count rank one, empty lists, first items rated X by both readers, each reader alone, and disagreements. Report paired gains and losses. Inspect the disagreements without changing scores.

Choose D over C only if it gives at least two additional net successes and no more jointly off-target first results. Otherwise keep C as the passage candidate. Recommend moving the candidate ahead of the current optional lookup only if it beats **both** A and B by at least four net successes, reaches at least half of all requests, loses at most two successes to A and has no more jointly off-target first results than A. If it fails, report the cases a second path adds after A and its risks. Do not change the default based on the union of extra results. These are editorial thresholds, not confidence bounds. E is descriptive and cannot promote the automated candidate.

Look at one uncovered request after judgment. Compare a leading full passage with the saved reference answer and check whether a better test exists outside the pool. If all requests are covered, inspect one case where the lists differ. No tuning of this experiment after opening. Keep source access limits, lack of native review, the cost of reformulation and English-only scoring with the result.

## Method references

[How to TREC](https://trec.nist.gov/howto.html) distinguishes information needs, queries, retrieved items and relevance judgments. The [TREC 33 overview, section 2.1.3](https://trec.nist.gov/pubs/trec33/papers/overview_33.pdf#page=4) discusses judgment and pooling. We cannot infer how much useful guidance was never retrieved. [Fujii and Ishikawa's abstract](https://arxiv.org/abs/cs/0011003) describes translating queries and subsequently translating selected documents. Here only the first idea informs the candidate. English-only judgment changes what this test can tell a non-English reader.
