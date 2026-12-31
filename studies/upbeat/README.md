# Is either jump better than the original?

[Try three unlabelled takes](https://dlcksghl159.github.io/realism-lab/upbeat/#en/blind) · [Look at one instant in the game](https://dlcksghl159.github.io/realism-lab/upbeat/#en/line) · [Check the gameplay math](line/)

Two edits to a jump. One speeds up the rise and slows down the fall. The other does the opposite. **Keep an unchanged take in the comparison.** In a set of published ratings, the first edit led the second by 7.17 points. It still scored 2.82 points below normal playback.

[Question written before processing the ratings](https://github.com/dlcksghl159/realism-lab/blob/cd7b7849e1c0613544051be784249fc4082424e3/studies/upbeat/before.md) · [Measurements and checks](method.md) · [Every cell](cells.tsv)

![The intact jumper scores 66.05 at normal speed, 63.23 with a quicker rise and 56.05 with a quicker fall. Scrambled dots score 63.33, 57.00 and 60.61 in the same order.](apex.svg)

## Why try a quicker rise at all?

[Yokosaka, Ujitoko and Kawabe](https://doi.org/10.1098/rsos.251351) asked people how natural jumps looked. Viewers saw points following recorded human motion. Another group saw those paths with the starting positions rearranged. The authors varied playback independently before and after the **head** reached its highest point. The peak of their fitted surface for the intact figure was near 1.21× on the way up and 1.07× on the way down.

Our question is narrower. Suppose an editor wants to **trade time** between the two halves of an animation. We chose the adjacent rates above and below normal in the [published workbook](https://doi.org/10.6084/m9.figshare.31078738.v1). U uses 1.19× up and 0.84× down. D swaps them. N plays at 1× throughout. This tests three sampled settings. Both of the authors' fitted rates were above 1×.

| First rating minus second | Intact figure, mean | Higher / tied / lower | Scrambled, mean | Higher / tied / lower |
| --- | ---: | ---: | ---: | ---: |
| U − D | +7.17 | 78 / 3 / 49 | −3.62 | 58 / 0 / 68 |
| U − N | −2.82 | 61 / 1 / 68 | −6.33 | 47 / 6 / 73 |
| D − N | −10.00 | 44 / 0 / 86 | −2.71 | 56 / 1 / 69 |

Of 130 viewers of the intact figure, **59 rated both edits lower than normal** and 34 rated both higher. The corresponding counts for 126 viewers of scrambled dots were 52 and 32. Each comparison pairs two separately collected ratings from one person. The groups saw different displays. We cannot tell how one person would respond to both displays.

The sign of the U versus D difference changes between groups for these particular settings. Look across all 36 ways to swap two rates. The faster rise led on the mean in **34** pairs with the figure and **27** with scrambled dots. The same cells participate in several questions. A result for one pair need not describe the overall trend.

## Where would we start?

For the intact figure, start with the unchanged jump and the quicker rise. Include the quicker fall when the creator wants a snappy descent. Even when counting differences of up to five points as ties, the balance still favors N over U and U over D. Removing one included viewer at a time keeps all three mean signs. Including the entire missing group with unknown ratings could change every sign. [Exclusions and sensitivity](method.md#what-could-change-the-reading).

A different edit is worth trying later. **Speed just the rise** and leave the fall alone. For the intact figure 1.19× up and 1× down scored 68.11, the highest observed cell. We noticed this after opening the data. It can shorten the whole jump. Reserve a fresh comparison before treating that setting as a good default.

## The landing can move

Use a separate example of a game jump with 15 ticks up and 15 ticks down. Dividing by 1.19 and 0.84 gives 12.61 and 17.86 ticks. Rounding each separately lands on tick **31**. We want contact on tick **30**.

Keep the total. Put the apex at the nearest tick to the fraction `(15/1.19) / (15/1.19 + 15/0.84)` of the whole time. That gives 12 ticks up and 18 down. Now the realized rates are 1.25× and 0.833×. No one in this study rated that precise version.

| Original ticks | Round the phases separately | Keep the landing | Effective rise / fall |
| ---: | ---: | ---: | ---: |
| 24 | 10 + 14 | 10 + 14 | 1.200 / 0.857 |
| 30 | 13 + 18 | 12 + 18 | 1.250 / 0.833 |
| 36 | 15 + 21 | 15 + 21 | 1.200 / 0.857 |
| 48 | 20 + 29 | 20 + 28 | 1.200 / 0.857 |

Among 55 even lengths from 12 through 120 ticks, separate rounding preserved the landing in 11 and delayed it by one or two ticks in 44. Start instead with a short rise of one third of the total. Of 19 lengths divisible by six, U lands late in all 19. D lands early in 18. [All clocks and settings](ticks.tsv).

For a game, keep simulation, input windows and hit checks unchanged through a first art pass. Compare the drawn head, pelvis and foot to the collision trajectory at takeoff, under a low ceiling and on a narrow ledge. If you only change the pose, the body can tuck sooner without changing travel. If the drawing itself moves, check the gap from the collision body throughout. Ask about naturalness and control separately.
