# Checks proposed after the second patch

The [first lists](https://github.com/dlcksghl159/realism-lab/tree/e1a0927fed9fb26a7a770b8e49fd7b58f8666a2f/studies/patch-notes/again/) were public before this review. Following the [plan](before.md), one reader considered each new statement separately. Earlier entries may still have been familiar. We recorded these choices before pairing any releases or opening the third and fourth patches.

| Source lines | Items | Anchors | Other items |
| --- | ---: | ---: | ---: |
| [OpenTTD 13.2](https://github.com/OpenTTD/OpenTTD/blob/d4df692a707dcc428e98b11dfe4c2e51c922d661/changelog.txt#L1-L34) | 32 | [11](openttd-13.2.tsv) | 21 |
| [Wesnoth 1.18.2](https://github.com/wesnoth/wesnoth/blob/32b82e1c47159954ee626fb6ec3165bd6ede6ef2/changelog.md?plain=1#L1-L8) | 4 | [0](wesnoth-1.18.2.tsv) | 4 |

T2.14 means OpenTTD, second patch, source line 14. The last three columns are proposed tests. We have not run the games to verify the setups.

## OpenTTD

- 3, 5, 6 change placement, a scrolling default and font naming. Line 30 improves help. None identifies a visible fault.
- 4, 9–11, 13, 21, 23 concern crashes or recovery. Line 9 specifies a dropdown with no room for a row. It leaves open whether the layout changed.
- 7, 8, 12, 25, 32, 33 cover naming, refits, reservations, dates or accounting. Line 29 mentions a silent failure when setting a date. These entries leave the displayed result unspecified.
- 17, 18, 34 concern scripting, font loading and save validation.

Two judgments depend on treating simulation changes as visible. Line 19 describes a crossing remaining barred. Line 28 describes a ship slowing to nearly zero. Excluding both would leave nine anchors.

## Wesnoth

Lines 3, 5 and 8 cover translation updates, synchronization and logging. Line 7 quotes an error message to identify a server problem. It gives no defect in how the message appeared. The list therefore has a header and no rows. There is no comparison starting with this patch in this game.
