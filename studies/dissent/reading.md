# From a reference table to a pair of tests

[Article](README.md) · [Plan before scoring](plan.md) · [Reading ledger](ledger.md) · [Source frame](frame.tsv)

## What the earlier searches leave out

The [citation comparison](../discovery/) draws papers from seven publication venues. The [wider search](../horizon/design.md) adds game programs, reports and advice, including a deliberate reading of missed headings. A talk could cite a handbook and send us outside the field. Neither starting list samples **whole sets of alternatives** that specialists in other trades design to be told apart.

Even a perfect subject index leaves the choice of a rival to the reader. This study asks whether the order of entries in one such handbook helps us choose what to test once we have the book. It cannot estimate how often an outside search will find a useful book.

Who publishes alternatives that must stay distinct in a moving view? Marine signal designers supply worked examples side by side. We picked this field for that unusually strong structure. The age of the table and our exclusion of richer signals further limit transfer.

Several existing tests are close. Try the [two sockets](../points/) for a distinction lost in an individual draw, [crowd signs](../horizon/attention/) for a missing pose change and [wayfinding](../route/wayfinding.md) for a moved label after a gap. We also searched the [exercises](../../docs/notebook.json) and [guides](../../skills/realism-lab/references/clarity.md) for beacons, repeated patterns, blinking, ambiguity and phase. The extra test here is a *pair of complete loops entered at unknown times*. Each visible frame can be correct and both alternatives can still explain the entire sequence. This was a local check for overlap.

## How to reconstruct the reading

Use [IALA E-110, edition 4, Table 2, pages 5–14](https://www.iala.int/content/uploads/2017/03/E-110-Ed.4-Rhythmic-Characters-of-Lights-on-Aids-to-Navigation_16Dec2016.pdf#page=5). The [IALA catalogue, page 23](https://www.iala.int/content/uploads/2023/04/Technical-documents-Catalogue-February-2023.pdf#page=23) lists a later edition. The older file gives us a fixed historical source for this exercise. Nothing here is a guide to navigation.

The edition 4 PDF we checked was 253,859 bytes. Its SHA-256 was `eb2cd0576c3a3c2847d7a4692e81fadea34038510cb02b4e29680c96ebc9972a`. We compared the text against the rendered pages. The [frame](frame.tsv) records the first page of each numbered row.

- One constant entry, six rows without a worked example, one example with two light levels and two examples with changes in color were set aside. The remaining **13** each contribute once.
- Use the first worked example for [5.2](https://www.iala.int/content/uploads/2017/03/E-110-Ed.4-Rhythmic-Characters-of-Lights-on-Aids-to-Navigation_16Dec2016.pdf#page=10) and [6.2](https://www.iala.int/content/uploads/2017/03/E-110-Ed.4-Rhythmic-Characters-of-Lights-on-Aids-to-Navigation_16Dec2016.pdf#page=11), including only one row for the latter across its page break. In the quicker examples we take the assigned light and dark intervals as two states. We infer no optical waveform from triangular marks.
- Read the duration assignments in cycle order. Rotate to begin with the first lit segment and alternate lit and dark. Check the total. The [printed examples](https://www.iala.int/content/uploads/2017/03/E-110-Ed.4-Rhythmic-Characters-of-Lights-on-Aids-to-Navigation_16Dec2016.pdf#page=6) are individual cases. We do not generalize to all patterns allowed in their classes.
- Join the class and its general description with a space. Join the word broken across lines in 4.4. Keep compound hyphens, remove the footnote marker in 4.2, and omit abbreviations and specifications. The numerical test and the text routes read different columns.

To check the extraction, make a **private** UTF-8 TSV with just the retained rows in order. Use the five headings below, separated by tabs. Enter seconds with a decimal point where needed, with durations separated by commas in the last cell. Keep this transcription out of the published data.

| id | class | general | period | parts |
| --- | --- | --- | --- | --- |
| Printed row ID | Class field | Description field | Total seconds | Lit, dark, lit, dark and so on |

```sh
python -S studies/dissent/extract.py .local/dissent/source.tsv
```

The optional command checks both metadata files, the tag identities and a change of word weights. Add `--show features`, `--show tags` or `--show pairs` to inspect new observations. Add `--show reweight` to see the first choices with and without recomputing weights in the smaller sample. The [offline check](check.py) starts with the saved counts. It cannot verify the source transcription on its own.

## What qualifies as an exact match?

[IALA G1116, page 4](https://www.iala.int/product/g1116/?download=true#page=4) raises the possibility that separate events could appear to merge. Our calculation ignores such effects. It asks when **even a perfect record** of the binary state would be ambiguous.

Align two equal runs of the same state, one in each cycle. Let their duration be `d`. Extend the match left and right. At the first unequal run on each side, take only the shorter part. Call the whole span `L`. If both run indices recur before a discrepancy, the full cycles agree up to a shift. None of the 78 pairs did.

A view of duration `w` qualifies for this alignment exactly when **`d < w < L`**. Both ends of the run must fit strictly inside. The larger span leaves room to slide the view. Conversely, any qualifying view contains a full run between successive internal changes. An isolated fit at a boundary is excluded. One loop must admit an interval of starting phases, each with a matching start on the other. No probability distribution over starts is assumed.

[Two calculations](runs.py) agreed on the alignment counts in all 78 pairs at all four durations. The second uses cells whose width is the greatest common divisor of the durations and the view length in milliseconds. An interior start sees one more cell than a start on a boundary. Matching any internal change forces the same offset within a cell on both loops. Compare the resulting sequences of states. Count each pair of fully enclosed runs only once even if it appears in several matching clips. This covers a continuum of offsets even though the enumeration is finite.

## How to audit the choice

The [feature table](features.tsv) stores counts of heading and paper tags, distinct words and total word weight. Every retained row matched just the heading tag `lighting`. Neither original screen ranks rivals. We added that task and kept every candidate. The [plan](plan.md) specifies the scores. The budget measures pair comparisons. Neighbors need only the order of retained rows. The text routes need descriptions, and the period route needs a timing summary. We read the full table to judge the results and did not measure reading time.

- In [pairs](pairs.tsv), `both` and `either` are intersection and union sizes for tags or sums of weights for words. Divide the former by the latter. A word is a run of English letters after case folding. `ratio_rank` gives the dense rank of the period ratio among distinct pair ratios, starting at 1 for the closest.
- `full` indicates complete equivalence. Each `at` column counts qualifying run alignments at the given milliseconds. Several alignments can describe overlapping views. Use only whether the count is positive. A longer view can bring a second change inside, so the pair count can rise before it falls.
- For a tied last choice, if `k` of `n` rivals qualify, credit `k/n`. For two choices, count at most one hit per anchor and take the complement of drawing only misses without replacement. [The ranking code](ranking.py) uses exact fractions.

For [entry 5.1](https://www.iala.int/content/uploads/2017/03/E-110-Ed.4-Rhythmic-Characters-of-Lights-on-Aids-to-Navigation_16Dec2016.pdf#page=9), the closest wording belongs to 6.1. Those two have no qualifying glimpse. Adjacent 5.2 does. For 2.3, word similarity goes straight to a match at 4.4 while a neighbor only succeeds half the time.

We added two [sensitivity checks](ledger.md) after seeing the planned results. A fixed budget of 13 distinct pairs prevents reciprocal suggestions from earning double credit. Separately, dropping all four entries with triangular marks tests how much hinges on interpreting those diagrams. This narrows the lead over words from 2.5 entries to 0.5. We kept the original weights for the offline check. Recomputing the weights on the nine remaining private rows also gave the same first choices.

Run `python -S studies/dissent/ranking.py` to print the ledger from the saved counts. The same analysis selected the source, interpreted the diagrams and implemented both tests. Agreement between algorithms cannot detect a shared transcription error. There was no independent human review or player study. These counts do not estimate prevalence.
