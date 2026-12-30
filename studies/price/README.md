# What would you read before moving the prompt?

A button prompt hides a crane cable. The artist has room above the hook, to its left or to its right. The cable moves. A status light may already occupy one side.

**The cheapest clue, the cheapest direct check and the cheapest way to finish start in three different places.** The useful distinction is what you need to know before the next edit.

![Three masks of a moving cable. In 00N the prompt can go left or right, in 04N above or left, and in 07N above or right.](three.svg)

Probe the two outer edges just above the lower badges. Both cells are clear in all three cases. Every pair shares a placement. All three together share none. When comparing explanations, write the edits that work under **each** and intersect the whole list. This question came from a [robot trying to press a button](https://proceedings.mlr.press/v33/javdani14.pdf#page=7).

## Two requests from a capture

We projected a moving cable, tested four badge positions in three frames and kept every protected pixel relative to the hook. The centered badge covered the cable in all [36 cases](cases.tsv). A badge fits if all 15 of its cells stay clear across those frames. These are synthetic occupancy checks. We did not test legibility.

Imagine a debug archive that sends rectangular crops of that mask. We actually packed an eight-byte request and returned one byte per cell in Python. We tried [all 7,920 first rectangles](method.md#search-every-rectangle) and allowed one follow-up based on the reply. The means weight the 36 cases equally. **Bytes measure this protocol alone.**

| What the developer needs | First read | What to do next | Mean bytes | Most |
| --- | --- | --- | ---: | ---: |
| A lead within the known cases | One cell two pixels above the hook | If clear, try top. If occupied, check the left edge. | 12 | 18 |
| Direct evidence, with permission to say “unknown” on a new case | Nine cells across the lower row | Check the suggested badge, reusing pixels already read. | 37.78 | 40 |
| A definite answer even with unfamiliar obstacles | All 15 cells of the top badge | If any are occupied, read a strip covering both lower badges. | 40.67 | 76 |

For the lead, the left-edge cell sits seven pixels left and one down. When occupied it suggests right. Otherwise try left. If **17 bytes is a hard limit**, start with the nine-cell row. Its pattern alone suggests a slot in all 36 cases. It also beats the dots on average if each request costs more than 23 bytes before the reply. [Exact branches](frozen.tsv) · [Every change of price](setup.tsv)

A fairer comparison changed our interpretation. Ordering the two dots in advance and stopping after the first clear result **also averaged 12**. All the savings on that lead came from stopping early. For direct evidence, choosing the next crop from the first result helped, from 40.67 to 37.78 bytes on average.

## What the cheap answer missed

![Two widths of cable in the same case. The wider cable covers the first probe. The second then suggests the right slot, which covers ten protected pixels. Top remains clear.](wider.svg)

We froze the first two plans and widened the cable from three pixels to five. The dot plan suggested a blocked slot in **13 of 36** cases. The direct check gave 15 usable answers and 21 unknowns. It never suggested a blocked slot. A second challenge added one protected pixel at each possible badge location. The dots missed 540 of 1,620 trials. Those trials include 340 additions to cells that were already protected. [All ties and failures](pressure.tsv)

After those tests we asked for a definite answer on any binary mask. Starting with the full top badge added 2.89 bytes to the original mean for direct evidence. The worst branch grew from 40 to 76 bytes. The new plan also recognizes when all three positions fail. [Why it works](method.md#when-unread-pixels-can-change)

**Check the recorder too.** We deliberately supplied only the middle frame. The dots still gave usable answers in all 36 cases. The full top check now made six mistakes. In [01N](cases.tsv), a single cable pixel touches that badge on the first frame alone. A passing spot check can hide a bad capture.

## Try it on your own diagnosis

1. Write the acceptable edits beside each replay. Include one where the usual edit fails. Record a missing reading as `?`.
2. Put a cost on making a request and on the work inside it. Name the hard limit separately. Compare the [small example](menu.tsv) with and without the limit.
3. Try an obstruction absent from your table. If a wrong suggestion matters, inspect the actual result before committing. If you own the recorder, [ask it directly which slot is clear](method.md#change-what-the-recorder-sends).

```sh
python -B -S studies/price/ask.py --setup 8
python -B -S studies/price/ask.py --setup 8 --cap 17
python -B -S studies/price/check.py --case 02P
```

The last command reproduces the study offline with Python 3.10 or later. [Adapt the table](method.md#use-a-different-table) · [Plan and follow-ups](plan.md) · [Study index](../)
