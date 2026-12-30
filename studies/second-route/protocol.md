# What goes into a result

[Decision and comparisons](plan.md) · [Extractor and scorer](passages.mjs) · [Four mechanical routes](rank.mjs) · [Corpus](passages.tsv)

## Passage inventory

Start from the reference revision linked in the plan. Run `node studies/second-route/prepare.mjs` from a checkout containing this study and **that revision of the guides**. The command compares the TSV it would have written with the frozen table. It cannot replace the file. `--write` creates a missing file. Keep LF endings. The UTF-8 table has 1,748 rows plus the header. Its SHA-256 is `e29755807ed2f24de52931777a9410d37eb2b3044b992cbf98f7b523ce6db58c`.

Visit the 61 top-level Markdown guides in filename order. Preserve reading order up to the following editorial choices.

- Use the ancestor headings as the title. Drop fenced code, standalone HTML, block comments, most Markdown decoration and inline link destinations. This lightweight reader leaves some inline markup. It does not follow links.
- Keep adjacent paragraphs and list items within their section. Close a group before the next paragraph if it would exceed 620 UTF-16 code units, or if the current group including spaces takes at least 380 units and the next text is at least 156. Split very long blocks at a late sentence boundary if available, then at a space, then at the cap. A fragment may depend on omitted context. The line is the start of the first contributing block, including text before a split.
- Keep individual table rows with their respective column labels. The body length limits apply to these too. Number all passages in sequence. A key belongs to this frozen edition.

## Query rules

A and B call the installed catalog exactly once per question per route. The query for A explicitly specifies the edition. The catalog has 1,184 records. Inspect each first test in the English catalog by its stable key. Keep the actual display text for auditing.

C and D are a small English BM25 variant. [Lucene's similarity documentation](https://lucene.apache.org/core/9_11_0/core/org/apache/lucene/search/similarities/BM25Similarity.html) gives the inverse document frequency and default constants. The text handling, heading weight, ordered pairs and presentation choices here are our own.

1. Fold case and accents, drop possessive endings, punctuation, standalone digits, single characters and a fixed set of common words. Fold a few spelling variants, plurals, verb endings and silent e approximations. This can merge unrelated words and miss synonyms. Count adjacent pairs **after filtering** within the title and body separately.
2. Count each query token once. Compute `idf = log(1 + (N - df + 0.5) / (df + 0.5))` over the whole passage table. Add 1.5 to the body frequency if the term occurs in the heading. Use body plus title token count for length. Sum `idf × 2.2 × tf / (tf + 1.2 × (0.25 + 0.75 × length / mean))` over matching terms.
3. For every distinct adjacent query pair found in a result, add 0.4 times the sum of its two IDFs. D appends separate terms to the literal query, with no new pairs across boundaries. Do not change weights, remove weak results, expand synonyms per case or issue additional searches.
4. Sort by descending score, break ties by ascending passage key. Use up to three items with a shared term and distinct combinations of guide and full title. Give E the complete same inventory. The reader can use its own search strategy and may choose several items under one heading.

Development included the six invented queries in [dry.mjs](dry.mjs), a lake-edge stripe and an elevator prompt. These were sanity checks without correctness requirements for the returned titles. No value was optimized on the collected questions.

## Instructions for separate AI roles

Open fresh contexts. The following are the task instructions, apart from paths, formatting, access and progress logistics. Send the second judge the cases in reverse order. Deduplicate on the English title and text within a question. Sort by the SHA-256 of the UTF-8 string `second-route-v1`, question ID, title and text separated by LF, with no final LF. Assign opaque item numbers in that order.

### Translation

For each row, translate only the request into literal, grammatical English. Preserve English requests exactly. Keep the action, the undesirable observation and all material conditions, including wording that makes the problem ambiguous. Do not infer the cause or propose a fix. Separately give four to nine short English search terms or phrases for the observed operation, symptom and constraint. You may use technical vocabulary. Separate terms with a space, slash and space. Produce a UTF-8 TSV with header id, literal, terms in the original row order, no quotes or embedded line breaks. You have no search results or reference answers. Use no outside material.

### Passage reader

Using the local sentence and its English rendering, look for short tests in the provided English passage table. Choose up to three passage keys in order of expected utility to the creator. Prefer a concrete action with an observation that would help decide what to do next. You may select two passages under the same heading. You may read or search the inventory with your own tools. Do not read other sources, write solutions, generate a substitute test, or pad the list. Return one UTF-8 TSV row per request in input order with header id, choices. List keys in one cell separated by single spaces, or - for none. Record separately how you looked through the inventory and any limitations.

### Two judges

Judge each item independently from the words shown. Consider the local request, the intended decision, its control and the diagnostic observation. D offers an action or inspection and a discriminating observation directly useful for this case. It can cover a material part of the decision without solving the whole request. P gives a relevant topic, operation or transferable analogy but leaves the decisive test for the reader to invent. X leads elsewhere, is technically inapplicable or misses the decision. Never reward a title alone, an unseen link, or an imagined continuation. Give one short, specific rationale per item. Return a UTF-8 TSV with header item, grade, reason, in the order provided. No external sources or discussion with other readers.

## Limits on independence

Parallel runs can have similar training and failure modes. The agents share a machine and the access boundaries here are procedural. The request author, wording assistant, selector and judges have distinct tasks. They do not stand in for independent developers or native speakers. The methods and scored materials will be fully public once complete.
