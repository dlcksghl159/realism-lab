# Art direction at play distance

Pick one moment the player will remember. Name the feeling, what changes in the scene and what the player must see to act. Keep the game's existing visual identity. When starting from scratch, try two ways to deliver the moment before investing in a full environment.

## Set a visual rule

Gather a few lawful references with distinct jobs. One can supply the proportions of a workshop, another the direction of light and a third the handling of a worn edge. Note distance, lens clues and where you are guessing. Study motion for a moving cue. Design original assets from those observations. Retain source and license details for anything used in the build.

Write down a small set of decisions the team can repeat.

| Property | Example for a sunlit railway | Example for a night courier |
| --- | --- | --- |
| First read | The engine enters the curve | The cat leaves the roof |
| Next read | The empty siding and cargo order | The lip of the next roof and the mailbox |
| Shape | Repeated arches broken by the tall smokestack | Horizontal eaves broken by an upright post |
| Light and color | Warm directional light across cool painted metal | A dark roof line against a peach horizon |
| Surface | Smooth enamel, rough ballast, grease near moving joints | Broad color steps and small pools of window light |
| Motion | Rods carry the rhythm. Steam trails behind the engine. | Ears and scarf carry the arc. Windows stay still. |
| UI | Use the same cargo marks in the order, on the wagon and in the preview. | Echo the envelope on the mailbox and delivery tally. |

Make the choices specific to **this** game. A quiet horror game might combine low contrast with one identifiable movement. A bright management game might use dense information and let spacing, alignment and persistent selection show what can change. Test the style where it is most vulnerable.

## Compose the view before adding detail

1. Capture the moment before an action, its peak and the first readable result. Use the field of view, crop and HUD the player will get. For a free camera, include the reverse trip and a less flattering angle.
2. At thumbnail size, trace the largest masses and the gap between the subject and its nearest competitor. Try a shifted light, moved prop or different stance. Keep the player in the same place for a comparison. Check for accidental tangencies along a weapon, roof or turn.
3. Look at grayscale and a softened view separately. Do the big shapes still explain the space? Did a bright sign take over? A cue meant to rely on color may disappear here. Add another signal for a required action. Verify it at the delivered size in color.
4. Put the most contrast, distinctive outline or change of motion where the eye should move **next**. Let detail accumulate around a cause, such as a latch, a leak or a wheel path. Try quieting a rival before adding a new glow. Keep important secondary actions discoverable.
5. Run the route under motion, exposure changes, level of detail transitions and the smallest target display. Check how long the cue survives with smoke, labels and a second character. Use [scene readability](clarity.md) for marked edges and [motion stability](temporal.md) for disappearing detail.

A thumbnail is a diagnostic. A grayscale view does not simulate a particular visual impairment. Neither tells you where a person looked. Use the full view for the decision.

## Compare screenshots offline

Open [Frame Check](../scripts/frame.html) in a browser directly from the installed skill. It is a single file with an embedded example and no network dependencies. Choose one or two still screenshots together. Use opaque SDR PNGs with the same dimensions, camera and settings for a matched pair. Files stay in this tab.

1. Pick A and sample the interior of a stroke. Pick B and sample the surface it crosses. Use the magnifier or enter the source coordinates. Toggle between the two images. A point can land on a different object after motion or a layout change.
2. Check full color before using grayscale, four tones or blur to examine value groups. Half size uses linear box filtering. Move the grid by a pixel. Watch for two points collapsing to one sample. In very small art an outline can disappear this way.
3. Save the JSON if useful. It records the points, ratios and transform for one selected frame. The source is the browser's 8-bit sRGB raster. The view is the filtered raster before page scaling. The tool rounds the displayed ratio to two decimals. Use the unrounded values for comparisons.

Try the sample envelope at (211, 76) and (212, 76). Turning on one pixel of dark ink changes the pair from 1.58 to 15.55. Halving the image at grid (0, 0) leaves 4.83. At (1, 0) the samples share a pixel. Verify [text across the whole background](hud.md#check-the-background-under-the-letters) and test recognition in motion before deciding.

## Find one characteristic detail

- **Naturalistic 3D.** Put a known object next to a measured opening. Check its size, weight, contact and shadow under a moving light. Vary the width of a highlight with the surface finish. Give a repair a reason to be there. Try the same asset on an overcast day. See [scale](space.md), [materials](surface.md), [water and weather](environment.md) and [scene construction](build.md).
- **Stylized 3D.** Test the silhouette at a turn, establish shadow and lit color families and decide which edges deserve a rim. Try a rigid pose and a moving one with the texture removed. If a distant weapon swap matters, carry it in the shoulder line and timing too.
- **Drawn and pixel art.** Set the drawing grid, line weight, value groups and animation cadence together. Attach accessories to a common pose. Check a one-pixel feature against the background during a pan and a reversal. Recheck [the camera grid](pixels.md) on a small screen.
- **Effects.** Sketch anticipation, direction, contact and decay. Budget a quiet patch for the cue that follows. Test a missed action with the same trail. Trigger several simultaneously, reduce particles and disable shake. Verify [which cue remains](feedback.md).

## Keep interface and world in the same game

Build one real screen around a frequent action. Place the object, decision, consequence and exit in reading order. Borrow a shape or material from the world for the frame or divider. Keep the glyphs crisp. An ornate in-world sign can share its motif with a plain route label. A visual theme must survive a larger font and a different writing system.

- Set a hierarchy for the next action, ongoing state, optional detail and history. Keep the most urgent warning near the action when it helps. Compare with the same warning at the margin. Check the player's view beneath both.
- Define default, focus, pressed, selected, unavailable, pending, success and error states where needed. Pair color with a change in shape, position, label or texture. Keep focus visible over a selected item. Show why an action is unavailable.
- Use actual names, long numbers, missing icons, fallback fonts, translation and controller bindings. Inspect digits in motion. Test a high-detail background and a bright effect passing beneath [the text](hud.md).
- Move through the screen with one device at a time. Open and close a second layer, unplug a controller and return after a resize. Restore the same selection. Check [menu behavior](menus.md) and [control prompts](controls.md).

## Decide between directions

Pick one prediction for each version. For instance, warm window lights might make a street feel welcoming. They might also look like a row of pickups. Test both claims.

1. Show the clean view without pointing at the change. Ask what someone would do next. Let them play. Record the first action, hesitation and recovery. Ask about mood and preference separately.
2. Vary the order between people. If the first run teaches the route, compare equivalent unfamiliar scenes. Keep results from people separate from machine measurements.
3. Keep the version that serves the intended decision and mood within the frame budget. Save a representative frame, a motion example and a counterexample for the next artist. State the remaining uncertainty.

For a solo review, describe the visible evidence and which judgments still need a player. Try `python scripts/notes.py "art direction"` in the skill folder. The [offline notes](field-notes.jsonl) include gesture studies (p660), HUD priority (p662), menu hierarchy (p665), architecture (p667) and translating material scale (p670).
