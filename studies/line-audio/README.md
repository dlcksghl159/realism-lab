# The night bell

[Play the scene](https://dlcksghl159.github.io/realism-lab/line-audio/) · [Plan](plan.md) · [Source review and engine checks](sources.md)

Two taps should leave only the rain. The first cuts a bell and starts footsteps. **The second starts no sound.** A rule that replaces effects on the next play command lets the first boot run 100 ms into that quiet line and the second run 300 ms into it.

**Close the outgoing line on every accepted advance.** Give each visit its own identity, including returns to the same words. Stop its playing and scheduled effects. Refuse its late starts. Let a delayed cleanup touch only the playback it was created for. Keep the rain with the scene.

A [Japanese developer](https://teratail.com/questions/272819) reported success after switching to Play. The [F05 exercise](../first-route/rubric.tsv) gives us a stricter check. The extra sounds and races below are constructed cases. We did not reproduce the developer's project.

## Try it in two minutes

Open [index.html](index.html) locally in a browser. It starts silent. Turn **Sound on** before **Play scene** to hear original synthesized effects. Use Tab, Enter and arrow keys. Escape stops playback. The captions, traces and expandable transcript work with sound off.

Use the language menu during a pass to keep the same timing and playback. English is the default. Direct links also accept `?lang=ko`, `ja`, `zh-Hant`, `zh-Hans`, `fr`, `de`, `pt-BR`, `es` and `en`. The scene carries its nine editions in one file and uses fonts on your device. These research notes are in English.

1. On **Quick** with **New cue**, look for both boots crossing the second dashed tap. Try **Full stop** and replay. Rain should match from start to finish.
2. Choose **Handles**. The late latch starts during the boots. Switch to **Slot**. The latch stays quiet, but the first boot vanishes early.
3. Pair **Return** with **Line ID**. The old latch now finds the same line name. Pair **Reuse** with **Visit**. Cleanup belongs to the right visit and the wrong boot.
4. Set your own pace. Move the first tap across 460 ms with **Playing** or across 600 ms with **Handles**. A late start can disappear when you give the old line one more millisecond. The click or latch is now registered as playing when the tap arrives.

The playback compiles a chosen trace before playing it. The later [browser check](#send-the-stop-during-rendering) also interrupts a running offline mix.

## Account for each sound

At 0 ms the clerk hears a bell. A small click is already scheduled for 460 ms. A separate latch only becomes available at 600 ms. On the first tap at 360 ms a boot lands. Another lands at 600 ms. A stale cleanup targets the bell's slot at 460 ms. The second tap at 720 ms should leave just rain through 2,120 ms.

| Rule | Quick read | Failed traces out of 14 |
| --- | --- | ---: |
| Let play | 1,740 ms of old effects | 13 |
| Wait for all effects | Last line held 1,240 ms | 13 |
| Cut all | 1,760 ms of rain lost | 14 |
| New cue replaces the old group | 400 ms of old effects | 13 |
| Stop playing, guard loads | 150 ms of queued click | 9 |
| Stop all registered handles | 250 ms of late latch | 12 |
| Also check script line on load | Pass | 1 |
| Trust a slot during cleanup | 260 ms of first boot lost | 12 |
| Check visit during cleanup | Pass | 1 |
| Check visit on load and playback on cleanup | Pass | 0 |

[All 140 decisions at 48 kHz](timing.tsv) · [Command model](replay.py)

A voice is one playback. Durations add across voices. The two excess boot tails total 400 ms and occupy 300 ms on the clock. The table counts time a voice is allowed to run, including zero samples. Text delay is the largest difference between the requested and committed line times. For Wait the two presses stay queued. The lines arrive at 1,300 and 1,960 ms. These are logical commits. A screen may skip a very brief line.

Rows isolate different shortcuts. Each keeps the other checks where possible. In particular, Playing rejects the late load but misses armed future starts. Handles cancels those starts but has no handle yet for the latch. Visit and Slot guard new loads. A valid overlap between boots is intentional.

The 14 cases include a slow read, two taps one sample apart, and cuts one sample before, on and after each of three onsets. An advance wins a tie. At both rates the failure counts match. This set deliberately targets boundaries. It says little about failure rates in play.

### Two cases a normal skip misses

- **Return.** Enter A, B, A, C at 0, 260, 520 and 1,600 ms. A load from the first A arrives at 600 ms. A check on the line name admits 250 ms of obsolete latch. The second A's own latch at 1,120 ms must still play.
- **Reuse.** At 360 ms enter B. Its boots trade a slot at 820 ms. Let the first boot's completion arrive 40 ms later. A visit check alone erases 240 ms of the second boot before the 1,100 ms advance. In the Slot variant the earlier bell cleanup already interrupted the first boot, so its natural completion is absent.

For a small synchronous script with one layer, try a dedicated effect channel and an explicit stop on every exit. Add visit checks when work can finish late. If a pool can lend the same slot twice, store a distinct playback object or a slot and generation together. Invalidate the old state before calling anything that could reenter the script. Advance the text without waiting for audio completion. Treat auto-read and a deliberate carry across lines as separate authoring choices.

## Send the stop during rendering

[Browser runner](browser.mjs) · [Scheduled samples](mix.tsv) · [Interrupted samples](live.tsv)

Chromium 145.0.7632.6 on Windows rendered 22 scheduled passes at 44.1 and 48 kHz. Each pass kept the bell line, boots and rain on separate channels. The largest absolute error against direct synthesis was below 0.000000021. The largest peak after adding the three channels was 0.20477 on a full scale of 1. The listening page applies an additional gain of 0.6.

A follow-up swept the page's two timing sliders across nine first-line lengths and seven second-line lengths, including one-millisecond reads. At both rates, with Full stop and the optional fade, all 252 combined waveforms agreed with the sample model within 0.000000076.

A second test suspended the renderer, issued a stop, reused a slot, delivered two delayed calls and stopped the next line. The [offline API](https://www.w3.org/TR/2021/REC-webaudio-20210617/#dom-offlineaudiocontext-suspend) moved the commands to 128-frame boundaries. The first 44.1 kHz cut moved from frame 15,876 to 16,000, about 2.81 ms later. The two 48 kHz taps landed exactly. The intervening cleanup moved 64 frames.

| Rate | Old effect samples changed with load guard removed | Boot samples lost with cleanup guard removed | Either error with both guards |
| --- | ---: | ---: | ---: |
| 44,100 Hz | 5,375 | 11,520 | 0 |
| 48,000 Hz | 5,759 | 12,416 | 0 |

Counts use differences above 0.0000001 against intended samples at the actual boundaries. The first latch sample is zero. This runner registers an admitted latch on the current slot list, so the next advance can still cut it. The Handles model leaves an unregistered late load playing to completion. Across all six interrupted renders the predicted samples for each variant agreed within 0.000000004, including rain.

**Check duplicate stop calls too.** On a single source we sent deadlines at 360 then 460 ms before rendering. It lasted to 460 ms. Reversing the calls ended it at 360 ms at both rates. [Web Audio accepts a replacement deadline](https://www.w3.org/TR/2021/REC-webaudio-20210617/#dom-audioscheduledsourcenode-stop). Give cancellation one writer if the earliest cut must win.

## What does a short fade buy?

[Signal generation and scoring](foley.py) · [Every release length](cuts.tsv)

A hard stop leaves zero outgoing samples. It can make an abrupt jump. With source x and gain g, the change in output over one sample includes the term `x[i−1] × (g[i]−g[i−1])`. This isolates the part due to gain. The rest is `g[i] × (x[i]−x[i−1])`. We swept cuts through the bell from 20 ms to just before 440 ms and through both boots strictly between 240 and 460 ms. For each cut we took the largest absolute gain term through the release.

| At 48 kHz | Cuts | Hard stop, 95th percentile | 4 ms fade, 95th percentile | Fade yielded a larger gain term |
| --- | ---: | ---: | ---: | ---: |
| Bell | 20,160 | 0.053244 | 0.000469 | 92 |
| Both boots | 10,559 | 0.046904 | 0.000391 | 83 |

Near a quiet crossing the hard cut can already have a very small step. Source motion also matters. At 360 ms into the boots the largest adjacent output change was 0.009563 for the hard cut and 0.012135 during the 4 ms fade. That fade leaves 192 frames per active voice at 48 kHz. These numbers give no threshold for an audible click. Keep **Full stop** for the exact cutoff. Try the optional fade with listeners if a short tail is allowed.

Cancel future starts separately even when fading. Put a click one sample beyond the cut on a common fading bus. At 48 kHz, 190 nonzero click samples slipped through with a peak of 0.06928. At 44.1 kHz, 174 slipped through. A pending start cancelled on advance contributes zero.

## Move the bell into a room

In a 3D lobby put the bell and a rain emitter 5 m ahead of the listener, with a wall 15 m ahead. A reflected path from the mirrored source runs 25 m. The extra 20 m at 343 m/s adds about 58.3 ms. We used one delayed copy at gain 0.16.

At 48 kHz, cutting just the dry bell input left **2,799 samples** of its reflection. Clearing a shared delay changed the same number of rain samples. Keeping separate returns and closing the bell's return with its visit preserved every rain sample and removed the old reflection. [Room errors at both rates](room.tsv)

This is a single delayed path. A scene might deliberately retain the tail of a physical bell. Give that return to the room when the desired sound should survive the text. We measured no spatial renderer, memory cost or listener perception.

## Run offline

From the repository root, Python 3.10 or newer checks 196 ledger rows using the standard library. The optional second command needs the repository's Playwright and Chromium. It opens the file offline with browser audio muted.

```sh
python -B -S studies/line-audio/check.py
node studies/line-audio/browser.mjs
```

Browser checks include the trace comparison, silent replay, keyboard controls, muting during playback, a cancelled unlock and missing Web Audio. In all nine languages the runner opens a direct link, sets a custom time, switches languages during playback and checks every stop rule at 320 CSS pixels with 200% root text. A layout check cannot confirm glyph coverage or linguistic quality on another device.

The compiler and Python model initially disagreed on a cleanup after an interrupted boot. The browser now suppresses that natural completion. We did not measure a physical device, display latency, speaker output or comprehension. The drawings use a minimum stroke and separate rain scaling. Use the ledgers for numerical comparisons.

Realism Lab contributors. [MIT code](../../LICENSE) and [CC BY 4.0 original text, data, effects and artwork](../../ATTRIBUTION.md).
