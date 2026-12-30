# One cue, one chance

[Copy a blank tally](../../skills/realism-lab/scripts/first_try.tsv) · [Read the example](README.md) · [Check what the game offered](../../skills/realism-lab/references/playtest.md#measure-the-opportunity)

This sheet is for an existing interaction with a command, a closing time and a reason to let some opportunities pass. For a game that never asks the player to wait, choose a real competing action and adapt the tally before using it.

## Before seeing a result

| Fill one panel for one configuration | Your choices |
| --- | --- |
| Decision and first encounter that counts | |
| A and B, changing one cue property | |
| Display, view, input route, existing supports | |
| Route, speed, background, interval and fraction of matches | |
| Opening, closing, equality rule and end of observation | |
| Expected action on a match and expected restraint on a nonmatch | |
| Consequence that proves commitment, including any automatic pickup | |
| Stop rule for the comparison and reason to revisit the choice | |

**Choose the history in advance.** For a first-use comparison, allocate one starting version per independent first encounter. Randomize A or B within the same configuration and parcel type. Give everyone an equivalent way to learn the input on an unrelated object. Keep the target mark and route new. Make the first parcel a match for some starts and a nonmatch for others. Someone who has seen a nonmatch already knows something about the task. Do not count their next match as another first exposure.

Use AA and BB for returns to the same version. AB and BA diagnose switching. Balance order when appropriate and keep the rows separate. An exact replay can reveal memory of an answer. For transfer use comparable new content and distribute both routes across both versions. If only the development team is available, use its repeats to check rendering and inputs. Leave first-time understanding open.

## Check one complete opportunity

1. **Replay the rule.** Try a single press before, on and after closing, then no press. Check whether a buffered action, automatic collection or a previous hold can produce the same result. Use [paired command probes](../../skills/realism-lab/references/playtest.md#should-this-prompt-still-be-on-screen) to isolate a new action. The tally below assumes at most one effective commitment per opportunity.
2. **Check the picture.** In 2D move the seal between a scrolling sprite and the fixed ticket. In 3D project the parcel anchor into the same overlay and compare it with the fixed ticket. Match the rendered size, shape, backing, onset and input binding. Check a turn for clipping, occlusion and one-frame lag. Keep the rule, trajectory, other cues and camera path fixed. Use a fresh panel for a different view or control route.
3. **Trace the actual chain.** Mark the rule opening, first presented cue, physical input if available, mapped command, authoritative decision and visible result. Identify clocks and uncertainty. A frame submission cannot date visible onset. Keep a missed rendering opportunity in the assigned count. If the deadline outcome itself is ambiguous, mark it unknown. Do not infer slow reading from late input handling.
4. **Separate recognition from action.** In an agreed playtest keep the person's chosen equipment, language and access settings. Give a neutral goal such as “Collect the parcel on your ticket.” Save questions until after the timed attempt. Ask which seal appeared, what they meant to do and what signaled the result before replaying it. Respect stops. Keep any support or recovery issue separate from the original outcome.

## Fill a private copy of the tally

Use aggregate counts only. No names, device identifiers, diagnoses, recordings or free text belong in the file. Keep one copy per panel outside the repository. A tally cannot verify who tried a version first or whether the groups were comparable.

| Column | Entry |
| --- | --- |
| `history` | A or B for all first assignments. AA, BB, AB or BA for the second assignment only. Last letter is current. |
| `parcel` | `match` if Collect is wanted, `other` if it is unwanted. Classify the current event by the game state. |
| `assigned` | All assigned opportunities in this row, including ones without a command or resolved result. |
| `accepted` | Collect took effect before closing. For `other` this is an error. |
| `late` | No timely commitment. The command arrived too late during the observation interval. |
| `silent` | Complete observation with no command. A quiet nonmatch alone does not establish recognition. |
| `unknown` | Outcome unobserved, for example after interruption. Never convert an observed timeout to an unknown. |

Each assignment has exactly one outcome. Leave unused rows at zero. Count a missing assigned follow-up as unknown if its parcel type was fixed. Record a different follow-up rate before comparing return visits. If a route also permits wrong buttons, rejected in-window commands or reversals, add those outcomes separately and revise the reader. Do not force them into silence.

```sh
python -S skills/realism-lab/scripts/first_try.py path/to/private-panel.tsv
```

**Read each pair separately.** The [reader](../../skills/realism-lab/scripts/first_try.py) gives the range from accepted divided by assigned to (accepted + unknown) divided by assigned. For B minus A, subtract the highest possible A rate from the lowest B rate and vice versa. It never pools first and second encounters. A range that crosses zero leaves the direction unresolved. Even a point value says nothing about sampling uncertainty.

Advance a layout for a closer look when it catches more matches without taking more nonmatches on the relevant route. Check the other active tasks and the least supported configuration. If one path improved and another became unusable, keep both observations and trace that failure. A tally alone cannot establish accessibility, preference or a cause.
