# What did you mean to tap?

A player taps a pin on a map. The hit test checks the larger neighbour first. The pin under the finger never gets a turn.

[Try the same point](https://dlcksghl159.github.io/realism-lab/pick/) · [Use the picker](../../skills/realism-lab/references/selection.md) · [Reproduce the first run](plan.md) · [Check the correction](border.md)

In these layouts, **protecting the exact hit fixes only part of the problem**. With a 16 px first-match expansion we changed 799 direct hits on the pilot. We lost 632 correct answers, rescued 141 wrong ones and changed 26 to another incorrect answer. Even after checking direct hits first, reversing the active list changed 3,698 outcomes. On nine new layouts those two counts were 5,093 changed direct hits and 12,057 order differences after protection.

Use the visible surface first. Treat disabled controls as real blockers. In empty space, decide what that space is for. A gap used to dismiss a tooltip has a job.

## A decision you can reverse

These are software tests with known requests and synthetic offsets. They measure consequences of rules. They give no estimate of how often people make these motions.

We [chose two settings](selection-plan.md) after a [pilot](pilot.json) and tested them on [nine more layouts](transfer.json). All three rules in the table keep direct hits and ignore list order in gaps. No rule activated a target through a directly hit blocker. A target, a deliberate blank and a blocked action have separate denominators.

| Rule | Correct | Neighbour | No target | Acted on blank | Block leaks |
| --- | ---: | ---: | ---: | ---: | ---: |
| Visible only | 17,709 | 2,392 | 9,707 | 0 / 16,214 | 0 / 936 |
| Nearest centre within reach | 24,683 | 4,620 | 505 | 15,809 / 16,214 | 0 / 936 |
| Clear lead | 21,971 | 2,815 | 5,022 | 9,881 / 16,214 | 0 / 936 |

**Nearest centre** admits parts whose boundary is within 16 px and compares distances to their centres. **Clear lead** accepts the nearest boundary within 16 px only if it beats the next distinct target or blocker by more than 8 px. Check the runner-up even outside reach. Both rules can still misread an empty action.

Let missing a target cost one unit. Set a wrong action to `w` units and assume `b` background actions near the targets for every hundred requested targets. For this example, triggering on a blank costs the same as picking a neighbour. Change that assumption if dismissal and an accidental purchase have different consequences.

`cost = 100 × (misses + w × wrong) / requested + b × w × triggered / blanks`

| Assumptions | Visible only | Nearest centre | Clear lead | Lowest in individual layouts |
| --- | ---: | ---: | ---: | --- |
| w = 1, b = 2 | 40.59 | **19.14** | 27.51 | Centre in 9 |
| w = 4, b = 2 | 64.66 | 71.49 | **59.50** | Lead in 5, visible in 3, centre in 1 |
| w = 4, b = 20 | **64.66** | 141.69 | 103.38 | Visible in 9 |
| w = 16, b = 2 | **160.96** | 280.88 | 187.45 | Visible in 8, lead in 1 |

The first three pooled choices held up in each family. The middle case is fragile. Visible only wins on the tight map, the tight inventory and the low-angle board. For the pooled middle case, increasing `b` from 2 to just over **4.12** makes visible only cheaper than clear lead. Weighting each layout equally instead gives costs of 62.01, 67.90 and 55.86 at `b = 2`. Each choice still wins one of the three scenarios. These are cost units, not percentages.

A second look at all 25 order-independent policies finds a slightly cheaper setting for the middle case. A reach of 12 with the same lead costs 59.31, against 59.50 at 16. The best settings for pins, slots and tiles differ. This search used the transfer results. Validate a new setting on a fresh scene.

## Look where it fails

- [On the map](https://dlcksghl159.github.io/realism-lab/pick/) at (127.87, 132.70), a request for K lands on K. First match selects J.
- For the [tilted board](https://dlcksghl159.github.io/realism-lab/pick/?scene=tilt&case=4) at (188.73, 131.45), the request was M. R has a clear lead in boundary distance. The centre rule gets M right here.
- At [(184.5, 130.5)](https://dlcksghl159.github.io/realism-lab/pick/?scene=tilt&case=3) on the same board, the request was empty space. The centre rule chooses M. Clear lead chooses R. The contact point alone cannot resolve the intent.
- At offset 4, the nine new layouts have 23 wrong direct hits. Clear lead still has 23. At offset 24 the corresponding counts are 1,178 and 1,479. A tolerance cannot repair a dense layout for every error size.

For a reversible preview, try a highlight and let the player confirm. For a dangerous action, make selection and commitment distinct and offer a keyboard or list route. If the blank action has its own cancel button, test that button too. These are design proposals. Time, comprehension and comfort still need people.

## Reproduce

From the repository root, run with Node and Python 3. No study dependencies.

```sh
node tests/selection.mjs
node studies/choice/study.mjs
node studies/choice/study.mjs --transfer
python -S studies/choice/score.py --full --report
```

[Geometry](layouts.mjs) · [New layouts](transfer.mjs) · [Point generator and rules](probes.mjs) · [Independent scoring](score.py) · [Settings before transfer](selection-plan.md)

Each part contributes a centre and an offset toward one edge. Around each, sample the anchor once and five rings with 16 directions each. Exclude positions outside 360 × 270. Count a multi-part pin twice in the probe generator, once as a candidate ID during selection. Sample deliberate blanks every 4 px within 16 px of an active part. Sample inert surfaces on the same grid. Keep the active order fixed for the main scores, then reverse it while leaving disabled parts in place. Repeated coordinates can request different things.

The pilot includes 9,860 target requests, 5,860 blanks and 374 blockers. It skips 22 out-of-view samples. The second set includes 29,808, 16,214 and 936, with no skips. The Python reader reconstructs the points from the supplied geometry, computes distances in a second implementation, and compares all count fields including the breakdown by offset. The two readers cover **63,052 points × 33 rules**. Initially they disagreed on closed edges. The [amendment](border.md) preserves both archives. We use the corrected results here.

The camera is still. A tilted polygon is the projected top of a tile. The experiment does not test finger occlusion, frame latency, motion or clipping by foreground geometry.
