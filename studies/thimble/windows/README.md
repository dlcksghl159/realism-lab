# The step the dots missed

Thimble jumps from a wide stride into a landing. At 24 pixels a dot on each sole stays in the same cell. Is the wide drawing wasted?

**Keep the wide pose in the comparison.** Seven cells change in the lower outline alone. When we play the whole stride, even this small part of the image keeps a distinction between the two orders. Shorten the view to four ticks and a long hold can erase the distinction in *every* pixel.

![Frames 10 and 12 at 24 and 48 pixels. The lower quarter changes in seven places at 24 and 32 places at 48.](pair.svg)

[**Play the two orders**](https://dlcksghl159.github.io/realism-lab/step/) · [Offline copy and controls](../player/) · [Study plan](../reading/transfer.md) · [Earlier marker result](../reading/method.md) · [Methods and offline check](method.md) · [All measurements](matches.tsv)

## Which way did the drawings play?

Try the six wide drawings in order, then in reverse. Does the step go forward or backward relative to the nose? The mouse faces right throughout. The third and fourth pictures are the pair above. These strips contain the original reduced pixels at 24 and 48, with a little space between drawings.

![Six small wide poses at 24 pixels.](wide24.png)

![The same six poses at 48 pixels.](wide48.png)

Both cuts keep the four drawings where a boot lands or lifts. The **wide** cut adds ticks 10 and 22. The **close** cut spends those drawings on ticks 4 and 16, when the boots line up horizontally. We tried giving each picture four ticks and letting each one start at its original time. For the wide cut the original holds run eight, two, two, then repeat.

Start at any of 24 ticks. Take four ticks or a whole stride, including repeats. Could a backward run show exactly the same thing from *any* starting tick? We paired identical sequences one for one. Here are the matches per 24 entries at the original grid.

| Picture kept | Close, even holds | Wide, even holds | Wide, original holds | Wide, original stride |
| --- | ---: | ---: | ---: | ---: |
| Ticks in view | 4 | 4 | 4 | 24 |
| Two sole cells at 24 px | 6 | 24 | 24 | 24 |
| Two sole cells at 48 px | 6 | 6 | 10 | 0 |
| Bottom quarter of the outline, either size | 6 | 6 | 10 | 0 |
| Whole outline, either size | 6 | 6 | 10 | 0 |
| Full color, either size | 6 | 6 | 10 | 0 |

Across both cuts every four-tick match in the finished pictures sat entirely inside a single hold. A hold of eight ticks contains five ways to see four identical pictures. Two such holds account for all ten matches. Giving every drawing four ticks reduces that to six. The rhythm matters even with exactly the same six drawings.

**Try to break the result.** Move the mouse a quarter of a cell right before reduction. At 24 pixels even the close cut’s sole markers now match in all 24 entries over a complete stride. The lower outline still has zero matches. We would check the hold lengths and the actual outline before buying more frames on the evidence of two dots.

## Two ways to get a misleading win

**Reverse the whole shot.** We moved the mouse along a short path. When we also reversed the travel, all ten identical four-tick color sequences in the wide cut vanished. Even a frozen pose can give away screen direction. Run both orders along the same path and all ten ties return. Backpedalling needs to stay possible.

**Count every changed byte as a clue.** At 48 px, one wide stride with its original starts differs from its closest reverse in 5,528 pixel locations summed over time. Repeat the *same* stride with a second render seed and 10,422 locations change. [Using the second seed for both alternatives](method.md#the-second-render) puts the closest reverse at 12,410. A small pixel difference can come from rendering alone.

## Could the rhythm tell you?

![An anonymous strip with 8, 2, 2 holds matches its reverse. Delaying one change by a tick breaks every full-stride match.](holds.svg)

We hid every picture and kept only which ticks show the same drawing. With all entries possible, the planned rhythms left the two orders indistinguishable. Moving one change a tick later broke every whole-stride match, even without the art. Four ticks still left the orders tied. A fixed opening or a distinctive pause could quietly change what a test measures.

These are exact comparisons of one rendered character. We have no observer results. A difference in the outline makes an answer possible from those data. It leaves open whether anyone can read it in play.

[Reproduce the counts](method.md) · [How we chose the question](../reading/) · [Build Thimble](../studio/)

Article and illustrations by Realism Lab, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Code under MIT](../../../LICENSE).
