# Build around the decision

Read the closest section. Combine two when the game crosses genres. In an existing project, follow the actual rules and keep what gives it character.

## Before choosing a feature

Finish “I could ___ now, or ___ if I risk ___.” For play without a failure state, name two things a player can express, discover or arrange. Give both outcomes a visible difference. Watch the player try again with changed information. If both attempts demand the same action, decide whether the game is about execution, interpretation or a choice that currently has no effect.

Build a route from opening to first action, one consequence and another attempt. Include pause, resume, an exit and a way to discover controls. Let a player make a mistake before investing in content. A practice loop can restart quickly while the full game keeps a long-term consequence. Keep the two rules explicit.

## Platforming and traversal

**Decision.** Jump early for a safe short landing or run to the lip for the long route. Establish a takeoff surface, target, readable shadow or foot position and safe recovery. Make the character turn, slow down, jump short, jump high and recover under the lowest ceiling. Use [movement](play.md#movement-and-collision) and [moving supports](platforms.md).

For initial tuning, reaching an apex of height `h` above takeoff after `t` seconds requires initial upward speed `2h/t` and downward acceleration `2h/t²` for a ballistic point with constant gravity. Check the landing by simulating the real body, input, discrete integration, slope, early release and head clearance. A speed boost can reach farther and also overshoot a small ledge.

**Break it.** Stop on the takeoff marker. Try it again at full speed. Sample both edges, changing input a tick before and after contact. If a hint promises a safe landing, state any required direction or hold. Repeat at a different zoom. A [pixel camera](pixels.md) can change the apparent gap without moving either collider.

## Action, fighting and shooting

**Decision.** Spend a resource to cancel, commit to an opening or wait. Layer a threat the player can identify, an answer they can perform and a readable moment when the result becomes final. Keep threats distinct by timing, outline or motion. A weapon swap should change the pose at play distance when the response changes.

- In melee, capture [first contact](impact.md), [accepted damage](strike.md), the defender's option and the first [response after impact](feedback.md). Try a trade, interruption and second target.
- In a shooter, compare the intended ray from the camera, a clear path from the actual muzzle and the target at the chosen simulation time. Move an ally or cover between the two. A generous [target choice](selection.md) needs a rule for which side wins a tie.
- In a swarm, step in from outside the frame and overlap two warnings. Try the first difficult attack with optional shake and sound off. Let the player practice a particular response.

## Exploration, stealth and horror

**Decision.** Cross now or wait for a sound, turn or line of sight. Teach one predictable change on safe ground. Leave a landmark that can be found after circling. In a game about disorientation, preserve a way to orient or withdraw on purpose.

Walk the same doorway from bright to dark and back. Track the shortest useful warning, [what reached the guard](detection.md), [what the guard remembered](actors.md) and [what the player heard or read](hearing.md). Place one tempting route off the main path. Try arriving at the next scene before receiving its quest and returning after the shortcut closes. Keep the view physically comfortable under a low ceiling or at a wall.

## Puzzles and tactics

**Decision.** Use a scarce space now or leave it free for a second action. Show the legal target, price, effect and what changes afterward. On a tactical board, separate known intent from uncertainty. Derive deterministic forecasts from the same resolution order as the turn. Label a range, hidden information or a possible reaction honestly.

**Break it.** Force a tie, push one attacker into another's space and finish on the last resource. Compare the preview with the actual next state. Search for a cheaper path that skips the lesson, a reachable dead end and a recovery that duplicates a reward. Rehearse [level checks](levels.md) and [undo during animation](history.md). Repeat after [changing the camera](visible.md). An optimal solver does not tell you which move is obvious.

## Builders, crafting and economies

Try two [different deals](economy.md) on the same screen. Preview the [complete transaction](inventory.md) and test its first rejection.

**Decision.** Use a resource to expand, repair or keep a reserve. Place, rotate, cancel, pay and undo one object before adding a catalog. Keep a cost visible at the cursor and in a stable total. Distinguish what is present, reserved, in transit and free to spend.

Example with reservations included in stock. A shed holds 10 logs. Two builders each request 6 on the same tick. After the first accepted reservation, free stock is 4. Reject, queue or partially fill the second request according to the game. At pickup, subtract 6 from both stock and reservations and add 6 to transit. Cancel during travel. Return the load, drop it or account for the loss. Trace the same 10 units across all locations, including the item that consumed them.

**Break it.** Fill the destination just before arrival. Remove a path, resume a save, paste a group twice or fast-forward through production. Reconcile old stock plus sources minus sinks with new stock including transit. Check that spending the last unit cannot cut off every way to progress unless the design calls for a loss. Test an idle strategy as well as an efficient one.

## Racing and vehicles

**Decision.** Spend speed to set up a clean exit or commit to an aggressive line. Mark the first readable turn cue, brake point, entry, apex and exit. Test with the fastest legal approach, an obstruction and the camera returning from a glance backward.

For a level straight, constant speed `v` during a delay `d` and a constant braking deceleration of magnitude `a`, a first distance estimate to reach a lower speed `u` is `v d + (v² − u²)/(2a)`. At 30 m/s, 0.5 s of delay, 10 m/s² of braking and a target of 10 m/s, that is 55 m. Use consistent units. Replace those illustrative inputs with actual traces. Allow for slope, grip, turning, assists and when players first recognize the cue.

Repeat on an unfamiliar bend with zoom, tilt and shake reduced. Check the road under a crest and after a spin. Keep look-ahead and route information during recovery. Rewind before a checkpoint and finish twice. For attached parts, follow [the actual wheel contacts](miniatures.md).

## Narrative, dialogue and investigation

**Decision.** Ask, disclose or withhold a fact. Sketch the choices, which knowledge each actor gains and where the branches meet. Write what the next line acknowledges even if both paths return to the same room. For expressive choices, the reaction itself can be the consequence.

- Turn off voice. Advance one line, reveal a whole line, auto-advance, skip a seen scene, open the log and load the last choice. A press used to reveal text should have an explicit rule for whether it can choose a reply.
- Try the longest real translation, a second writing direction and large text. Keep the speaker, focus and consequence visible. Reflow when the font changes. Tie portraits and cues to stable line IDs.
- Learn a fact in a different order while a conversation waits. Revalidate stale options when returning. A wrong inference can lead to a useful contradiction. Keep the path to revision legible.

## Cooperative and online play

**Decision.** Act alone, give information or set up another player's action. List what each player can know, say and change. Try both roles. In a shared view, pull apart near opposite exits and let a partner use a menu. In split screen inspect each player's own caption, aim and critical warning at the smallest size.

For an existing networked game, start from the project's authority and tick rules. For one consequential action record command ID, local prediction, confirmation or rejection and each view's correction. Capture the local and remote timelines separately. Correlate by command or simulation tick before comparing clocks. Run a controlled session with delay, jitter and a retry. Compare a clear path with an unexpected collision. Check whether correction restarts effects, charges twice or hides the other player's response. Run on two real clients before claiming the online interaction works.

Try a muted callout, a late join, input reassignment and loss of the partner holding a required object. Decide how to restore progress, release the object and signal the handoff. Keep roles meaningful if an assist is enabled.

**The next tap can belong to a different visit.** When a panel opens provisionally, press an action before confirmation. Refuse the opening and immediately reopen the same destination. If permission belongs to a particular visit, trace that visit from the drawing under the finger to the command and its final effect. A destination name alone may carry the old tap into the new visit. Keep the early action on an accepted opening.

In [a two-tower replay](https://github.com/dlcksghl159/realism-lab/tree/main/studies/second-order/) all five rules passed the opening check. A tap between refusal and repaint could still light the wrong tower. Repeat one tick on either side of the draw, then retry the original command. Check the confirmed light, the pending cue and the shared result separately.

## Rhythm, timing and score

**Decision.** Take a simple beat or commit to a longer pattern. Use the project's audio transport for the target time and map input timestamps onto the same clock. Log signed early and late errors separately. Validate visual, audible and tactile feedback against known test events. Keep judgment timing and presentation offsets distinct. See [clocks and markers](markers.md).

Use a silent pulse or a test metronome to exercise pause, a speed change, overlapping holds, a missed update and a device switch. Retry on the same beat. A software timeline cannot establish the acoustic delay at the ear. Keep device calibration separate from player assist.

## Check the next attempt

Pick one failure the new player can describe and one action they can try differently. Hand a clean build to a new player if available. Ask what they expect before intervening. Distinguish an automated check from [observing a person](playtest.md).

For more examples, search the [offline notes](field-notes.jsonl) from the skill directory with `python scripts/notes.py "racing"` or a topic such as `tactics`, `construction`, `narrative` or `co-op`. The examples above are design exercises. Fit all tuning to the game.
