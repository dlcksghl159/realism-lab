# Freeze two picking settings before changing the layout

> This is the original selection record. [An edge correction](border.md) changed the counts. Use the [rerun](README.md) for decisions.

The [plan](plan.md) asked what happens when we reward the correct object but also charge for activating a neighbour or using up a blank action. We started with [three small layouts](pilot-initial.json). A target request is one intentionally offset point around an authored anchor. A blank is a requested background action near an item. Neither gives a frequency in real play.

We assign one unit to an unanswered target and `w` units to a wrong item or a blank that triggers. Let `b` be the number of deliberate blanks per hundred target requests. For each group the cost per hundred targets is

`100 × (missed + w × wrong) / requested + b × w × triggered / blanks`.

Compare w in {1, 4, 16}, b in {0, 2, 20}. We chose the blank frequencies after seeing the first counts. Real costs and event rates depend on the game. Reject policies that change a direct hit, act on a blocker, or depend on the order of independent targets. In our reversal check the active parts exchange positions in the list while inert parts stay in their original slots. This keeps the stacking of UI above the pins and the slot of each disabled cell. The probe roles remain fixed.

The first-match expansion at 16 changed 796 direct hits. Of these, 629 were originally right, 141 wrong answers became right and 26 stayed incorrect. Even with a direct check first, 3,703 answers changed on reversing the target order. A direct hit can be wrong when the synthetic offset already landed on another object. Protecting it still matters for a player who really meant that object.

| Rule | Correct | Wrong | Missed | Triggered on a deliberate blank |
| --- | ---: | ---: | ---: | ---: |
| Direct | 6,036 | 287 | 3,537 | 0 / 5,860 |
| Nearest centre among parts within 16 | 8,820 | 823 | 217 | 5,747 / 5,860 |
| Nearest boundary within 16 with a lead over 8 | 7,910 | 395 | 1,555 | 3,650 / 5,860 |

Keep those two assisted candidates plus the direct baseline for the next layouts. Each protects all direct hits. The first assisted rule had the lowest pooled cost on the initial layouts for w = 1 and b = 2. The second won at w = 4, b = 2. The baseline won at w = 4, b = 20. Check all three rankings on new layouts, including each family separately. Show the other settings for comparison. Publish the guesses that failed.

Use three new arrangements per family. Include small tight clusters as well as larger targets with room around them. Keep the camera within the viewport. Vary the size, spacing and elevation before measuring. Keep all synthetic radii and angles. Test the strategy with assistance disabled on an explicit blank action only where the game has a separate mode for it. A raw coordinate cannot reveal whether an empty tap was deliberate.
