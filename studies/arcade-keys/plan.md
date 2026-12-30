# Before the replay

Two questions from [First route](../first-route/) guide one small game. This plan precedes the source search beyond that inventory and the implementation. No affected player or original production build is available here.

## What would change a decision?

**F02, English.** Can a player assign Launch next to movement, enter a smaller game, move and launch together, leave, then do it again? A changed prompt can coexist with a factory binding in the smaller game. A correctly delivered key can also get consumed by the wrong layer. Or there may be no event to consume. Keep the same scene, profile, movement, press order and prompt. Switch only the launch lookup between current and factory. Include an unchanged profile as a negative control. Record the incoming keys, owner, held direction at launch, result of each key and position on both sides of the door. A count alone can miss an exchange of two keys.

**F14, French.** Can the player move from the middle option to the next and confirm it once after a stray click? Compare default blank-space handling with a guard local to the game. Test the actual mouse press, release and click in order. Compare mouse movement alone and no pointer. Observe the visible choice, focused control, next destination and activation separately. Try the same trip in a menu and a conversation on keyboard and a sampled standard gamepad. Reject a change that also swallows a real button, stalls Tab, steals focus back from outside, accepts a held confirmation on a new screen or activates twice. If focus survives and the first direction still fails, inspect the input owner before extending the pointer guard.

## Hold these constant

- One local player, no deadlines, silent, no autonomous motion. Every action can be taken sequentially. A held direction records the overlap and moving by a single step remains possible. Keep the launch action reachable without an assigned letter via ordinary controls.
- Try a small cluster on the left of an English QWERTY keyboard. Retain another binding for the opposite side. Leave the layout and the player's comfortable reach open. A browser delivering keys cannot measure hand comfort or hardware rollover.
- Make experiments reversible and opt in. Allow a real click, Tab and Shift+Tab to recover even in a deliberately broken comparison. Never intercept keys on unrelated controls. Distinguish visible selection from the focus indicator.
- Compare a daytime enamel pier sign and a dusk beacon with a high contrast flare. Preserve the same horizon, boat and target. Choose by readability of the shot, position and next move at play size. Keep action labels as wrapping text outside the illustration.
- Use browser events for keyboard, pointer and touch, and inject sampled button states at the browser hardware boundary for the pad. Replay through the normal dispatchers. Log browser and injection limits. Check every visible control at 320 and 375 CSS pixels with a doubled root font.

## Keep something back

After the main comparisons, reverse the two input roles. Try a launch letter that also navigates a different layer. Enter while it is held. Require a new press. Try a held controller button across a loss of focus and use the keyboard to return. Then check a touch on the same blank space. Log changes these cases demand as follow-ups. A gap inside a menu may be a deliberate dismissal elsewhere. The correct action there can reverse the advice.

Keep the shortest distinguishing trace and the tempting false pass for each question. Count paired trials and record limits. Give a developer a concrete place to trace first and a reason to look elsewhere.
