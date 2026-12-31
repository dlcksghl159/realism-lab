# A swipe can finish near its start

In FUTO’s first test split, **all 38** swipes prompted to return to the first letter moved more than half a key pitch from the first touch. **Only 13** ended that far away. An endpoint check would miss the excursion on the other 25. That happened on 35 of 9,299 swipes prompted with three different letters.

For a game where tracing a loop can complete an action, try two inputs with matching starts and ends. Hold still on one and travel out and back on the other. Check the preview, release and explicit cancel against the intended rule. A record of the excursion can distinguish these paths. It cannot tell whether someone meant to finish or cancel.

![The first and second collections show a larger share of returns for prompted ABA sequences than ABC.](home.svg)

[Try a tap and a return on a pin](https://dlcksghl159.github.io/realism-lab/travel/). The example uses its own units and invented paths.

[How we chose the task](search.md) records the discarded leads, the missing comparison and three ways to try the same motion in a game.

## The planned comparison

The [plan](before.md) fixed the groups, exclusions and four distances before counting. **ABA** requests three letters with the first repeated at the end and a different middle letter. **ABC** requests three distinct letters. The two-letter groups use distinct keys on the same English QWERTY row, either adjacent or farther apart.

At **half a pitch**, *ever* counts paths outside the radius on any sample, *last* counts those outside on the final sample and *returned* counts those that crossed and ended on or inside it. Percentages use **every valid path in the group**, including stationary ones.

| Collection | Prompt | Valid | Ever | Last | Returned | Returned % |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1, test | ABA | 38 | 38 | 13 | 25 | 65.789 |
| 1, test | ABC | 9,299 | 9,299 | 9,264 | 35 | 0.376 |
| 1, test | Adjacent | 355 | 347 | 346 | 1 | 0.282 |
| 1, test | Farther | 1,509 | 1,500 | 1,500 | 0 | 0.000 |
| 2, full | ABA | 46 | 44 | 8 | 36 | 78.261 |
| 2, full | ABC | 5,706 | 5,459 | 5,356 | 103 | 1.805 |
| 2, full | Adjacent | 290 | 286 | 285 | 1 | 0.345 |
| 2, full | Farther | 1,518 | 1,460 | 1,460 | 0 | 0.000 |

The primary ABA minus ABC difference was **65.413 percentage points**. The separate second collection gave **76.456 points**. Adjacent pairs had just one return in each collection at this radius. The distance matters. At two pitches, 38.208% of ABC paths in the first test split also qualified as returns. [All four radii](counts.csv) show how this definition changes with the threshold.

These are records of prompted typing. Participants could skip or retry and several paths may come from the same person. The first release underwent filtering. The second used different prompts, recruited a potentially different mix of contributors and was released unfiltered. A prompt gives no guarantee that the intended letters were traced. The small ABA groups, unequal prompt frequencies and different key locations limit interpretation. This targeted search cannot estimate player intent, preference, reaction time, recognition accuracy or a suitable game threshold.

## How paths were counted

1. Read only the prompt category from `word`. Check length and ASCII letters before folding case. Keep exactly two or three letters with no trimming or punctuation removal. [Prompt counts](prompts.csv) partition both files. The first applicable exclusion in column order wins.
2. Require positive finite `canvas_width` and `canvas_height`, then at least two entries in `data`. Each entry needs finite numeric `t`, `x` and `y` with nondecreasing times in recorded order. Missing or null fields fail. Booleans and numeric strings fail. Keep repeated samples, tied times and finite points outside the canvas. Apply no clipping, interpolation, word-match or `distance` filter.
3. For a canvas of width W and height H, compute `10 × hypot((x − x₀) × W, (y − y₀) × H) / W` from the first recorded point. The [reference layout](https://huggingface.co/datasets/futo-org/swipe.futo.org/raw/d71bf5fd7f45b3e7c2ed2d76a21b0dbd3b4ba566/swipe-5/layouts/qwerty.json) spaces neighboring letter centers by 0.1 width on each row. This gives a nominal pitch. Crossing requires **strictly more** than 0.25, 0.5, 1 or 2 pitches.
4. Compare squared pixel distances with exact decimal arithmetic. Independently recompute width-normalized radii squared using rational numbers. At each limit, check that counting an earlier excursion followed by an inside finish agrees with `ever − last`. A path contributes at most once per limit, even if it crosses repeatedly.

[Path screening](paths.csv) retained 11,201 of 11,210 candidates in collection 1 and 7,560 of 7,801 in collection 2. Only paths shorter than two samples failed. No candidate failed for missing fields. The retained paths included 2 and 194 stationary traces, 452 and 135 with tied times, and 235 and 181 with a coordinate outside the unit square. These flags can overlap. A temporary within-file comparison of canvas dimensions and the entire timed point sequence found no exact repeats among eligible paths.

## Post hoc boundary check

A separate [second pass](sensitivity.csv) let every sampled distance vary independently by up to 0.05 pitch at the half-pitch limit. For a guaranteed return, an earlier radius must exceed 0.55 and the final radius must be at most 0.45. For a possible return the limits are above 0.45 and at most 0.55 respectively. The final sample cannot supply its own earlier crossing.

Subtracting the highest possible ABC rate from the lowest ABA rate, and vice versa, gives **52.14 to 83.92 percentage points** in collection 1 and **65.18 to 78.93 points** in collection 2. The first adjacent versus farther gap can fall to zero. The band is an illustrative perturbation. It has no calibration to sensor noise or sampling uncertainty.

## Reproduce

Run in this folder with Python 3.10 or newer and the standard library. The first command works offline. The next two each stream about 375 MB over public HTTPS and compare with the saved tables. Omit `--verify` to regenerate the corresponding CSV files. Run `python -B picture.py` after rebuilding the tables to redraw the figure.

```sh
python -B check.py
python -B generate.py --verify
python -B sensitivity.py --verify
```

The [generator](generate.py) checks byte lengths and SHA-256 against the [pinned file metadata](https://huggingface.co/api/datasets/futo-org/swipe.futo.org/tree/d71bf5fd7f45b3e7c2ed2d76a21b0dbd3b4ba566?recursive=true) before publishing. It reads one JSON line at a time and saves only aggregates. No login, data cache, model, training split from collection 1 or participant lookups are needed. [Offline checks](check.py) cover synthetic paths, malformed fields, duplicate keys, strict boundaries, aspect ratios, incomplete files, saved table integrity and count reconciliation.

[swipe.futo.org](https://huggingface.co/datasets/futo-org/swipe.futo.org/tree/d71bf5fd7f45b3e7c2ed2d76a21b0dbd3b4ba566) © 2025 FUTO, [MIT license and notice](FUTO-LICENSE.txt). Revision `d71bf5fd7f45b3e7c2ed2d76a21b0dbd3b4ba566`. The initial web reader could not open the pinned tree or dataset card. Direct public HTTPS access worked for the same revision, including the [dataset card](https://huggingface.co/datasets/futo-org/swipe.futo.org/raw/d71bf5fd7f45b3e7c2ed2d76a21b0dbd3b4ba566/README.md), [first test split](https://huggingface.co/datasets/futo-org/swipe.futo.org/resolve/d71bf5fd7f45b3e7c2ed2d76a21b0dbd3b4ba566/test.jsonl), [second collection notes](https://huggingface.co/datasets/futo-org/swipe.futo.org/raw/d71bf5fd7f45b3e7c2ed2d76a21b0dbd3b4ba566/swipe-2/README.md) and [full second collection](https://huggingface.co/datasets/futo-org/swipe.futo.org/resolve/d71bf5fd7f45b3e7c2ed2d76a21b0dbd3b4ba566/swipe-2/swipe2.jsonl). See the authors’ [collection methods, sections 3.2–3.8](https://arxiv.org/pdf/2606.25247v1#page=7) for prompting, retries, filters and selection effects.
