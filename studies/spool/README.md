# What makes a spool feel held?

[Keep hold of the label](https://dlcksghl159.github.io/realism-lab/spool/#en/3d/grip/turn) · [Follow the center](https://dlcksghl159.github.io/realism-lab/spool/#en/3d/center/turn) · [Look straight down](https://dlcksghl159.github.io/realism-lab/spool/#en/2d/center/turn) · [Controls and offline edition](../../web/spool/desk/)

A wooden spool sits on a brass ring. Lift it by the edge of its label and turn it without moving your hand. **Which part should stay still?**

![Detail of a spool held at the edge of the cap. Following the center lets the label slide away. Following the original grip keeps the two marks together until a stop gets in the way.](pin/contact.svg)

Try these three tests on the same table.

1. **Find the slip.** In the first link, alternate **Grip** and **Center**. The gold dot is a point on paper. The crosshair is where your hand stayed. In a 960 × 600 oblique view, following the center [puts them 44.40 px apart](pin/). The live number scales with your view. Go back to Grip and raise the spool to 20 mm. When the table stops the piece, the line shows the remaining error.
2. **Make a false landing.** Reset. Open **Controls & landing** and choose **Lower all the way**. Drag to the other ring, wait, then pull away. You could still move the spool after it looked seated. Try **Ease down to 3 mm** on that same path. Does the last movement tell you when the piece became available to pick up again?
3. **Try one more tap.** Drag a little way out, come back and release on the spool. Tap the empty ring. Repeat with an actual tap instead of the out-and-back drag. The second tap tells you which action the first one left behind.

With a keyboard, focus the table and press an arrow to choose a point. Space lifts it. Select the other ring with the left or right arrow. Hold Shift with an arrow to move the foot by 1 mm. Space sets it down and Escape cancels. Try a release at 6 mm from the center, then a fresh attempt at 7 mm. The first fits on this table. A drag keeps the actual landing offset. Tapping the destination places the foot at its center.

## The suggestion we kept hearing

Our [first guess](plan.md) was to let the spool lag a little. Three fresh AI readers working with [the existing skill](prior.md) all came back with a contact shadow. They had started with a wooden tap or an animated landing. All three had already searched for the shadow by name. We cannot tell how they would have changed their minds on a second look without the skill.

A separate search in drawing and physical performance also put the narrow contact shadow first. That gave us another reason to test one edit. The useful disagreement came from asking what a shadow could prove, what would happen during a turn and who could get as far as a landing.

| Where we looked | What to change or hold fixed | What we learned |
| --- | --- | --- |
| [A local point on a swinging bar](https://flipflogames.itch.io/t-bar-madness/devlog/1736281/t-bar-game-mechanic-breakdown) and [a card pivot](https://itch.io/blog/1325095/ui-physics-based-drag-drop-system-with-holographic-card-shaders-in-unity) | Preserve one chosen point as the object turns. Keep a case at the limit. | The [grip check](pin/) finds slip even with a stationary pointer. A rigid stop can make exact contact impossible. |
| [Kersten and colleagues on moving shadows](https://kerstenlab.psych.umn.edu/demos/shadows/) | Raise the shadow and leave the spool down. Compare a side view with a plan view. | In [the overhead drawing](paint/), two shadow changes alone can make the seated and lifted pictures **identical**. The oblique view exposes the foot. |
| [Ujitoko and colleagues on perceived weight](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1042188/full) | Separate the lift from the fall. Compare released and still held at the same apparent height. | We kept a [pull-away after a pause](settle/). Full descent matched the seated picture in 12 of 36 held frames in one comparison. We did not measure how heavy it felt. |
| [Accounts of reversals and incomplete transfers](grip/reading.md) | Follow the next action after letting go. | A [nine-pixel trip back](grip/) can start and end like a tap but leave a different selection. Missing the middle changes what the next tap does. |
| [Recorded pointing and dragging](paths/) and [swipes with a return](returns/) | Keep a tiny move beside a long one. Keep a loop beside a stationary touch. | 40,664 of 40,675 retained drags ended over 128 recorded units from their starts in one archive. A limit that works there can swallow the entire movement on a small piece. |
| [A mime exercise](https://resources.trinitycollege.com/hubfs/Learners-Drama/PDFs/TrinityOnline-Drama-Mime-LoRes.pdf#page=2) and [a coin transfer](https://tokyomagic.jp/labyrinth/kiga/coin-course-05.htm) | Hold the hand still. Inspect what happens before and after the prop changes hands. | The table can take the weight before the fingers finish. In [3,528 recorded lifts](fingers/), choosing the first or last finger to leave changes whether a 200 ms hold fits in a majority. |

## Three edits we would leave open

- **How much should it turn?** [A developer working with a spatula](https://nicorakku.hatenablog.com/entry/2022/04/10/011956) describes fixing its angle. A puzzle may need a constant facing. At zero lift and zero turn the same grip comparison loses much of its purpose. Keep the game's orientation rule.
- **How should it arrive?** A timed approach can keep moving when the hand stops. A distance-based approach can spend most of the lift in a single frame. On the [fast edge drop](settle/) all four approaches tied. The two 3 mm versions are candidates to show beside one another. The 3 mm reserve depends on this prop, camera and task.
- **What should sound and delay add?** A wooden landing sound and a little resistance remain plausible. We left the desk silent so a tap could not answer for the foot. On [two drops a quarter millimetre apart](lag/), easing the whole piece made both land at one setting and both miss at another. A playback can catch a changed drop. It cannot choose a favorite animation for a player.

## Use the pieces separately

[Input state](../../skills/realism-lab/scripts/pickup.mjs) · [Grip solver](../../skills/realism-lab/scripts/pin.mjs) · [Overhead art](../../web/spool/flat/) · [3D workshop](../../web/spool/volume/) · [Carry and placement](../../web/spool/desk/carry.mjs) · [Review guide](../../skills/realism-lab/references/selection.md)

The [first search](plan.md), [local baseline](prior.md) and [recovery question](recovery.md) preserve the order of work. Each linked study describes its own records, checks and limits. The desk uses original art and scripted examples. We have no player ratings of this desk.
