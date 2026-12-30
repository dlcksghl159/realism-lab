# How to price the next test

[The crane prompt](README.md) · [Plan before measurement](plan.md) · [Reproduce the study](check.py)

## Use a different table

For one bug, write down what you would actually change. Include keeping the original if appropriate. Make a small set of matched captures. Apply **every** proposed edit to each and record all the edits that pass. A pass should include any failure you must avoid, such as a label obscuring a second signal.

Copy [menu.tsv](menu.tsv) into a working file. The example keeps four of the measured probes. The [standalone reader](ask.py) needs only Python 3.10 or later.

- Keep `case`, `weight`, `actions` first. Add a column for each potential test. The `cost` row leaves the next two cells blank and prices each test in positive integer units. Use measured work where possible. One unit could be one replay step. Keep requests and answers in compatible units.
- Give each case a unique name, a positive integer weight and a comma-separated list of acceptable edits. Use equal weights to compare cases evenly. Give a failure with no valid edit its own action, such as `reblock`.
- Write short, repeatable readings. Use `?` for missing evidence. A test is unavailable while any remaining case lacks its reading. A different first result can remove that case. Treat unlisted replies as a reason to stop and inspect.
- Set `--setup` to a charge per request and `--cap` to a hard total per path. Both are optional nonnegative integers. This method assumes additive costs. If two readings share a setup, price a combined test as its own column and keep its whole answer.

```sh
python -B -S studies/price/ask.py my-tests.tsv --setup 8 --cap 17
```

The tool finds a **lead**. It tries each first column and groups the cases by answer. Stop if the group shares an edit. Otherwise use the cheapest available column that resolves every branch of that group. It shows all tied first choices, cheapest follow-ups and common edits. Nothing in the table establishes that a new failure belongs to a listed group.

On the example at setup 8, replacing the port reading for `00N` with `?` keeps the dot first. After an occupied dot the row replaces the port check. The mean rises from 12 to 44/3. Instead start from the original and remove the dot reading for `00N`. The nine-cell row now goes first. These controls use the four-column menu.

## What changed the question?

[Scouting](../../skills/realism-lab/references/scouting.md) and the [release replay](../forecast/) ask which checks to include. [The buoy study](../panels/) compares fixed panels at equal cost. [The parcel comparison](../choice-of-test/) shows how a second attempt can change the outcome. Here both reads address the same frozen record. If replaying changes the state, take a fresh matched capture.

Three methods outside games helped separate decisions that initially looked alike.

- [Javdani and colleagues, sections 2 and 5.2](https://proceedings.mlr.press/v33/javdani14.pdf#page=2) allow multiple actions that could succeed for one hypothesis. In their simulated robot example, several pushes can hit a button. We borrowed the stopping criterion. Our search allows two observations.
- [Krause and Guestrin, sections 1 and 4–5](https://ijcai.org/proceedings/2005/137) distinguish selecting a subset from choosing later measurements in response to earlier ones. Their algorithms address structured graphical models. We can group our measured cases directly.
- [Hellerstein, Kletenik and Lin, pages 1–2](https://las.inf.ethz.ch/discml/final14/15_Hellerstein_Boolean.pdf) distinguish answering correctly on the sample from evaluating a Boolean function on every input. They also describe a fixed order with early stopping. We read this paper after the two challenges. It motivated the ordered control and the stronger requirement to finish.

## Search every rectangle

[The camera](hook.py) records the union of the protected cells after registering the hook. Coordinates in the tables are relative to it, with +Y down. `-1,2/9x1` means a row from x = −1 to +7 at y = 2. The [case table](cases.tsv) gives a heading number with no mark (N), a port mark (P) or a starboard mark (S). Each slash-separated entry counts covered pixels in each frame. Single counts use distinct positions across the three. T, L and R mark the upper, left and right placements. X means none fit.

There are 120 horizontal intervals in 15 columns and 66 vertical intervals in 11 rows. Each rectangle returns the ordered pixel values. The [search](plans.py) represents all 7,920 possible follow-ups as bits of an integer.

- **Lead.** A second crop must split every group with no common action that still matches the first reading. It suffices to check 164 disjoint pairs and 252 triples with pairwise overlap. If no action survives, pick one case ruling out each of the three slots. This gives a conflicting subset of at most three cases.
- **Name.** Separate each distinct mask. Even the full crop cannot distinguish `08N` from `08P`. The cable already covers every recorded cell of that mark. The least mean cost to identify the 35 masks is 349/12 bytes at the packed price.
- **Witness.** For each compatible case, require both rectangles together to cover at least one of its clear badges completely, or to show a collision on each badge if none fits. If a new reply supplies no such evidence, leave the decision open.

A useful negative result emerged on review. When the two outside probes at (±7, 1) both read zero, eight cases remain. Every pair agrees somewhere and the eight share nothing. Yet removing all triple checks left the best adaptive lead's first crop, price and tie count unchanged. Correcting a bad stopping rule need not reorder the shortlist.

## Compare prices

The request contains four 16-bit unsigned integers. The reply is one byte per cell. We count both lengths in [the replay](readout.py). Let s stand for an alternative request price in the same units. For each first crop, total cost over the original cases is

```text
36 × (first area + s) + sum over unfinished groups of
    group size × (second area for this group + s)
```

With a fixed order the same second crop has to work in every unfinished group. A prepaid batch also charges for that crop in groups that could have stopped. The dots cost 48(1 + s) in total with early stopping. They need a second read in 12 cases. The nine-cell row costs 36(9 + s). The tie is at s = 23. Without early stopping the two dots cost 72(1 + s), moving the tie to 7.

[Costs](costs.tsv) use s = 8. `peak` describes the displayed plan, `min_peak` the least worst cost over the 36 cases. [Price intervals](setup.tsv) include both ends. For any listed line, divide pixels plus s times calls by 36 for the mean. `roots` counts tied first rectangles. `plans` counts ordered choices of reads on known branches, holding the final action rule fixed. The first example uses the [planned tie order](plan.md#spend-the-reads).

The archive is a Python byte array. Its construction, review time, transport, compression and rendering fall outside those counts. For example, [Unity's ReadPixels contract](https://docs.unity3d.com/ja/2022.3/ScriptReference/Texture2D.ReadPixels.html) includes waiting for previous GPU work. A small reply can still be expensive. Measure the path on the target before treating bytes as time.

## When unread pixels can change

The witness plan can reuse the right badge's first row. On an all-zero reply it asks for the last ten cells. That costs 8 + 9 + 8 + 10 = 35 bytes. On other replies it can need a whole badge, for 40. A tie changes the choice on `05S`. Across [both plans](pressure.tsv), wider cables yielded 14 or 15 usable answers out of 36. The eight tied lead plans gave 12 or 13 wrong answers.

For a definite answer on **any** binary mask, discard every slot with a witnessed collision. Stop if all are blocked or a clear slot is fully observed. Otherwise the last crop must contain every unread cell of each remaining slot. Leave one out and an adversary can block every other slot, leave this one otherwise clear, and flip just that cell. The correct action changes between this slot and no room. The slots here are disjoint.

This gives the smallest second crop by bounding those missing cells. Searching the first crops again selects the full top badge at the packed price. It costs 23 bytes. If blocked, another 53 buys the entire lower strip. This follow-up identifies all 225 no-room cases among 1,620 single-pixel trials. The proof covers only these registered binary cells. A stale mask, another projection, alpha blending or motion between the sampled poses needs a new check.

## Change what the recorder sends

After the challenges we also changed the interface. If the archive can compute the answer locally, ask for three clear flags in a single byte. With the same request size this costs **9 bytes** and inspects 45 source cells. A second endpoint returns the first clear slot in top, left, right order. It leaves a slot on the first collision. It inspected 634 cells across the original 36 cases, about 17.61 per case. The most was 31 there and 45 in the extra-pixel trials.

Both endpoints gave correct answers on the original cases and both challenges. They assume the recorder already knows the footprints and which pixels matter. A crop remains more useful when the question is whether the mask itself is right. On a 2D cutout, check the actual painted stroke after snapping. For a 3D attachment, compare the stored projection with the rendered frame at the same pose and depth. Preserve a complete example when introducing a summary.

The final [recorder control](pressure.tsv) sent the middle frame alone and scored against all three. This changed the set of clear slots in 12 of 36 cases. Using the first available action from the flags gave six wrong answers. The direct witness made four mistakes and left ten cases unresolved. In this table variant 0 uses the first tied plan. Each `clear` or `none` entry counts a correct decision, and `inspected` counts source cells. The endpoints labeled `flags` and `first` share the same action priority.

[Verification](check.py) uses rational distances, stamps the badges on image copies, independently checks every second rectangle on the selected initial probes and rebuilds all tables and diagrams.
