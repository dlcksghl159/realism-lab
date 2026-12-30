**English** · [한국어](../ko/GUIDE.md) · [日本語](../ja/GUIDE.md) · [简体中文](../zh-Hans/GUIDE.md) · [繁體中文](../zh-Hant/GUIDE.md) · [Español](../es/GUIDE.md) · [Português (Brasil)](../pt-BR/GUIDE.md) · [Deutsch](../de/GUIDE.md) · [Français](../fr/GUIDE.md)

# What to check first in a game

[Install the skill](../../README.md#install) · [Game prompts](PROMPTS.md) · [Search all 90 prompts](https://dlcksghl159.github.io/realism-lab/prompts/) · [Realism Lab](../../README.md)

Pick one moment a player can repeat. Say what they need to see or do and what must stay the same. Keep the rules and art direction the creator chose. Replay one input at normal speed with the HUD visible, then change one thing.

[![At the same time the left bird holds a wing against its back and the right bird raises it above its head.](../../docs/reed/stills/flight-clock.webp)](https://dlcksghl159.github.io/realism-lab/reed/transfer.html#clock/81)

At frame 81 the two views use the same mesh, lens and light. The left side samples a 30 Hz import. The right reads the file times directly. Step back once and watch the edge of the wing against the head. [**Compare frame 81**](https://dlcksghl159.github.io/realism-lab/reed/transfer.html#clock/81)

<a id="contents"></a>

## Contents

[Choose a moment](#guide-start) · [Light, materials and depth](#guide-space) · [Camera and framing](#guide-camera) · [HUD, menus and controls](#guide-interface) · [Contact and motion](#guide-motion) · [Animation after import](#guide-transfer) · [Actions and feedback](#guide-feedback) · [What the player can know](#guide-signals) · [Decide whether to keep the change](#guide-verify)

Each bold link opens an English technical guide. The examples after each group are requests you can copy into your agent. The installed instructions are shared across languages. [SKILL.md](../../skills/realism-lab/SKILL.md)

<a id="guide-start"></a>

## Choose a moment

- <a id="check-polish"></a>**[Where players lose track of the action](../../skills/realism-lab/references/polish.md)**<br>
  Follow one action from the first cue to the result. Mark the first point where the player could lose track.

- <a id="check-direction"></a>**[Two styles both look good](../../skills/realism-lab/references/direction.md)**<br>
  Keep the same shot and HUD. Move at play speed and compare which detail draws the eye first.

- <a id="check-genres"></a>**[Genre conventions](../../skills/realism-lab/references/genres.md)**<br>
  List the information needed before the next decision. Hide one familiar indicator and see which clue disappears.

- <a id="check-build"></a>**[Scale and layout](../../skills/realism-lab/references/build.md)**<br>
  Block in a door, a step and the character at game scale. Walk the route before finishing the surfaces.

- <a id="check-play"></a>**[First playable action](../../skills/realism-lab/references/play.md)**<br>
  Let the player try, miss and retry using their own controls. Check the view on the second attempt.

- <a id="check-diagnosis"></a>**[Finding the cause](../../skills/realism-lab/references/diagnosis.md)**<br>
  Trace one press from the device to the screen or one asset from the file to a pixel. Find the first disagreement.

**Try a prompt** · [01 Polish one moment](PROMPTS.md#q-prototype) · [02 Find an art direction](PROMPTS.md#q-look) · [↑ Contents](#contents)

<a id="guide-space"></a>

## Light, materials and depth

- <a id="check-space"></a>**[Objects float](../../skills/realism-lab/references/space.md)**<br>
  Look along the floor. Measure the gap under the support before adjusting the shadow.

- <a id="check-surface"></a>**[Metal looks like plastic](../../skills/realism-lab/references/surface.md)**<br>
  Lock exposure and sweep a narrow light across the object. Check color, roughness and normals separately.

- <a id="check-mirror"></a>**[Reflections slide](../../skills/realism-lab/references/mirror.md)**<br>
  Track a post and its reflection as the camera moves sideways. Check where both meet the plane.

- <a id="check-environment"></a>**[Water and weather](../../skills/realism-lab/references/environment.md)**<br>
  Repeat a low shot with waves, mist and reflections switched on one at a time. Watch the far bank.

- <a id="check-pouring"></a>**[Liquid misses the cup](../../skills/realism-lab/references/pouring.md)**<br>
  Follow the lip and the first drop. Compare the release position and the landing point as the cup moves.

- <a id="check-layers"></a>**[Feathers or hair vanish](../../skills/realism-lab/references/layers.md)**<br>
  Hide the backing surface for one shot. Check whether it covers the tips or fills a real hole.

- <a id="check-geometry"></a>**[The silhouette pops](../../skills/realism-lab/references/geometry.md)**<br>
  Match two detail levels at their switch distance. Compare outer edges and one contact point in screen pixels.

- <a id="check-temporal"></a>**[Foliage sparkles](../../skills/realism-lab/references/temporal.md)**<br>
  Pan slowly and stop. Replay without frame history to separate a moving shimmer from a trail that lingers.

**Try a prompt** · [34 Metal looks like plastic](PROMPTS.md#q-surface) · [57 The water reflects the wrong thing](PROMPTS.md#q-water) · [↑ Contents](#contents)

<a id="guide-camera"></a>

## Camera and framing

- <a id="check-clarity"></a>**[The target disappears](../../skills/realism-lab/references/clarity.md)**<br>
  View the approach with the HUD on. Mark the first frame a foreground shape covers the target. On the narrowest display, what must be visible before committing and which small detail must survive a wider view?

- <a id="check-camera"></a>**[The camera goes through a wall](../../skills/realism-lab/references/camera.md)**<br>
  Follow a tight corner in both directions. Inspect the near plane and the camera’s return after the obstruction clears.

- <a id="check-optics"></a>**[Focus falls behind the subject](../../skills/realism-lab/references/optics.md)**<br>
  Freeze the subject and compare sharpness at the nearer eye and the background before changing blur strength.

- <a id="check-look"></a>**[Zoom changes aim](../../skills/realism-lab/references/look.md)**<br>
  Replay the same stick motion at two fields of view. Compare both the turn angle and the distance across the display.

- <a id="check-pixels"></a>**[Sprites jitter](../../skills/realism-lab/references/pixels.md)**<br>
  Follow a foot and a ledge through a slow pan. Check their relative position after final scaling.

- <a id="check-shutter"></a>**[The photo misses the moment](../../skills/realism-lab/references/shutter.md)**<br>
  Pair the saved image with the last completed draw, then delay the next draw. Check which pose the game evaluates.

**Try a prompt** · [25 A prop hides the player](PROMPTS.md#q-framing) · [38 Zoom breaks my aim](PROMPTS.md#q-aimzoom) · [↑ Contents](#contents)

<a id="guide-interface"></a>

## HUD, menus and controls

- <a id="check-hud"></a>**[A label disappears in sunlight](../../skills/realism-lab/references/hud.md)**<br>
  Test the brightest route at play size. Try a backing behind the text and check which nearby detail it hides.

- <a id="check-menus"></a>**[Focus gets trapped](../../skills/realism-lab/references/menus.md)**<br>
  Open a submenu, cancel and resume with one device. Check where focus returns if the old item is disabled.

- <a id="check-locale"></a>**[Text clips after translation](../../skills/realism-lab/references/locale.md)**<br>
  Try the longest label, a wide key name and larger type together. Open and close the menu at the smallest supported width.

- <a id="check-access"></a>**[An action is out of reach](../../skills/realism-lab/references/access.md)**<br>
  Complete the trip with one input method, including a mistake, a settings change and a return to play.

- <a id="check-controls"></a>**[A press acts twice](../../skills/realism-lab/references/controls.md)**<br>
  Log press and release across a pause or remap. Count accepted commands separately from feedback.

- <a id="check-selection"></a>**[A tap selects a neighbor](../../skills/realism-lab/references/selection.md)**<br>
  Tap the overlap, a gap and the edge during motion. Record candidate order and which action won.

- <a id="check-visible"></a>**[A hidden object gets picked](../../skills/realism-lab/references/visible.md)**<br>
  Compare the visible surface at the tap with the selected object ID. Check transparent edges and the camera pose at input.

**Try a prompt** · [30 I get stuck in a menu](PROMPTS.md#q-focus) · [74 Some labels get cut off](PROMPTS.md#q-large) · [↑ Contents](#contents)

<a id="guide-motion"></a>

## Contact and motion

- <a id="check-contact"></a>**[A landing feels soft](../../skills/realism-lab/references/contact.md)**<br>
  Line up first visible contact, collision and the start of the response. Check which arrives early or late.

- <a id="check-stride"></a>**[Feet slide on turns](../../skills/realism-lab/references/stride.md)**<br>
  Track a planted point relative to its support through a sudden reversal.

- <a id="check-platforms"></a>**[The platform runs away](../../skills/realism-lab/references/platforms.md)**<br>
  Compare the last supported frame and the first free one. Check how much motion the rider keeps on departure.

- <a id="check-animation"></a>**[The hand slips off a prop](../../skills/realism-lab/references/animation.md)**<br>
  Follow wrist, grip point and elbow on a fast reversal. Measure the gap before changing the pose.

- <a id="check-miniatures"></a>**[Wheels slide in a bend](../../skills/realism-lab/references/miniatures.md)**<br>
  Watch both axles in the tightest curve. Reverse over the same joint and compare the wheel travel with the rail.

- <a id="check-clearance"></a>**[Parts pass through each other](../../skills/realism-lab/references/clearance.md)**<br>
  Mark what must stay joined and what needs clearance. Inspect the path between the two end poses.

- <a id="check-markers"></a>**[A footstep goes missing](../../skills/realism-lab/references/markers.md)**<br>
  Skip across a cue in one update. Replay across a loop and count how many times it fires.

- <a id="check-release"></a>**[A splash follows the bird](../../skills/realism-lab/references/release.md)**<br>
  Track one droplet before and after release. Check its starting point and the velocity it inherits.

**Try a prompt** · [32 The feet skate in a turn](PROMPTS.md#q-gait) · [18 The wheels slide on a curve](PROMPTS.md#q-rails) · [↑ Contents](#contents)

<a id="guide-transfer"></a>

## Animation after import

- <a id="check-transfer"></a>**[The editor and game disagree](../../skills/realism-lab/references/transfer.md)**<br>
  Keep the source and import settings. Compare a named point at the same time in the same coordinate space.

- <a id="check-keys"></a>**[Key reduction breaks a joint](../../skills/realism-lab/references/keys.md)**<br>
  Compare full keys with the reduced clip between retained keys. Protect the moment of contact and test again.

- <a id="check-linear"></a>**[A turn is missing](../../skills/realism-lab/references/linear.md)**<br>
  Track a point away from the pivot throughout the rotation. Two matching end poses can hide a whole revolution.

- <a id="check-skin"></a>**[Skin drifts near a joint](../../skills/realism-lab/references/skin.md)**<br>
  Pick one vertex and follow its weights and bone transforms to the final world position.

- <a id="check-morphs"></a>**[A moving surface turns dark](../../skills/realism-lab/references/morphs.md)**<br>
  Compare positions and surface normals separately under a moving light. Look for the first direction that flips.

- <a id="check-carrier"></a>**[A wing folds the wrong way](../../skills/realism-lab/references/carrier.md)**<br>
  Move the rigid rotation to a parent node. Compare the remaining deformation at times between authored poses.

**Try a prompt** · [81 A moving surface turns black](PROMPTS.md#q-fold) · [54 The model folds on export](PROMPTS.md#q-carriers) · [↑ Contents](#contents)

<a id="guide-feedback"></a>

## Actions and feedback

- <a id="check-impact"></a>**[A fast swing misses](../../skills/realism-lab/references/impact.md)**<br>
  Draw the path between updates and test a near hit and a near miss at different heights.

- <a id="check-strike"></a>**[One hit counts twice](../../skills/realism-lab/references/strike.md)**<br>
  Follow one attack and target through entry, sustained overlap and exit. Log which event consumes the hit.

- <a id="check-feedback"></a>**[The screen reacts too late](../../skills/realism-lab/references/feedback.md)**<br>
  Align the accepted action, first visible response, sound and vibration on one timeline. Repeat with sound off.

- <a id="check-teaching"></a>**[A hint does not stick](../../skills/realism-lab/references/teaching.md)**<br>
  Let someone retry without the prompt. Check whether the world still shows what to do.

- <a id="check-levels"></a>**[The next turn arrives too soon](../../skills/realism-lab/references/levels.md)**<br>
  Approach a landmark from both directions. Measure time from first sight to the last chance to act.

- <a id="check-variety"></a>**[Different rooms feel the same](../../skills/realism-lab/references/variety.md)**<br>
  Compare which routes and choices actually changed across seeds. Keep one pair that only looks different.

**Try a prompt** · [85 A fast swing misses](PROMPTS.md#q-swing) · [20 Two warnings cover each other](PROMPTS.md#q-interrupt) · [↑ Contents](#contents)

<a id="guide-signals"></a>

## What the player can know

- <a id="check-detection"></a>**[A guard sees through a wall](../../skills/realism-lab/references/detection.md)**<br>
  Replay at the corner and draw the tested sight lines. Check which points were actually visible.

- <a id="check-hearing"></a>**[Sound points the wrong way](../../skills/realism-lab/references/hearing.md)**<br>
  Walk past an open and a closed door. Compare the cue, caption and route the sound could take.

- <a id="check-actors"></a>**[An alert persists after hiding](../../skills/realism-lab/references/actors.md)**<br>
  Mark the last observation and the first alert. Check which stored fact still drives the response.

- <a id="check-path"></a>**[A companion doubles back](../../skills/realism-lab/references/path.md)**<br>
  Move the target during a route request. Check whether an older route replaces a newer one.

- <a id="check-economy"></a>**[Two offers look alike](../../skills/realism-lab/references/economy.md)**<br>
  Show both costs and what each leaves available. Ask what a player could know before committing.

- <a id="check-inventory"></a>**[Crafting hides a cost](../../skills/realism-lab/references/inventory.md)**<br>
  Follow one item from preview to receipt. Compare the next available action with the displayed balance.

- <a id="check-history"></a>**[Undo leaves an old result](../../skills/realism-lab/references/history.md)**<br>
  Undo during the animation. Reload once before the save finishes and once after. Compare the screen with the last confirmed state.

- <a id="check-stories"></a>**[A past choice is forgotten](../../skills/realism-lab/references/stories.md)**<br>
  Trace the original choice through a save and return visit. Compare the recalled detail with what was actually recorded.

**Try a prompt** · [64 I get caught behind cover](PROMPTS.md#q-suspicion) · [17 Undo repeats a reward](PROMPTS.md#q-undo) · [↑ Contents](#contents)

<a id="guide-verify"></a>

## Decide whether to keep the change

- <a id="check-playtest"></a>**[A test with a player](../../skills/realism-lab/references/playtest.md)**<br>
  Compare a success and a failure in the same encounter. Ask what the player saw before explaining the intended cue.

- <a id="check-replay"></a>**[A replay diverges](../../skills/realism-lab/references/replay.md)**<br>
  Keep the starting state, input times and seed. Compare the first different state before comparing the final score.

- <a id="check-evidence"></a>**[The frame rate drops](../../skills/realism-lab/references/evidence.md)**<br>
  Record frame intervals around the action on the target device. Separate the first run from the repeat.

- <a id="check-findings"></a>**[A result from another project](../../skills/realism-lab/references/findings.md)**<br>
  Write down which camera, asset, device or timing differs. Use the published result to choose a test in this scene.

- <a id="check-scouting"></a>**[Choosing the next study](../../skills/realism-lab/references/scouting.md)**<br>
  Name a decision the evidence could change. Search for the same action in different words, then read a result the first search missed. Would you run a different test?

- <a id="check-visits"></a>**[Which replay should we watch?](../../skills/realism-lab/references/visits.md)**<br>
  Rank places by mistakes, by sessions with a mistake and by mistakes per visit. If different places lead, decide what one change could reach.

- <a id="check-tools"></a>**[A measurement needs a tool](../../skills/realism-lab/references/tools.md)**<br>
  Start with a known case and one deliberate fault. Check that the tool catches the fault before relying on the reading.

**Try a prompt** · [60 A cheaper effect is still slow](PROMPTS.md#q-cost) · [59 Moving objects leave trails](PROMPTS.md#q-history) · [↑ Contents](#contents)

---

When you report a change, give the steps to repeat it, a matched before and after, a case where it helped less and the cost on the device you used. Undo the experiment if it makes the important action harder to read.

Keep player observations separate from measurements. A replay shows when the cue appeared. Ask a player what they noticed and what they did next.
