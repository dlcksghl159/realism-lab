# Would the near lantern slow aim?

Two lanterns line up across a canal. The player wants to light the far one. Should the game slow the reticle as soon as it crosses the near one?

**Try a short sweep and a long sweep before you tune the brake.** A rule based on recent step length flagged about 43% of crossings of an intervening object on long approaches and 94% on short ones. It caught about the same share of slips at the actual goal in both layouts.

![Lantern sketch and chart. The short-step rule flagged 77.4% of goal slips and 42.9% of added-object entries on long sweeps, compared with 79.1% and 93.9% on short sweeps. Direction scatter flagged every sampled entry.](lanterns.svg)

The lanterns illustrate a game idea. The people in [Wen and colleagues’ benchmark](https://github.com/ntu-hci-lab/PartyAssist/tree/e759566c46ef9db3549aad2b732bf1b010bf9677) used the left stick to move a cursor into a circle and pressed a button. We drew an extra circle halfway along each route, first to one side and then to the other in separate replays. **Nobody saw those extra circles.** We can count where a brake would switch on. We cannot say how it would feel or which object someone would choose in a real scene.

## A review with two rough props

1. Put a selectable object across the route to a second one. Try a long approach, then bring the pair closer to the starting point. Keep the objects the same apparent size. Reverse the order for the next player.
2. Ask for the far object, a deliberate switch back to the near one, then a stop on either. Try with assistance off and on. Mark the moment assistance starts, the object it acts on and when it lets go. Watch for a hesitation at the near object and a slip past the intended one.
3. Check that the reticle, object name and available sound or vibration cues agree on what is selected. Give a separate cue when the action succeeds. Ask which object the player thought they had before showing the marks.

In **2D**, check the actual reticle path. If the character faces the stick directly, inspect the turn across both objects. In **3D**, repeat with the camera turning and one object passing behind cover. Try looking for the next landing without aiming at either object. A game that uses the same stick for both jobs might reserve the brake for an explicit aim mode. Keep its strength adjustable and let the player turn it off. [Practice and accessibility sources](search.md) offer other ways to make selection clear.

## What happened to our first idea?

We expected that a change of direction might signal a player struggling to settle. We looked at the last eight cursor steps on first entry. A slip meant that the cursor then went at least a quarter of the target radius beyond the edge on its first trip out.

On [32 people used to set the thresholds](calibration.md), 26 of 61 slips had zero direction scatter at entry. Many paths were still straight. A positive threshold could catch at most 35 slips. To keep the four in five we had budgeted for, the rule had to flag every entry. We kept it that way.

We then tested **48 new people approaching from five new directions**. The short-step rule uses the recent mean distance per update. The slowing rule compares the latest two steps with the earlier ones. Its saved threshold allows a flag even when the steps get a little longer. Both rules had the same calibration budget.

| When the rule would flag | Goal slips caught | Added objects flagged on entry | Clean arrivals flagged |
| --- | --- | --- | --- |
| Every entry | 105 of 105 | 1,243 of 1,243 | 797 of 797 |
| Direction scatter | 105 of 105 | 1,243 of 1,243 | 797 of 797 |
| Short steps | 82 of 105 | 898 of 1,243 | 541 of 797 |
| Slowing down | 92 of 105 | 1,023 of 1,243 | 716 of 797 |

Direction scatter failed our [planned test](before.md). The short-step rule missed 23 slips and still flagged most intervening objects. Its change across distances showed up at both target sizes in a [follow-up breakdown](results.md#does-the-pattern-hold-at-both-sizes). Everyone did the longer movements first. Distance, practice and fatigue are hard to separate.

**Keep the two layouts in your review.** These measurements give you a way to look for an unwanted slowdown. They cannot set a sensitivity value for a different stick, a moving camera or a particular player.

[Complete results and reproduction](results.md) · [Calibration](calibration.md) · [Sources and credit](search.md#the-public-record) · [Original plan](before.md)
