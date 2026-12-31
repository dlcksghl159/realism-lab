# Checks proposed after the first patch

We read the first section at each pinned revision under the [published plan](https://github.com/dlcksghl159/realism-lab/blob/a6a74b6766e63ec403eef88aa1ddf2ffc94d6c14/studies/patch-notes/again/before.md). One reader saw one entry at a time with its parent subject where applicable. A reader could remember earlier entries. Both second patches were still unopened when we wrote these lists.

| Source lines | Items | Anchors | Other items |
| --- | ---: | ---: | ---: |
| [OpenTTD 13.1](https://github.com/OpenTTD/OpenTTD/blob/7f987c8d3aaa0dc1648d1351f3bcc7188d2be3a7/changelog.txt#L1-L18) | 16 | [5](openttd-13.1.tsv) | 11 |
| [Wesnoth 1.18.1](https://github.com/wesnoth/wesnoth/blob/e461e357298d0c9175c58771db8329fb3e50a579/changelog.md?plain=1#L1-L39) | 27 | [4](wesnoth-1.18.1.tsv) | 23 |

An ID such as W1.14 means Wesnoth, first patch, source line 14. The last three columns contain our proposed variation, check and reason. We have yet to test whether the games support those exact setups.

## OpenTTD

- 3, 5, 7 cover a new callback, validation and script access. Line 4 improves toolbar help without identifying the fault.
- 8 names a warning on a dedicated server. Line 11 concerns how a manager name is assigned. Neither identifies a display in the game.
- 9, 14, 16–18 describe software crashes. We counted line 12 as visible motion because the collision involves a road vehicle and a train. Treating it as a simulation rule would leave four anchors.

## Wesnoth

- 3, 7, 9, 11, 13 only name the subjects of child items. We excluded these five labels from the item count.
- 4, 5, 8, 10 concern rules or difficulty. Lines 6, 12, 20, 23 describe general fixes, timing, translation or redesign without naming a visible fault.
- 16, 18, 28, 31, 32, 34 cover file handling, builds and server options. Line 28 repeats 18. Lines 29 and 39 describe crashes.
- 22 and 25 add controls. Line 24 changes the destination of a version history link. We kept line 30 because it explicitly identifies the wrong help page displayed for a game trait.
- 27, 36, 37, 38 address achievement state, preference storage or a scenario transition. Line 38 repeats 27. None specifies a visible fault.
