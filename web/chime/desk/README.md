# Chime

Open [the single file](../../../skills/realism-lab/scripts/chime.html) in a browser. The [Pages copy](../../../docs/chime/index.html) has the same bytes. Both include nine languages, the [lacquer table](../table/), the [sound generator](../audio/) and the two Latin typefaces with their licenses. The desk needs no network connection. Its footer links to the project and the [Two edges study](../../../studies/two-edges/).

## Try a crossing

**Listen.** Play Tap and then Silence. Play Gap in air and then Steady air. Each key starts the same 1,600 ms movement. Choose Pass, Bounce or Unsure after each replay. A small symbol on the key keeps your choice in view. Moving a sound edge clears the choices for the two sounds with edges. Changing activity, surface or source clears the set.

**Follow the flower.** One flower goes right and the other turns back at full overlap. The marks disappear on the closing frame. Choose a row or Unsure to uncover both paths. Replay that pair, swap the paths, or draw a new round. A new draw can repeat. The timeline lets you inspect the marks at any time.

**Inspect the timing.** Align the start or end of the 100 ms window to contact, full overlap or separation. The slider moves that edge by up to 250 ms on either side of full overlap in 5 ms steps. The two fades leave about 96 ms of complete silence in a gap. The tap itself fades quickly. Switch to the 1 kHz tone to compare the same source inside and outside the window.

| Moment | Clip position |
| --- | ---: |
| First contact | 675 ms |
| Full overlap | 800 ms |
| Separation | 925 ms |
| Gap ending at first contact | 575–675 ms |

Click the board or press Space with the board focused to play or stop. Left and right step 5 ms. The timeline moves in 1 ms increments. F toggles full screen where supported. Escape stops playback. Each replay starts at the opening. The page requests sound only from a play gesture. Loss of focus, a hidden page, seeking or changing settings cancels playback. A rejected or unavailable audio context still allows visual replay.

## What the readouts mean

The waveform shows the largest absolute sample in each of 208 bins. The sample range counts from zero and includes both endpoints. It compares the tap with silence and the gap with the uninterrupted background. The initial preview runs at 48 kHz. A scheduled buffer uses the audio context’s rate.

The picture samples the context clock, or a visual clock if audio is unavailable. Rounding drawing requests to the nearest microsecond removes small differences from subtracting context timestamps. After a full replay the inspector shows the last requested clip position before 800 ms and the first at or after it. These requests can skip the exact overlap. The screen may present other frames and the speaker delay is unknown.

The unmarked pass and return look identical. Following a mark changes the picture and adds another pair. The flat finish changes lighting, texture and ground together. This exercise offers a comparison and collects no responses. Neither the timing display nor an individual answer establishes a preferred setting for a game.

## Share a frame

The copy button uses the public Pages address, even from disk. The fragment includes the current language, activity, sound, edge, shift in ms, source, frame time in ms and surface. A marked scene adds the crossing row and, when relevant, the closed finish. Answers, previous frame requests and device details stay out of the link.

- `#ko` opens the Korean edition.
- `#en/listen/gap/second/-125/workshop/675/glaze` places the return of air at first contact.
- `#ja/follow/short/first/0/tone/0/flat/lower` sends the lower flower across on the flat board.

## Build and check

From the repository root, with the project dependencies and chosen browsers installed, run

```sh
node web/chime/desk/build.mjs
node web/chime/desk/build.mjs --check
node tests/chime.mjs --file
node tests/chime.mjs --file --browsers chrome firefox webkit
node tests/chime.mjs --base http://127.0.0.1:4196/ --browser chromium
```

Serve `docs/` for the HTTP check. The suite also accepts `LAB_URL`, `LAB_ENGINE` and `LAB_GPU=1`. Use `--play` for interaction checks, `--layouts` for language and layout checks, or `--short` for fewer viewport widths. The full layout pass checks 25 viewports including six short landscape windows, nine editions, three scenes and two type sizes. It compares board placement, touch targets and text bounds. Chrome and Chromium also exercise forced colors with light and dark palettes.

Audio tests capture scheduled mono samples with a controlled clock, exercise cancellation and use a muted native graph when available. Browsers without Web Audio use the visual path. The game test hook `window.advanceTime(ms)` takes over an active replay for silent visual stepping. `window.render_game_to_text()` returns the current picture, timing, actions and local choices.
