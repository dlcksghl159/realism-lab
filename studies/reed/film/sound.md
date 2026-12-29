# Put a sound on the way down

[Watch the flight](https://dlcksghl159.github.io/realism-lab/reed/film.html) · [Play the game](https://dlcksghl159.github.io/realism-lab/reed/) · [Test plan and sources](sound-plan.md) · [Portable timing guide](../../../skills/realism-lab/references/markers.md)

The two splashes in the game were already close to the bill hitting the water. The **sounds** used two slightly different times. A 27 ms mismatch lasts 108 ms at quarter speed, before waiting for the next frame or an audio buffer. In the game, press **M** for sound and **S** for quarter speed. The bird takes off 7.55 seconds into an 11.2 second loop.

## Find the contact

[Measure the bill tip](contact.mjs) in world space. Bracket a descending and an ascending crossing of the plane at y = −195 mm. Bisect the interval after evaluating the articulated pose. These are animation times measured from release.

| Event | Tip crossing | Wave origin | Old sound trigger | Shared cue |
| --- | ---: | ---: | ---: | ---: |
| Enter | 174.399 ms | 175 ms | 164 ms | 175 ms |
| Emerge | 321.694 ms | 322 ms | 349 ms | 322 ms |

The two sound triggers now use [the wave times](../../../web/reed/waves.mjs). They are within 0.61 ms of the marker. The ring has an area. Its center and the tip need not occupy the same place. On exit the ring starts around x = −506 mm while the tip is already at x = −524.6 mm. The spray and sheet build up over the next few frames.

For the wing we lack a recorded sound from a matching animal. We chose to mark fast downward motion. Remove the translation and rotation of the whole body. Track a primary on each wing along the local downstroke axis. Estimate central differences at 250 samples per cycle over the descending half. Among the 60 tips on the 30 retained strokes the fastest downward motion falls between phase 0.280 and 0.296. We chose 0.292, about 18.25 ms after phase zero at 16 cycles per second. During emergence one much weaker partial beat peaks at phase 0.488. We leave it in the water sound. [Per-tip results](contact.csv) include folded wings and ambiguous maxima.

## How many sounds reach the game?

Choose a repeatable set of markers. Include 30 strokes and two splashes. Omit the newly added perch sound from the comparison. In the previous code a wing sound occurred if the integer phase changed and the wing was open enough **at the end** of an update. We assign that sound to the cycle it reported. The new rule decides at the marker itself. This comparison measures agreement with that chosen timing. It cannot tell us whether people prefer it.

[Replay each rule](timing.mjs) at 120, 60, 30, 20 and 10 updates per second and a repeating sequence of 16, 16, 17, 50, 9, 100, 17, 28 and 22 ms. Start at 24 offsets for each cadence. Repeat both at normal speed and at quarter speed. For the new game pass the advancing interval to a [marker track](../../../skills/realism-lab/scripts/playhead.mjs) before wrapping the display clock. Seeking, a pause and losing focus do not advance that interval.

| Stage across 288 runs | Matched out of 9,216 | Missing or combined | Extra | Before the cue | Over one update late |
| --- | ---: | ---: | ---: | ---: | ---: |
| Previous trigger rules | 8,845 | 371 | 216 | 6,827 | 252 |
| All new crossings | 9,216 | 0 | 0 | 0 | 0 |
| Audible requests | 8,850 | 366 | 0 | 0 | 0 |

When two wing strokes arrive on one long update the game makes one accent. We keep the most recent one. Of those 366 combined events, 252 came at 10 Hz and 114 on the irregular schedule, all at full speed. An effect that changes a hit or a score would need an independent delivery path.

At 60 Hz the median exit request came 35.57 ms after the selected contact at full speed and 116.93 ms after it at quarter speed. The new medians were 8.49 and 8.60 ms. [The 36 rows](live.csv) use the upper middle observation, with times in output milliseconds. At 10 Hz a new request still came **99.58 ms** late. This test uses a synthetic sequence of game updates. It excludes input delay, drawing, audio startup, mixing and output hardware.

## Move an event through a camera edit

The film has six uninterrupted intervals, including three camera moves with changing playback rates. The source clock jumps over some of the flight. Running the entire game soundtrack under the new edit would put the contacts in the wrong places.

1. [Build a cue sheet](cue-sheet.mjs) from 33 action markers and 723 falling drops. A drop gets its first descending intersection with the surface, using its launch time, vertical speed and height. A source cue can be omitted by an edit or repeated in a replay.
2. The [time solver](../../../skills/realism-lab/scripts/conform.mjs) searches the output interval for each included cue and rounds to the closest sample still inside it. Two adjacent camera segments in a continuous move count as one interval. In a first check we incorrectly treated all nine segments as separate shots. That made drop 233 appear to have no following center frame in its shot.
3. Check the result with a second search on the **integer** sample grid. Compare at the halfway point around the candidate. Check the source clock again at the continuous solution. Independently find the first frame center at or after each included event.

The edit retains 18 action cues and 543 drop arrivals. At 60 fps a dispatch at the first following frame center would be 8.287 ms late at the median and 16.657 ms late at worst. At 48 kHz the largest absolute sample rounding error is **0.010403 ms** across the same 561 arrivals. The second search agrees on every sample. These figures describe timestamps in a file. See [all included arrivals](edit.csv). For example, the contacts start at samples 481,222 and 568,662. A fade or the attack of a sound can move its perceived onset.

## Make space for the smaller sounds

The [game](../../../web/reed/air.mjs) uses band-limited noise for wind, wing strokes, feet and a camera shutter. A splash layers a transient, air and many short, changing resonances inspired by [work on a dripping tap](https://www.nature.com/articles/s41598-018-27913-0). Those frequencies are design choices. The particles in the game do not describe trapped air. A model that solves for submerged bubbles and their interactions would need other data.

In our first listen the strokes were very hard, with a mechanical repetition. We softened their envelopes, varied the filters between seven buffers, added a quieter air layer and reduced gain as the bird moves away. The [film mix](mix.mjs) follows the same contacts. Longer gestures bridge the slow movements. Wind and distant calls continue at real speed. We keep 166 falling drops with a model size parameter of at least 0.81. They pan with the impact location. All the sound comes from code. The two optional stems omit the shared final mix and print separately. Summing them will not give a sample-exact reconstruction.

## Check the render

[The browser test](../../../tests/reed-sound.mjs) schedules the game's individual effects in an offline audio graph, once at each speed and at 44.1 and 48 kHz. Add a shutter during the first splash. Compare both channels to a sum of the same source buffers placed at the intended sample offsets. The test isolates mixing and scheduling, so it excludes the stereo breeze and uses exact cue times instead of the game's frame loop.

- [Chromium](chromium.json) and [Firefox](firefox.json) had maximum absolute differences below 0.00000003, with peaks under 0.316. Both channels agreed. That last check applies to the centered one-shots only.
- This [WebKit build](webkit.json) lacked an offline audio context. We checked the start and stop sequence on a substitute graph in all three browsers. That path covers default silence, a crossing, the shutter, reset, a new attempt and mute. No audio quality conclusion follows for WebKit.

From the repository root, after installing the project dependencies, run the following commands. Supply a new output file for the mix. Omit `--layers` to produce only the final stereo PCM file. The tests run without a microphone. See the [render notes](README.md) for the encoded file.

```sh
node studies/reed/film/contact.mjs
node studies/reed/film/timing.mjs
node tests/conform.mjs
node tests/reed-sound.mjs
node studies/reed/film/mix.mjs flight.wav --layers
```
