# The action landed. What did the player see?

Pick a decision that depends on the result. A parry can create a counter, a landing can lead straight to another jump and a purchase can leave room for a second item. Make it possible to tell what happened, to whom, and whether a next action is available.

## Give each cue one job

| Moment | First thing to try | How to break it |
| --- | --- | --- |
| Before commitment | Give the first meaningful choice a characteristic pose, path or sound. Keep its direction clear when muted. | Swap the response while keeping the same windup. Can the player tell which action they need before it is too late? |
| During commitment | Let the body transfer weight before the fast part. Mark the last possible turn or cancel. | Reverse the camera or press just past the cutoff. Check whether the body and the rules disagree. |
| At contact | Place a brief response at the resolved contact and react on the affected actor. Match the material. | Strike the same prop from both sides, block, graze and miss. Turn particles and sound off separately. |
| During recovery | Keep the result separate from the signal for a new opportunity. Show the end as well as the start. | Interrupt with a second actor, cancel, pause or change targets. Look for a stale prompt and a command spent twice. |

If you need more weight, compare a larger anticipation, a sharper change of speed, recoil, a short pause in the actors' motion and a better matched sound **one at a time**. Then check promising pairs. Keep a no-shake, no-flash path. A screen effect that hides the opponent's next move costs the player information. Check camera comfort with players. A correct trace cannot measure comfort or satisfaction.

## Two pushes, one wall

For a bump that marks an obstacle, hold into a wall, release for one update and try again from the same position. Compare the keyboard and stick. Include a refused step that the collision solver never sees. Keep a sustained hold separate from a second attempt. Check whether the game should signal a slide, a full stop or both.

A conveyor can cancel a push with no obstacle. A pending menu input can leave the body still. Try both before inferring a wall from zero displacement. The [paired replay](https://github.com/dlcksghl159/realism-lab/tree/main/studies/wall-cue/) checks event timing. Listen in the scene for masking and whether a deliberate retry remains audible.

## A result and the next objective

In a collection, quest or combo, a successful action can change the active target before its feedback disappears. Ask what the new instruction refers to. Try this sequence.

1. Capture the old target, action and resolved result together. If completion is asynchronous, try finishing a second action first. Check which action gets credit, which is most recent and whether a later player selection should change.
2. Show a short confirmation beside the active objective. Give the new objective a name and the condition for earning it. Suppress any ambiguous correction until its subject is clear. If the action fails, keep the relevant reason and a retry instruction. Reopen the history after the message fades. Important outcomes must still be recoverable.
3. Include a duplicate, a bonus earned first, the last required action, the very last optional item and a reset during a notice. Verify visible text and focus with time frozen and the sound off. Read between the event and the next animation tick. Check at the exact expiration boundary.
4. Measure what remains visible. Then ask a player what happened and what they will try next. Accurate words can be too far apart or too brief to use.

For example, a [photography game](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/goal.md) displayed a future instruction to widen the view while celebrating a portrait. A small check and a named flight goal kept both results readable in the layout test. The journal preserved the successful frame. When checking the same pattern in a driving game, try saving a best lap as the next sector begins or a restart clears the session.

## Hitstop and commands

A contact pause is often called **hitstop**. Specify which systems wait. For two local actors on a shared clock, advance the input queue every fixed update. Hold both actors and their combat timers together. Resolve a hit once. Preserve the event ID and sample the effect on the presentation clock. If only one actor freezes, test the active third actor, projectiles, moving ground and attacks already in flight against both clocks.

Test a reply on the exact contact tick, on the first tick after it and immediately after the first visible signal. Our [live rehearsal](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/trading.md) lost the first possible response by one tick. Check the resulting damage and the input log together.

A command that expired during the pause can feel lost. A command kept through every pause can fire after the player changes their mind. Give the queue two independent limits when both risks matter.

- **Action age** advances with playable ticks. Use this for the normal early window.
- **Real age** includes time spent in the contact hold. Use this to bound the wait. In this sample real age is in fixed wall ticks. A menu pause clears the slot. If you drop elapsed time or offer slow motion, measure the actual interval with a monotonic clock too.
- **Replacement** is explicit. A later accepted edge replaces the previous edge in this single slot. A game that allows a chord or a sequence needs its own rule. Decide whether movement alone cancels the command.

The [small JavaScript example](../scripts/hitstop.mjs) uses 120 Hz, six extra frozen ticks, ten ticks of recovery and one early press. Bring the same sequence to your fixed-update loop. Keep your own units.

```js
import { FightClock, Reply } from './scripts/hitstop.mjs'
const clock = new FightClock()
const reply = new Reply(10, 'bounded', 4)
clock.hold(6) // The pose at contact is already visible to the simulation.
const fired = []
for (let tick = 1; tick <= 32; tick++) {
  const moved = clock.advance()
  if (tick === 2) reply.put(clock, 'counter')
  const ready = moved && clock.action >= 10 && clock.action < 22
  const edge = reply.take(clock, ready)
  if (edge) fired.push([tick, edge.value])
}
console.assert(fired.length === 1 && fired[0][0] === 16 && fired[0][1] === 'counter')
```

Move the press to tick 1. It now waits 15 ticks, one past the real ceiling. The action clock alone would accept it. At tick 2 it waits exactly 14 and survives. A wall-only limit of ten would discard both. Try a different hold and a successful move **without** a hold before tuning the window.

Deliver input at the first allowed simulation boundary in timestamp order, including while catching up several ticks. If it arrives after the decision is final, log it as late. Do not silently backdate it. Clear the slot on menu entry, focus loss, remapping, disconnection and restart. Filter repeats and wait for release where a held control might leak through.

## What gets presented

1. Record event ID, both ticks, contact pose, affected actor, open and close ticks, first drawn reaction and first player command. Check [when the command could have arrived](playtest.md#measure-the-opportunity).
2. For a short missed event, keep a separate marker that can survive to a presentation. Keep the current pose if the reply has already opened. Age the marker out, identify its target and stop showing it on reset. If a result arrives after the opportunity ends, describe the result in the past tense.
3. A pose hold, camera pause and menu pause need different policies. If interpolation crosses the contact, compare the position on the displayed blade with the point that triggered the hit. Clamp the presentation to the resolved pose once if that still leaves a usable reply.
4. Check a clean run, the same hitch at three different times and a missed hit. Count replies both gained and lost. Review inputs issued during a hold with the player. An accepted edge alone says nothing about whether it was wanted.

For shared online play, preserve the project's authority and rollback rules. Record a stable effect identity across resimulation. Check for duplicate sounds, repeated camera motion and a predicted success left on screen after correction. This local clock has no networking or reconciliation logic.

## When the score freezes

Take the last legal action. Which results should stay, fade, rise or pause? Try the action exactly one effect lifetime before the stop and again one tick later. If a frozen timer supplies the effect age, the second action can leave a flash forever. Capture the score once and keep the effect clock advancing through its final draw. Check the reset, restart and an explicit pause. A held replay should still hold. [Lamp and shutter comparison](https://github.com/dlcksghl159/realism-lab/tree/main/studies/linger/)

## One event, several clocks

Issue a durable event once the game accepts the change. Include the run, sequence number, event tick, actor, cause and a **copy** of the point or local anchor. Separate the reaction from the command. Footsteps can come from the same plant as a print in mud. A purchase sound can follow the same inventory change as the updated total. Listen to the settled result even when two requests arrive together.

| Consumer | When to read | What to keep |
| --- | --- | --- |
| Physics, displaced debris | Every fixed update, after contacts resolve | Apply the change once at its tick. If a required event is missing, flag the gap and restore from authoritative state. |
| Audio | At the scheduling boundary | Bound how late a transient can play. Drop or combine obsolete steps after a hitch. Keep essential warnings in a second channel. |
| HUD | When preparing the visible frame | Read the current count from game state. A brief message can name the last transaction or combine several. Give it an expiry even when the first draw is late. |
| Recorded playback | At the recorded game tick | Use a cosmetic seed independent of opponent choices. Clear the reader, persistent marks and pending audio on seek. Rebuild from a known point. |

`scripts/signals.mjs` reads a bounded list of committed events, oldest first. Keep a separate reader for each consumer. Each event has a contiguous zero-based `id` and a nondecreasing integer `wall`. Supply the next unused ID even if the oldest entry has been evicted. A new run gets a fresh identity. A consumer joining late can start at the current end.

```js
import { SignalReader, resultUntil } from './scripts/signals.mjs'
const run = {}
const hud = new SignalReader(run)
const sound = new SignalReader(run)
const log = [{ id: 0, wall: 18, kind: 'step' }, { id: 1, wall: 22, kind: 'score' }]
const audio = sound.read(run, log, 2, 29, 8)
console.assert(audio.expired === 1 && audio.ready[0].event.kind === 'score')
const batch = hud.read(run, log, 2, 41)
console.assert(batch.ready.length === 2 && batch.lost === 0)
console.assert(hud.read(run, log, 2, 41).ready.length === 0)
const until = resultUntil(22, 41, 24, 12, 48)
console.assert(until === 53 && resultUntil(22, 71, 24, 12, 48) === null)
```

The result starts at tick 22. Normally it ends before tick 46. The first draw at 41 would leave just five ticks, so it stays for twelve, ending before 53. The absolute deadline is 70. Use this only for a historical result. A button hint must still close when the action expires. A scheduled draw can itself be dropped. Use an actual presentation timestamp when the engine provides one.

`lost` counts evictions, `expired` counts old entries still in the log. The reader consumes a batch on return. Handle delivery failures separately. Use committed state and your engine's recovery protocol for transactions, rollback and remote work.

### All damage numbers start in one place

Trigger two distant labels together. Reuse a slot at a third origin while the camera moves. Compare each label to its own projected hit point at the same age. A clip that keys the root can overwrite every new spawn. Place the root at the saved hit, animate the child's local rise and opacity, and clear both before reuse. If the rise is in screen pixels, project the saved hit with the current camera, then add the offset in display units.

In [Thimble Post](https://dlcksghl159.github.io/realism-lab/postman/), pause halfway through a label. Look for 15 art pixels of rise and 75% opacity. A fade in place fails. Deliver an old completion after reuse and check the new number survives. See the [LÖVE and Unity sketches](https://github.com/dlcksghl159/realism-lab/tree/main/studies/postman/).

## Read a trail after a turn

Hide the moving object behind a post. Let it reappear for a single frame. Repeat with a recent change of direction and check whether the trail sticks out past the edge that hits first. Time the trail in seconds. [At 24 Hz](https://github.com/dlcksghl159/realism-lab/tree/main/studies/flight-marks/second/), two whole frame intervals give 83.3 ms and three give 125 ms. For a straight path, interpolate a 100 ms endpoint between samples if that's what the drawing needs. After clearing old strokes, keep the real age of the remaining span. A short trail can mean a fresh turn as well as a slow object.

Check two drawings in succession. In [a pair of throws](https://github.com/dlcksghl159/realism-lab/tree/main/studies/flight-marks/), identical final pictures conceal contact times 87.5 ms apart. Revealing an earlier pose separates them. Ask for a timed press, a speed judgment and a preference separately.

## Check the pose that owns the effect

If a body stops halfway through a tick, a foot scheduled to land at its end can still be above the floor. Sample heel and ball from the **solved skeleton**, in the support's space, at the event and through the hold. Check the next release too. If a new step starts immediately, one pose at the previous plant can keep the effect attached. Compare knee travel, joint limits and the next stride before adopting it. A moving deck needs a deck-relative anchor. A landing on deforming ground needs a surface query at release.

Our [footstep study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/foot-cues.md) found a tradeoff. Snapping a foot down during a hit worked for a small set of exchanges but moved a knee by 33 mm on a new route. Finishing the step on release preserved the blade contact and passed this rig's checks.

## Keep a tick on top of continuous rumble

Drag a slider through a detent or slide a boot over a grate. Replay the same movement without the crossing. Subtract that control from each channel after mixing, intensity scaling and quantization. Keep the signs. Saturation can make a low-heavy request add more on the high channel.

Use a single writer per connected device. Keep each layer’s absolute end. For a maximum mix, send the pair until the first known boundary that changes it and update there. A replacement can shorten **or** extend the same pair. [Two modeled SDL traces](https://github.com/dlcksghl159/realism-lab/tree/main/studies/touch-cues/) each lost 102 ms under opposite shortcuts. Cache the pair with the deadline. Test a missed release. One timed command cannot resume a quieter texture by itself.

Start a second drag on the same widget before the first cleanup finishes. Let only the current device owner and request revision stop it. Record submissions, any driver writes and measured response separately. Check disabled and reduced vibration. Keep a non-tactile path to the same information.

## A hit that nobody played

Open [Chime offline](../scripts/chime.html). Compare **Steady air** with **Gap in air** at the same volume. [End the gap at first contact](https://dlcksghl159.github.io/realism-lab/chime/#en/listen/gap/second/-125/workshop/675/glaze). Move the end to separation. Keep a note of your first impression, including uncertainty. Then try **Follow the flower** to see whether you can tell the two paths apart. The second activity adds an identity mark. Treat it as a different task.

Two identical objects cross. Run a known pass and a known collision with a mark on one object. Repeat without it. Freeze the path, frame sequence and every unrelated sound. Log first contact, full visual overlap if any and the first visible clue to identity.

Compare silence, an uninterrupted background, a brief effect on its own and a gap in the background. Next, play the effect over the background with and without the usual gain changes. Mute just the effect output while leaving its control signal active. Measure both edges of the change after the mix. A gain dip or frequency cut can leave sound present.

Ask which object left on which side. Count claimed hits on passes, missed collisions and unsure answers. In [two published experiments we recounted](https://github.com/dlcksghl159/realism-lab/tree/main/studies/two-edges/), a gap alone drew more bounce reports from ambiguous motion. A change in the answers leaves open whether players could tell the events apart.

## Split alignment from waiting

On one confirmed impact, log the first displayed change `V`, audible onset `A` after leading silence and physical vibration `H` if observable. Use one calibrated timeline. Label queue submissions, forecasts and device observations separately. Compare `A − V`, `H − V`, the spread across channels and the wait from input to the first response. Count missing channels independently. A vanishing spark and a lasting dent have different first visible frames after a drop.

Test the same timing with a shorter display queue, a missed present, muted sound and vibration off. In [one synthetic schedule](https://github.com/dlcksghl159/realism-lab/tree/main/studies/cues/), closer alignment delayed the first sound or vibration by 27.54 ms on average. Removing a queued frame reversed the spread benefit in 872 of 1,024 cases. Keep the earliest reliable confirmation useful. Check weight, readability and comfort in play before adding delay.
