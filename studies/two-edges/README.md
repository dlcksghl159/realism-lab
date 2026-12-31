# The hit you hear when the sound stops

[Listen to one crossing](https://dlcksghl159.github.io/realism-lab/chime/#en) · [End the gap at contact](https://dlcksghl159.github.io/realism-lab/chime/#en/listen/gap/second/-125/workshop/675/glaze) · [Follow the flower](https://dlcksghl159.github.io/realism-lab/chime/#en/follow/short/first/0/workshop/0/glaze/lower) · [Controls and offline version](../../web/chime/desk/)

Two objects trade places. The game reports no hit. Some players see a bounce. You mute the collision voice and they still see it. **What happened to the sound already playing?**

[Plan before counting](before.md) · [Code, input checks and method](method.md) · [All conditions](counts.tsv) · [Change by baseline](changes.tsv) · [Paired signs](joint.tsv) · [Predictions](predict.tsv)

![Two groups of 24 listeners. A 100 ms gap drew 54.1% and 52.5% bounce reports against 29.9% and 24.4% for an uninterrupted tone.](sound.svg)

The numbers come from the published tone experiments. [Our ceramic pieces](../../web/chime/table/) and [workshop sounds](../../web/chime/audio/) let you try related comparisons. Answers stay on your device. Changing the board, marking a piece and playing through a browser all change the conditions.

## The comparison we nearly missed

An early [Nature report](https://people.brandeis.edu/~sekuler/papers/SekulerNature1997.pdf) tested 15 people with a sound starting at overlap, a continuous sound interrupted for 100 ms at overlap or silence. The paper calls the interruption an **offset** and reports no detectable difference from silence. Searching only for the word *gap* would miss the comparison. And the interruption contains a second edge when sound returns.

[Meyerhoff and Suzuki](https://pubmed.ncbi.nlm.nih.gov/30475053/) included an uninterrupted tone and silence. We counted the reports in two of their experiments, one with the **first** sound change at full overlap and one with the **second** change there. The 100 ms gap raised bounce reports relative to **both** baselines in each group. Switching the baseline alone cannot explain why these results look different from the earlier paper. We cannot resolve the difference between studies from these files.

| Paired difference in bounce reports | First edge at overlap | Second edge at overlap |
| --- | ---: | ---: |
| Gap − steady | +24.17 [15.00, 34.06] | +28.13 [18.54, 38.65] |
| Gap − silence | +22.40 [13.85, 31.77] | +25.21 [15.73, 35.31] |
| Brief tone − silence | +26.77 [17.19, 37.29] | +34.27 [24.69, 44.06] |
| First row − third row | −2.60 [−7.92, 3.02] | −6.15 [−13.34, 0.83] |

Values are percentage points with the middle 95% of 10,000 listener resamples. The last row leaves room for meaningful differences as well as zero. Each group has 24 listeners. No one moved between groups. Timing, listeners and other conditions differ between the experiments.

## Would you skip the gap test?

A brief tone and a gap moved reports up together in 19 of 24 files in the first group and 20 of 24 in the second. They moved in opposite directions in three and two files respectively. The remaining files had at least one tie. Small changes can flip a sign.

We asked a more practical question. If we knew how a **particular listener** responded to a short tone, could we predict how much a gap would change their later answers? We hid their last five blocks and predicted the gap effect in those blocks four ways. We then changed the split. **Smaller is better** in this table.

| Training → test | Their tone | Their gap | Others’ gap | Assume zero |
| --- | ---: | ---: | ---: | ---: |
| First edge, early → late | 16.88 | 16.25 | 22.52 | 28.13 |
| Second edge, early → late | 16.67 | 15.42 | 23.26 | 31.25 |
| First edge, odd → even | 13.54 | 13.33 | 23.82 | 27.92 |
| Second edge, odd → even | 17.29 | 13.33 | 22.46 | 33.54 |

Mean absolute errors in percentage points. A listener’s tone responses beat the other listeners’ average gap and a guess of zero on all four rows. Their **own gap** had the lowest average error each time, by 0.21–3.96 points over tone. Our [rule for substitution](before.md) failed.

The smallest difference hides something useful. In the third row, tone won for 11 people, tied for three and lost for ten. Its losses cost more than its wins saved. Only the fourth row kept a strictly positive average advantage for the gap when leaving out each evaluation file in turn. Each forecast uses 20 observations per sound per person. These are noisy response differences from one ambiguous task. A direct check of the background remains worth keeping.

## Try it in a build

1. **Lock the picture.** Record an actual pass and an actual hit. Mark one object so that you can tell which one leaves on the right. Keep an ambiguous pair as a separate exercise. Save first contact, full overlap if reached, separation and the first frame that proves identity. Those can be four different times.
2. **Lock the mix except for one change.** Run silence, steady background alone, effect alone and a gap in the background. Then add the effect to a steady bed, try the production gain envelope with the effect muted at its output, and finally play both. Keep the control signal driving the gain alive. Compare the actual left and right channels, including tails. A short reduction in one band may leave no clear gap.
3. **Count two mistakes.** Ask which pair hit and which object arrived. Track claimed hits on passes and missed hits on collisions separately. Preserve “unsure.” A [discrimination experiment](https://pubmed.ncbi.nlm.nih.gov/22872777/) found a change in willingness to say “bounce” without a detected increase in sensitivity. An increase in bounce reports alone cannot tell us whether the game got clearer.
4. **Try the other side.** A [Japanese production report](https://www.gamer.ne.jp/news/202009030080/) describes how filtering rapid repeats can leave only one of two explosions audible on opposite sides. Repeat with just the left pair, just the right, then both. Log the two answers together. A correct call on the loud side can hide a lost event on the other.

Keep **interpretation** and **selection** separate. One tone [shifted bounce judgments for two moving pairs](https://pubmed.ncbi.nlm.nih.gov/25052696/). In a [different task](https://awhvogellab.com/files/pdfs/olivers_2016_synchronous.pdf) with flickering targets, observers were less likely to report a particular target correctly when two synchronized to a sound. Ask both what happened and which objects the player could identify.

For a 3D check, keep the projected paths, timing and size fixed. Restore ground, reflections and texture separately. A [later Unity experiment](https://www.tandfonline.com/doi/full/10.1080/13506285.2026.2744182) with 74 participants found more bounce reports both with a 150 ms tone and in a 3D presentation. It detected no interaction in those reports. Several scene properties changed together. That study did not test a gap.

Here 100 ms describes a stimulus. We have no evidence for a universal mute length, a collision delay or the best setting for a game. For production examples see [what was turned down](https://criware.info/cedec2020_interview/). For game-side measurements see [voice admission](../../skills/realism-lab/references/markers.md) and [output timing](../clock-routes/).
