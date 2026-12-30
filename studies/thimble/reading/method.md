# The four-card trick

[Which drawing would you keep?](README.md) · [Source poses](../studio/poses.json) · [Python check](check.py)

Imagine two small lamps fixed to the soles. Turn off the studio lights. Film the lamps from the side. Could the same four images, in the same order, have come from playing the film backward?

![Four sets of source ticks and the reverse matches for their sole centers.](order.svg)

This is a calculation with [Thimble’s recorded poses](../studio/#read-the-markers). We keep just the two sole centers, with the body fixed in place. We drop depth and give both marks the same appearance. At tick 12 the two boots have traded places relative to tick 0. Their projected pair repeats every 12 ticks throughout a 24-tick stride. There are 12 distinct pairs at the precision in the file. A letter stands for a pair.

## Two different starting points

**Entry** is the first card you see on a repeating strip. **Source phase** is where the animator sampled the original stride to make that strip. Sliding all four sample times one tick later changes the strip itself. A fixed atlas usually needs only the entry test. A sampler that can start anywhere in a stride has a second source of variation.

1. **Even spacing.** Read A B A B from any entry. You get the same thing going either way from that entry.
2. **One later.** B C B A and B A B C appear different if you start at card two. Start the reverse on the *other* B. Now it matches exactly. Any single edit to A B A B leaves one identical opposite pair, so every forward entry still has a reverse match.
3. **Both later.** A B C D differs from every rotation of its reverse. Now add six to each source tick. The new strip samples 6, 12, 1, 19 after wrapping. Read backward from its second card and you get 12, 6, 1, 19. Those pairs match 0, 6, 13, 19 exactly. The same trick works starting at any phase.
4. **Opposite shifts.** Sampling 13 and 17 in place of 12 and 18 breaks that symmetry. Then try the smaller grid. Both tick 17 and tick 6 occupy cells (12, 20) and (14, 19) at 24 px with the default origin. We are back to A B C B.

## Count the matches

Run this from the repository root with Python 3.10 or later. It reads the marker file and the illustration, checks the drawn coordinates and runs offline without writing files.

~~~
python -B -S studies/thimble/reading/check.py
~~~

Give each card equal time. At each allowed phase take every possible entry and read four consecutive cards. Put that window in the forward pile and its exact reverse in the backward pile. This balances both the set of drawings within a pair and the frequency of each drawing at every slot across pairs. Count matches by taking one identical window out of each pile until no more pairs match. A window with five forward copies and two reverse copies contributes two.

| Source ticks | Phase zero, exact | All phases, exact | All phases, 48 px | All phases, 24 px |
| --- | ---: | ---: | ---: | ---: |
| 0 6 12 18 | 4/4 | 96/96 | 96/96 | 96/96 |
| 0 6 13 18 | 4/4 | 96/96 | 96/96 | 96/96 |
| 0 6 13 19 | 0/4 | 96/96 | 96/96 | 96/96 |
| 0 6 13 17 | 0/4 | 0/96 | 16/96 | 64/96 |

At 96/96 both piles contain precisely the same observations. With equal weight on each case, even a perfect lookup using only these marks can get half right. At 64/96, at least 64 of 192 labels must be wrong, leaving at most two thirds correct. Zero matches means the inputs differ. Whether someone sees or understands the difference remains open.

The grid is a square canvas of width W. Multiply the [side lens](../studio/#read-the-markers) coordinates (426 + 6X, 666 − 6Z) by W/768 and round each down to its cell. Keep both marks even when they land together. This ignores boot shape, occlusion, lighting, antialiasing, the other body parts and any timing cues outside those equal holds.

## What did the extra distinction cost?

Put travel back only for a stance check. Advance the body 54 mm per stride. Inspect the far sole at display ticks 12 and 18 in forward play at phase zero. In the original it is stationary at those two instants. The two later samples place it 2.25 mm behind that position both times. The opposite shifts put it 2.25 mm behind and then 2.25 mm ahead. The cut with no exact matches now moves the planted foot **4.50 mm** between samples. These two measurements say nothing about the intervening frames.

Two other ways to preserve order leave the original sample times on the motion’s own clock.

- **Let the boots differ.** On four even holds, perfect knowledge of which mark belongs to the near boot gives zero shared windows at both widths for all 16 tested grid offsets. The offsets add 0, ¼, ½ or ¾ cell independently on each axis before rounding. Trying a colored cuff would test whether the detail actually survives. Even perfect identity fails with just two cards or with the stationary soles of this idle.
- **Keep six evenly spaced drawings.** Use ticks 0, 4, 8, 12, 16 and 20. Without identity, one of the 16 offsets still gives some overlap at 24 px. None does at 48 px. This costs two more drawings per stride. With opposite shifts on four cards, 14 offsets show overlap at 24 px and three at 48 px.

A short glimpse can still lose the order. Play all 24 poses at the default origin and start anywhere. For windows of one, two, three and four ticks, respectively, 24, 10, 2 and 0 of 24 windows match at 24 px. At 48 px the counts are 24, 2, 0 and 0. These are properties of the sampled positions. They give no minimum viewing time.

## Which extra drawing?

Keep ticks 0, 8, 12 and 20. Add the close pair at 4 and 16 or the wide pair at 10 and 22. Use phase zero, the default grid and every entry. First compare six equal holds. Then show each pose at its original tick until the next one is due. The close cut holds each for four ticks. The wide cut repeats a rhythm of eight, two and two. Reverse the *entire* sequence, including repeats.

| Canvas | Extra pair | Whole loop, equal holds | Four ticks, original starts | Whole loop, original starts |
| --- | --- | ---: | ---: | ---: |
| 48 px | Close | 0/6 | 6/24 | 0/24 |
| 48 px | Wide | 0/6 | 10/24 | 0/24 |
| 24 px | Close | 0/6 | 6/24 | 0/24 |
| 24 px | Wide | 6/6 | 24/24 | 24/24 |

At 24 px the widest pair at tick 10 lands in the same two cells as touchdown at tick 0. That leaves just two distinct pairs, each in one uninterrupted stretch per half-stride across the seam. Reversing the loop only moves the seam. At 48 px the wide pair has its own cells. Even there, the longer hold changes what fits in a four-tick glance.

This supplies a failure to check in the artwork. It cannot tell us whether people use a crossing to read a step. The shoe outlines might distinguish poses that share a cell, or the scarf might give the whole answer.
