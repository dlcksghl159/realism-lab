# Let the player finish the whole trip

[Play Yuja House with one switch](https://dlcksghl159.github.io/realism-lab/tea/?scan&still) · [Test record](https://github.com/dlcksghl159/realism-lab/blob/main/studies/tea/switch.md) · [Controls](controls.md) · [Menus](menus.md) · [Captions and sound](hearing.md)

Take an actual task, including how to find the game, change options, start, make a mistake, recover, save and return. Record **which step fails, for whom, under which conditions**. One required gesture on a later screen can defeat a good preset.

| Signal from the player | Try a change | Break it deliberately |
| --- | --- | --- |
| “I know the move. I can't do those two things together.” | Make each action remappable. Offer one press for a chord, a toggle for a hold, an automatic option for rapid taps and separate sensitivities. | Change menus while pressed. Swap hands. Disconnect, reconnect with the input down and reload the profile. |
| “I can't tell where I am.” | Give focus a high contrast perimeter independent of selection. Name the current surface, the action, its state and the result. Add an orientation cue the player controls. | Start in a scrolled list, reverse direction under a sticky header, remove the control that opened it and return. |
| “The word is there but I can't read it.” | Offer text scaling and a stable backing. Adapt layout and line breaks. Allow a plain face. Preserve critical numbers and action names. | Load the longest translation on the brightest frame with a fallback font. Try increased spacing, zoom and a different viewing distance. |
| “I heard the alert but can't tell what happened.” | Keep a readable log with speaker, direction or source, separate audio controls and a non-audio cue for important events. | Mute each bus. Try mono. Overlap two speakers, close the map and replay from a checkpoint. |
| “The camera is making it hard to play.” | Expose shake, bob, travel, auto-centering and field of view where applicable. Give a stable alternative for moving UI. | Suppress motion partway through a reward. Verify payment, dialogue, aiming and the next available action. |
| “I lost my place.” | Keep the current intention, pending costs, last committed action and a return path visible on resume. Offer training and adjustable pace. | Interrupt after selecting but before paying. Return by a different input. Ask what happened and what remains. |

Start with the player's own device, posture and sustained reach. Ask before moving equipment. Invite disabled players early, compensate their time and allow breaks. [A Korean rehabilitation team's account of adapting controls](https://www.gamegeneration.or.kr/article/d3b918b8-30ee-4ffb-8e43-dc15391b82e5) and [a player's account of switch placement in Japan](https://www.4gamer.net/games/999/G999905/20241209037/) offer different starting points. A developer holding a controller in one hand can find a broken path. That exercise cannot describe another person's fatigue, preferences or ability.

## See the whole row

If the player must compare several objects at a glance, try the task before pointing at any of them. Use an independent shape, count or text cue for the local state. Preserve the rest of the art. Offer the same information without a precise hover. Include the selected, unavailable and partly covered cases.

Open [Berry Hill](../scripts/rowan.html#en/gray). Find all the ripe bushes in one pass. Change Color to Star. Select one, raise Leaf cover and reduce Image size. Can the player tell which one they chose **and** which are ripe? Try Read the row and the numbered buttons. If the positions become ambiguous, [give both marks space at the delivery size](pixels.md#keep-two-messages-on-one-object). Ask players to show what they understood. A gray copy only tests the information left after one conversion.

## When one stick does two jobs

Try a tap to toggle between walking and aiming. While walking forward, tap Aim, sweep through diagonals without centering and tap back. Record the first accepted movement, peak camera excursion and whether a marker ever leaves the frame. A final angle of zero can hide a large detour.

Compare immediate reuse of the held direction with waiting for the **whole stick** to center. Show the waiting state. If centering is difficult, offer a way to resume deliberately. Allowing each axis back independently can distort a circular sweep. [Trace the first command](https://github.com/dlcksghl159/realism-lab/blob/main/studies/owners/field.md) and check the assignment again after a reconnect.

## When a single button is available

Automatic scanning moves a highlight through available commands. The player activates the highlighted command. Keep native semantic buttons, manual navigation and a choice of pace. Some people already use a system scanner. Start the in-game scanner only on request and test that the two systems do not both select. [Android Switch Access settings](https://support.google.com/accessibility/android/answer/6301497?hl=en) give examples of separate controls for first-item time, scan speed and repeated presses.

1. Draw the smallest complete set of actions. Exclude decorative items and unreachable controls. Provide an accessible explanation for unavailable choices. Make Back reachable with that same switch. Keep a direct route to turn the mode on again.
2. Identity must include the current context. A button called `primary` may mean Skip, Undo or Next. Rebuild the list on a mode change. Give the first item a fresh interval and enough time to orient. Reserve a brief neutral period after changes so an attempted skip cannot accept a new choice.
3. Select once on the intended edge. Hold until all corresponding sources return to neutral. Ignore OS repeat and duplicate native clicks. Discard the old target on interruption. At reconnection observe the actual device state before accepting a fresh edge.
4. A missed selection costs nearly a lap in a simple loop. Time this, plus error recovery and fatigue. Put frequent safe actions close to the start. Split long lists when the saved travel outweighs entering, scanning and leaving a group. Provide a way to adjust timing without racing a disappearing prompt.
5. Separate reach from strategy. A one-input route can still require the player to decide which ingredient to save. A hint alters the available information. Check each change separately.

### Try the clock

`scripts/scan.mjs` has no DOM dependency. A frame takes a string identifying the surface, an ordered array of unique action IDs, foreground seconds since the last frame and an optional preferred first command. Display a selectable target only when `ready` is true. Do not use a timer to purchase an item.

```js
import { scanner } from './scripts/scan.mjs'
const scan = scanner({period: 2, grace: 0.35})
const actions = ['back', 'tea', 'book']
const frame = t => scan.frame('order-3', actions, t)
console.assert(frame(0).ready === false)
console.assert(frame(0.4).target === 'back')
console.assert(frame(2).target === 'tea')
console.assert(scan.down('space') === 'tea')
console.assert(scan.down('space') === null)
console.assert(frame(6).held)
scan.up('space')
console.assert(scan.frame('receipt-3', ['undo', 'next'], 6).ready === false)
console.assert(scan.frame('receipt-3', ['undo', 'next'], 0.4).target === 'undo')
```

Call `frame` before a press and verify that the previously drawn command still exists, is enabled and refers to the same object. Dispatch only the ID returned by `down`. Pair it with `up` even after a rejected press. Call `suspend` on loss of the device or surface. The host owns physical edge detection, presentation, action validation, typed input and save data. One update advances at most one position even after a long stall. A slow update therefore lengthens a lap. [Browser host example](https://github.com/dlcksghl159/realism-lab/blob/main/web/tea/switch.js)

### When a scan is too slow

For an action game, let an entire lap elapse while the player needs a guard or a dodge. If the deadline expires, test a different control model. A command wheel can stop the simulation, an automatic guard can be paired with manual positioning, or one context action can expose a predictable next move. Record which decisions survive. In shared real time, pausing one client's UI cannot pause the match. Consider a separate ruleset, a supported role or a training space. Share exactly which modes each feature covers. [Medeiros and Coutinho's one-switch game study](https://www.sbgames.org/sbgames2015/anaispdf/computacao-short/147604.pdf)

## Move from the item to its description

Try the player's magnification and pointer size. Keep the item selected, move the magnified view to its last line and reach the next control. Log the system pointer and any virtual game cursor separately. Check which one moves the view and which one receives the next press. A large cursor can obscure a number even when the number fits inside the crop.

Try crossing a neighboring item and approaching from below. In [a small inventory](https://github.com/dlcksghl159/realism-lab/tree/main/studies/inspect/), the earliest clear view trapped one cursor. Both could finish from a later view. If you let players pin a card, preserve its identity and check any changing value again before acting. Try a second item, cancel and return focus.

## Keep reading under the player's control

Hold the viewport constant and change one of font scale, line height, letter spacing, word spacing or paragraph spacing. Then combine them. A card can keep the same bounding box while its middle row has zero height. For each visible line check that the text itself fits, the next sibling begins below it and every action remains reachable. Reflow to a scrolling layout before reducing text size. Allow a manual choice when automatic checks miss a local style or custom font.

After reflow, directional or switch navigation can jump over the information between two buttons. Stop in the middle of the longest paragraph. Check whether a reader can remain there, advance by an amount smaller than the unobscured viewport and return to the controls without committing a choice. Subtract sticky headers and footers from the amount available to read. In [the expanded tea receipt](https://dlcksghl159.github.io/realism-lab/tea/?day=4&read&scan&still) open the book and try Read at my pace in a short window.

## Reach the same control from both sides

During a magnified playthrough, pause the pointer on the same object after arriving from each direction. Check both the ID and quantity, or the equivalent pair needed for the next decision. Compare the visible display with the captured frame. A device screenshot can omit the magnifier. Ask whether it follows system focus, a physical pointer, a software reticle, or none of them. Try leaving the selection in place while panning. Verify that panning cannot buy, fire or dismiss anything.

If the detail falls outside the display, [compare the returned crops](hud.md#fit-the-return-trip). When a control fails to arrive at all, [schedule the intended inputs independently](controls.md#when-no-event-arrives).

## Preserve meaning across inputs

Check that the visible words are present in the accessible name. Keep a speech command stable when a stock count changes. Offer a switch to disable single-character shortcuts. Never consume letters while typing. Announce the outcome once without stealing focus. Avoid reading a changing progress number every frame. Restore focus to the live invoker or the next logical control. Include a way out of full-screen tools. [Label in name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) · [Character shortcuts](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) · [Game UI navigation](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)

A menu that works with a keyboard can still fail under narration. Compare the visual inventory with what a listener can recover in order, including stock, costs, requirements and status. Test native widgets with the system tools on each shipping platform. Mark which tests involved real players and assistive technology, which used simulation and which remain open. [Plan a session](playtest.md) · [Measure label backgrounds](hud.md) · [Reduce visual distractions](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)

## Give the player a way to inspect the next sign

Try a main route with two optional exits. The nearest sign may be a counter the player already knows about. Verify the intended alternatives at the last reversible position. Repeat after an empty detour and with a second floor. Check the order of the announcements as well as the words. [Try the mail chute task](hearing.md#hear-the-other-destination).

## Return to a spoken control

Select a gauge, move away, change its reading and return. Delay the first reply until the second has started. Match object ID, focus visit, value revision and request before accepting a response. Recheck queued speech at playback and invalidate obsolete work when the panel closes. A valid request to repeat identical words should still play. Test a screen reader and the game voice together for duplicate announcements.

Interrupt each localized label before, during and after the word that distinguishes it from nearby alternatives. Record which objects and readings still fit the audible prefix. Check the actual voice, speaking rate, headphones and interruption policy with listeners. An event log can reject a stale response. Only listening can tell you whether the current words are clear. [Compare visits and interrupted labels](https://github.com/dlcksghl159/realism-lab/tree/main/studies/horizon/access/).
