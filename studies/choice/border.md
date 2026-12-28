# The two readers disagreed at a circle

The [first settings](selection-plan.md) are frozen. The first transfer used nine new layouts. The winners among the three preselected rules matched the pooled pilot for all three primary scenarios. More precise counts will need a correction.

During independent recomputation in Python the map gave 1,531 correct direct hits. JavaScript gave 1,508. We deliberately sampled circles around the centre, including offsets equal to a pin's radius. Project a mathematically exact point onto a circle, then subtract the centre again and evaluate its length. A tiny roundoff can turn an exact hit into a gap. The polygon check already accepted edges within a billionth of a pixel but the disk and rounded-rectangle paths used a hard zero. The reach comparison also used a hard cutoff.

Keep both original archives, and rerun with a consistent closed boundary at 10⁻⁹ display units for all three shapes and reach. A lead must already be more than that much above its threshold. Use the same anchors, inputs and settings. Compare all outputs again by a second implementation. Check the decision table and report differences, including any changed winner. This is an amendment after seeing the data. These nine layouts cannot be used as an unseen test of a new setting.

## Rerun

[Initial pilot](pilot-initial.json) · [Initial transfer](transfer-initial.json) · [Corrected pilot](pilot.json) · [Corrected transfer](transfer.json)

| Pool and rule | Correct, old → new | Wrong, old → new | Miss, old → new |
| --- | ---: | ---: | ---: |
| Pilot direct | 6,036 → 6,059 | 287 → 287 | 3,537 → 3,514 |
| Pilot first at 16 | 8,293 → 8,297 | 1,272 → 1,272 | 295 → 291 |
| Pilot centre at 16 | 8,820 → 8,824 | 823 → 823 | 217 → 213 |
| Pilot lead over 8 within 16 | 7,910 → 7,914 | 395 → 395 | 1,555 → 1,551 |
| Transfer direct | 17,656 → 17,709 | 2,392 → 2,392 | 9,760 → 9,707 |
| Transfer first at 16 | 21,936 → 21,951 | 7,166 → 7,160 | 706 → 697 |
| Transfer centre at 16 | 24,665 → 24,683 | 4,629 → 4,620 | 514 → 505 |
| Transfer lead over 8 within 16 | 21,966 → 21,971 | 2,815 → 2,815 | 5,027 → 5,022 |

The pilot changed from 796 to 799 altered direct hits under first match at 16. The number of lost correct answers went from 629 to 632. Rescues stayed at 141 and other altered answers at 26. Protecting exact hits left 3,698 order differences, down from 3,703. The three selected rules kept their blank counts. We also compared all nine cost scenarios across the full eligible grid in each layout, family and pool. None of those minima changed. The [Python reader](score.py) now reproduces every stored count in the corrected files.

The [settings record](selection-plan.md) describes the initial pilot. The correction also covers taps on the travel limit. See [the edge tests](../../tests/selection.mjs) and the [current findings](README.md).
