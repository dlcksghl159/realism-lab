# Teach a decision

Use this guide for the first playable minute, a new mechanic, a returning player or an assist. Begin with the outcome the player wants. Decide what they need to **notice**, what they can **try** and what the game will **show back**. Keep the first failure inexpensive.

## Build three attempts

| Attempt | Example in a platformer | Example in a tactics game |
| --- | --- | --- |
| Notice one relationship | A platform rises each time you land on its switch. Put the first switch on solid ground in sight of the lift. | Preview how moving one unit changes a neighbour's cover. Give the first move an undo. |
| Choose when to use it | Add a low-risk gap. Make the start and destination visible together. Let the player call the lift back. | Let the player pick between cover and a clear shot. Show the change before confirming. |
| Recognize it elsewhere | Move the switch to the far side. Keep its silhouette, sound and response. Make help available on request. | Move the threat to a flank. Preserve the same preview and let the player turn guidance back on. |

Use the mechanic the game ships. A [practice space](https://gameaccessibilityguidelines.com/include-a-means-of-practicing-without-failure-such-as-a-practice-level-or-sandbox-mode/) can remove the loss condition, shorten the walk back and repeat one situation. Keep the units, actual bindings, action ownership and response intact. Explain what the mode changes. For a freely explorable area, offer an exit from the first attempt.

- A gate can reveal whether the action works. Check alternate solutions, new control schemes, assists and the path back. The [level design examples](https://www.gamedeveloper.com/design/methods-of-creating-invisible-tutorials) are a starting point. Clearing a gate once may be luck.
- Vary one condition before combining mechanics. [Celia Hodent's onboarding discussion](https://celiahodent.com/gamers-brain-ux-onboarding/) connects practice to changes of context. For a familiar interaction try no explanation first. [Andersen and colleagues](https://grail.cs.washington.edu/wp-content/uploads/2015/08/andersen2012tio.pdf) found different engagement effects across three games of different complexity.
- Preserve discovery in a puzzle. Make the first hint point to an observation, the second expose a relationship, the third offer an action. Ask before revealing the solution. Keep an explicit way to request or dismiss help. In [Wauck and Fu's spatial puzzle work](https://www.sift.net/sites/default/files/publications/wauck_iui2017hints.pdf), perceived helpfulness and a change in behaviour could diverge. Check both.

## Put the hint in the right place

Keep one authoritative objective, target and command ID. Resolve the label from the live [binding](controls.md). Keep related signs close to the event and outside the player's important sight lines. A persistent control legend can show all bindings. An invitation to act has a shorter life.

| State | What a player might see | Test |
| --- | --- | --- |
| Threat or opportunity | The blade rises. The caption reads “Overhead”. | Can the player distinguish two moves muted, with effects reduced? |
| A useful action is available | Show “Step” and the current binding. | [Probe every boundary](playtest.md#should-this-prompt-still-be-on-screen), including movement towards a wall. |
| An input was accepted | Remove the invitation. Show that the step started or a press is queued. | Cancel, interrupt, hold a button and release. Separate receipt from success. |
| The attempt resolves | “Clear”, “Too far” or a confirmed point. | Explain only what the game knows. A short swing and a late press need different feedback. |
| The lesson returns | Repeat the opportunity on a changed route. | Try without button hints, then restore them. Preserve captions and access preferences. |

Avoid teaching one solution by accident. A player might complete the task via a teammate, a second input device or a physics interaction. Record the objective and evidence for the specific skill separately. For a branching story or non-repeatable reward, create a local rehearsal with a separate outcome.

## Give the player time

- Offer a way to pause, replay a lesson and change settings where the problem occurs. Let the player slow the encounter, extend a window, hold an action or remove a timing demand if appropriate. A [speed choice](https://gameaccessibilityguidelines.com/include-an-option-to-adjust-the-game-speed/) changes the time available to think. Test the entire route, including timeouts, subtitles, physics and restart. Keep menu navigation responsive.
- For guided pauses, stop at a valid state. Preserve the current threat and the camera. Let the next button press perform exactly one real action. Check [focus and release](menus.md) on open, skip, rebind and controller loss. Clear the training wait on restart. A pause that waits for an unavailable input can trap the player.
- For a shared online clock, use a private practice room, a replay, prediction or a local preview as appropriate. Preserve the authoritative turn or real-time deadline. Explain whether other players continue.
- Make the current objective and controls available after a long break. Keep a separate “show again” choice. Do not infer that an accessibility feature is no longer needed from repeated success.

## Review with a fresh player

Give a goal without naming the button. Record where they looked, which action they expected, whether it worked, whether they recovered, and the next unaided choice. Note the device, layout, language, relevant experience, selected assists and any intervention. See [first-use testing](playtest.md#test-with-people) before comparing versions.

A useful small report separates **mechanical possibility**, **recognition**, **successful action**, **transfer** and **preference**. A trace can establish the first and record the third. Only a player can explain what they understood.
