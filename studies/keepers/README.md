# Which menu check would catch the mistake?

**Neither cue met the [decision rule](before.md#decision-rule).** The developer example led on exact matches in both pairs, by 2 to 0 and 11 to 1 out of 13. Many answers proposed a property the game tests left open. The lead disappeared under the planned treatment of those answers.

## Try one change in a game

Suppose a pause menu has Resume and Retry. You can add one check to catch a wiring error where Retry closes the panel and resumes the old attempt.

1. Open the panel. Trigger Retry by clicking its button. Start fresh and reach the same action by keyboard.
2. For each path, record whether the game received the retry request. A hidden panel alone would let the wiring error pass.
3. For a different bug where the request succeeds but the menu stays up, watch the panel. If both failures matter, budget two checks.

The [two game tests](https://github.com/ppy/osu/blob/fbbb469a0f91864804a1bd2b1f39a03b020a8add/osu.Game.Tests/Visual/Gameplay/TestSceneGameplayMenuOverlay.cs#L246-L274) check both a Retry flag and a hidden panel state. A flag leaves the call count open. The direct click bypasses pointer travel. Our wiring error is an illustration. We did not run or modify the game.

## What readers saw

One 20-word cue drew on an [OpenTTD repair](https://github.com/OpenTTD/OpenTTD/blob/d4df692a707dcc428e98b11dfe4c2e51c922d661/changelog.txt#L15) and our proposed Tab check. The other combined a [disabled-item change](https://github.com/ppy/osu-framework/pull/5658) and a [separate mouse-handler test](https://github.com/ppy/osu-framework/blob/5b63f685ccf45aaecb2bbd89d49f702ac2ffe022/osu.Framework.Tests/Visual/UserInterface/TestSceneClosableMenu.cs#L110-L126). The developer cue shares a game community with the target. Device, wording and example also vary. See the [exact prompts](before.md#same-budget-different-evidence) and [calibration](pilot.md).

Four fresh AI readers worked in two pairs. Each received one [brief](reveal/readers/) and the same [cards](handoff/) in three passes, without source access or feedback. The controller transcribed their replies and froze each pass before the next. The source reader had already [locked the key](lock.md). There was no independent second interpretation of the game requirements.

We took all 15 methods in [one assertion-rich game file](https://github.com/ppy/osu/blob/fbbb469a0f91864804a1bd2b1f39a03b020a8add/osu.Game.Tests/Visual/Gameplay/TestSceneGameplayMenuOverlay.cs). The [first two](https://github.com/ppy/osu/blob/fbbb469a0f91864804a1bd2b1f39a03b020a8add/osu.Game.Tests/Visual/Gameplay/TestSceneGameplayMenuOverlay.cs#L74-L92) supplied no direct check. The 22 assertions formed 18 blocks. Thirteen first blocks had 17 requirements. Three later blocks reused those methods after further actions. Two intermediate blocks stayed in the inventory. No checks needed a duplicate or ambiguity exclusion.

## Frozen comparison

Each reader could require one result per card. A hit matches a role, property and value and rejects its synthetic opposite. An alarm rejects the specified value on a checked property. Another role or property stays unverified. Either requirement can earn the one hit on a card with two checks. [Compare every answer by method](scores.tsv).

| Pass | Pair | Cue | Hits | Alarms | Unverified | Abstentions |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Main | 1 | Repair | 0 | 0 | 13 | 0 |
| Main | 1 | Developer | 2 | 0 | 11 | 0 |
| Main | 2 | Repair | 1 | 0 | 10 | 2 |
| Main | 2 | Developer | 11 | 0 | 2 | 0 |
| Later | 1 | Repair | 0 | 0 | 3 | 0 |
| Later | 1 | Developer | 0 | 0 | 3 | 0 |
| Later | 2 | Repair | 0 | 0 | 3 | 0 |
| Later | 2 | Developer | 3 | 0 | 0 | 0 |
| Controls | 1 | Repair | 4 | 0 | 0 | 0 |
| Controls | 1 | Developer | 4 | 0 | 0 | 0 |
| Controls | 2 | Repair | 4 | 0 | 0 | 0 |
| Controls | 2 | Developer | 4 | 0 | 0 | 0 |

**Adverse reading.** Assign every unverified developer choice an alarm and every unverified repair choice a hit. Keep abstentions. In pair 1 the developer cue gets 2 hits and 11 alarms against 13 hits and zero alarms. In pair 2 both get 11 hits, with 2 developer alarms and zero repair alarms. Neither pair clears the required lead with no extra alarms. All controls passed and neither later comparison reversed the original lead. Controls supplied the role and property. They tested choosing a value only.

## What the mismatch means

- **Selection.** Ten main cards per reader checked selection. Three readers proposed input focus on all ten. The other proposed selection and matched nine. The source leaves focus unresolved. On [reopening the panel](https://github.com/ppy/osu/blob/fbbb469a0f91864804a1bd2b1f39a03b020a8add/osu.Game.Tests/Visual/Gameplay/TestSceneGameplayMenuOverlay.cs#L181-L194), requiring every button to be unselected goes beyond the check on the first button.
- **Effects.** Both developer readers named Retry on both activation cards. One repair reader asked whether any action or the second button fired. The other passed twice. Readers had action names in alphabetical order and no mapping to button positions. The two paths exercise the same effect.
- **Visibility.** On [pressing Select](https://github.com/ppy/osu/blob/fbbb469a0f91864804a1bd2b1f39a03b020a8add/osu.Game.Tests/Visual/Gameplay/TestSceneGameplayMenuOverlay.cs#L98-L104), one repair reader matched the visible state. Both developer readers asked whether the panel was logically open. The state check provides no measurement of rendered pixels or fade timing.

**First unresolved case by ID.** There were no alarms. On [three Down inputs](https://github.com/ppy/osu/blob/fbbb469a0f91864804a1bd2b1f39a03b020a8add/osu.Game.Tests/Visual/Gameplay/TestSceneGameplayMenuOverlay.cs#L150-L160), later card `a88c4438`, the game checks the first button's selection. Pair 1 proposed focus on the second and first buttons respectively. Both remain unverified. The first main case `c08df14e` has the same distinction after [one Up input](https://github.com/ppy/osu/blob/fbbb469a0f91864804a1bd2b1f39a03b020a8add/osu.Game.Tests/Visual/Gameplay/TestSceneGameplayMenuOverlay.cs#L134-L143).

**Post hoc sensitivity.** Replace only `focused` with `selected` while retaining each role and value. Main hits become 5 and 11 in pair 1, then 10 and 11 in pair 2, repair first. This creates a false alarm on `ea09535e` for pair 1's repair reader, who wanted the first button focused after reopening. The test requires it unselected. Neither cue qualifies under this assumption. This diagnostic changes the question and leaves the original judgments intact.

These results describe agreement with selected developer checks. Four model runs on related methods cannot establish player preferences, an author's actual release decision or the superiority of a research source.

## Verify

Run from the repository root with Python 3.10 or newer.

```sh
python -X utf8 -B -S studies/keepers/check.py
python -X utf8 -B -S studies/keepers/check.py --source
```

The first command works offline. It checks the [key](reveal/key.json) against the lock using the decoded [salt](reveal/salt.hex), verifies input hashes, rebuilds blocks from a line index and reproduces the scores. Use `--table` for the paired TSV on stdout. The optional second command reads the pinned source in memory, verifies its digest and rescans the declarations, checks and predicates. The checker never executes game code.

The public records preserve the [handoff](https://github.com/dlcksghl159/realism-lab/tree/d38aa4162294aa77d6e8b38153fb5b9a232d9ff2/studies/keepers), [main submissions](https://github.com/dlcksghl159/realism-lab/tree/f434cd744bc477f2ff3ffa7741667b3645542bb1/studies/keepers/submissions/main), [later submissions](https://github.com/dlcksghl159/realism-lab/tree/f30a157b93dbcb3d84b4659c82dd1b6d5879b9f4/studies/keepers/submissions/later) and [controls](https://github.com/dlcksghl159/realism-lab/tree/9601e95bf2b33af603222447ea0b8dce112b49e4/studies/keepers/submissions/controls).
