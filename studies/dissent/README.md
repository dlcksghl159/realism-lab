# What did the second window show?

A cart rolls past two inspection windows. At the switch the player must decide whether it was cart A or cart B. The only clue is a tab that rises twice per cycle. Both carts hold it up for the same total time. The second rise comes one tick later on B.

At 100 pixels per second, each 120-pixel window gives a 1.2-second look. That’s **72 frames** at 60 fps. In the top layout the second window repeats the first view exactly. Moving it 80 pixels farther along reveals the difference.

![Two 120-pixel openings. At 160 pixels between starts, both traces show the same tab movement twice. At 240 pixels the second opening reveals two different steps.](windows.svg)

This is a constructed game test. We compare the exact sequence of raised and recessed positions available before the same switch, 360 pixels from the start. A match leaves no way to tell those histories apart from this signal alone. A difference could still be too brief or subtle for a player.

[Try your own loop](#try-your-own-loop) · [Search plan](plan.md) · [Compare the reading routes](ledger.md) · [Check every depth](stress.md)

## A different way to find a test

Our [paper search](../discovery/) and [heading survey](../horizon/) both start with individual records. Even a complete list of relevant items leaves a question open. **Could two different entries leave exactly the same trace?**

We looked for a profession that has to distinguish repeating patterns through interruptions. [IALA G1065, §4.2](https://www.iala.int/product/g1065/?download=true#page=8) separates detecting a light from identifying its source. That account assumes an unobstructed view. [Section 6.2.1](https://www.iala.int/product/g1065/?download=true#page=12) describes waves hiding parts of the sequence. What if the obstruction itself repeats?

We opened a historical [table of signal examples](https://www.iala.int/content/uploads/2017/03/E-110-Ed.4-Rhythmic-Characters-of-Lights-on-Aids-to-Navigation_16Dec2016.pdf#page=5). Of 23 numbered entries, 13 supplied usable two-state timings. We looked for pairs with different full cycles that can give exactly the same 1.2-second glimpse, including two changes inside it. Each example can enter at a different point in its cycle. **15 of 78 pairs** qualified.

We tried five ways to choose one rival for each of the 13 entries. An entry scores one success when the selected pair qualifies. Tied choices share the weight equally.

| Which would you read next? | Successful entries out of 13, averaged over ties |
| --- | ---: |
| Immediate neighbor in the retained table | **5.5** |
| Most similar wording, including unfamiliar words | 3 |
| Most similar game topics | 2.5 |
| Closest total cycle duration | 2 |
| Any other entry, uniformly | 2.5 |

Our game vocabulary found **all 13 entries** and gave every one the same tag, `lighting`. A reader who broke that tie by proximity in the book would get exactly the neighbor score. The order helped on average. Always choosing the worse neighbor would leave only two successes. Entry 8 had two qualifying rivals and neither was next to it.

[Inspect every choice](ledger.md). In a stricter reading that set aside four diagrams, the lead over the words method narrowed to half a success. This table groups variants by design. It tells us little about alphabetical lists or search engines. [Source and exact test](reading.md).

## When a closer view reverses the result

In 2D the cart moves at 100 pixels per second. In 3D it travels sideways at 2 metres per second, seen through a camera with a 400-pixel focal length. At 8 metres the two views agree. Each opening admits the tab when its projected center is inside. The loop keeps running while covered.

Each cell counts **ambiguous starting frames on A, then on B**, out of 96 each. A start is ambiguous if the entire visible sequence matches any one start on the other cart. Here we include quiet glimpses too. The last three layouts expose the same total width. Spacing is measured between leading edges.

| View | One 120 px opening | Two, 160 px apart | Two, 240 px apart | One 240 px opening |
| --- | ---: | ---: | ---: | ---: |
| 2D or 3D at 8 m | 14, 14 | 14, 14 | 0, 0 | 0, 0 |
| 3D at 4 m | 85, 91 | 0, 0 | 38, 50 | 14, 14 |
| 3D at 16 m | 0, 0 | 0, 0 | 0, 0 | 0, 0 |

At **8 m**, 160 pixels take one complete loop. At **4 m**, they take half a loop. The windows 160 pixels apart now leave two gaps of 12 frames each. A single wide window leaves one gap of 24 frames. Both show 72 different phases. Only the two shorter gaps rule out every match.

The [frame log](frames.tsv) also counts ambiguous starts with at least two changes inside a single opening and matches when both loops start on the same frame.

We then tried [121 spacings at every depth from 4 to 16 metres](stress.md). Two worked throughout this model. Both have a pass where the entire difference rests on **one frame**. A 10% speed increase defeats both spacings. If identity must remain available, try a persistent second cue and check its own obstructions.

## Try your own loop

1. Record one unobstructed repeat of each loop. Use 0 for recessed and 1 for raised. In a second capture, mark the visible intervals up to the input deadline. Check sprite masks and HUD panels in 2D, then foreground occlusion in the final 3D camera. Leave hidden times out of the visible ranges and keep the clock running.
2. Run the example from the repository root with Python 3.10 or newer. Each digit lasts six frames here. The ranges include their first frame and exclude their last. With one digit per frame, omit `--hold 6`.

```sh
python -S studies/dissent/view.py 1100001100000000 1100000110000000 0:72 96:168 --hold 6
python -S studies/dissent/view.py 1100001100000000 1100000110000000 0:72 144:216 --hold 6
python -S studies/dissent/check.py
```

3. The first command finds 14 ambiguous starts on each cart. Seven remain if both clocks start together. The second command finds none. The last command checks the study offline using the [saved source counts](reading.md) and the original camera model.
4. Check the illustrated match. Both loops start at frame 54. The tabs first differ 78 frames after entry, while hidden. Add `78:84` between the two ranges in the first command. That reveals the difference for this pair, yet **two starts on each cart still match**.
5. Replay a match in the game. Try a closer pass and reduced motion. Check if another cue already identifies the object. If the animation restarts on entry or a pose changes the visible area, record those histories separately.
6. Keep the unobstructed view as a control. If reduced motion parks both tabs in the same pose, check for an independent way to identify the cart. Count wrong choices and missed opportunities separately. Use separate trials to ask which cart players could identify by the deadline. The [field method](../choice-of-test/) covers repeats and order effects.

### Which frame would you miss?

The installed [loop tool](../../skills/realism-lab/references/clarity.md#when-the-second-glimpse-repeats-the-first) compares every pair of starting times. It also permits an unknown reading and locates any single observation whose omission creates another match. For example, at the near pass from the [depth check](stress.md), four of 72 observations are individually decisive for at least one pair. Omitting frame 78 creates two matches. Only one uses a common clock.

```sh
python -S skills/realism-lab/scripts/cue_window.py 1100001100000000 1100000110000000 0:36 43:79 --hold 6
python -S studies/dissent/omissions.py
```

[Direct enumeration](omissions.py) checks all nonempty strings of one to three characters over 0, 1 and ? against each other on three schedules. It deletes each sample in turn and checks the results against the tool, including unequal periods.

To repeat the search in another field, find a table whose entries have to stay distinguishable. Name the part a player could miss. Set a reading budget **before** checking the examples. Compare neighboring entries with the closest text match and keep a case where your favorite method loses.

[All studies](../) · [Code under MIT and writing under CC BY 4.0](../../README.md)
