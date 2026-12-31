# A ceramic tap and a break in the air

Use [sound.mjs](sound.mjs) with the [lacquer table](../table/) to change one part of the mix while holding a picture fixed. The four clips are **silence**, **steady background**, **brief sound alone** and **a gap in the background**. All audio is synthesized locally. No recordings, music, network access or dependencies.

[Two edges](../../../studies/two-edges/) found more bounce reports with a 100 ms gap than with uninterrupted sound in two groups of listeners. The measurements here concern a new signal and a different picture. They cannot establish whether a particular player hears the gap or sees a bounce.

## Inspect a clip

```js
import { makeClip, createPlayer } from './sound.mjs'

const settings = {
  duration: 1.6, offset: 0, edge: 'first', span: .1, ramp: .002,
  signal: 'workshop', condition: 'gap', level: .12, rate: 48000
}
const { samples, meta } = makeClip(settings)
const silentPart = samples.subarray(meta.plateauSample, meta.returnSample)
```

`makeClip` needs no audio device. It returns a mono `Float32Array` and metadata. All times are seconds except the startup timeout and the optional performance timestamp, both in milliseconds.

| Option | Meaning |
| --- | --- |
| `condition` | `silent` by default, `steady`, `short` or `gap` |
| `signal` | `workshop` by default or `tone` |
| `duration` | 1.6 by default or 2 |
| `offset` | −0.375 to +0.375 relative to the middle of the clip, default 0 |
| `edge` | Align the `first` change by default or the `second` change |
| `span` | 0.005 to 0.4 including both ramps, default 0.1 |
| `ramp` | 0.0001 to 0.020 on each side, default 0.002. Leave at least one full sample between the ramps. |
| `level` | Linear multiplier 0 to 1, default 0.12 |
| `rate` | Integer 32,000 to 192,000 Hz for synthesis, default 48,000. Playback uses the context rate. |

For a lane from `table.sample()`, use `offset = lane.overlap - duration / 2` to align the selected sound edge to full overlap. To align to **first contact**, substitute `lane.contact`. For **separation**, use `lane.separation`. The table permits ±250 ms of lane offset. Contact and separation sit 125 ms either side of that meeting. The audio offset includes those shifts.

### Two useful meanings of a gap

1. The **change interval** starts at sample A and ends just before B. With the defaults at 48 kHz, A = 38,400 and B = 43,200. This is 100 ms.
2. The **zero plateau** spans samples 38,496 through 43,103. The first sample returning toward steady is 43,104. With 96 ramp samples on either side the zero plateau lasts 96 ms. For a 100 ms plateau at 48 kHz and the same ramps, request `span: .104`.

The target is `duration / 2 + offset`. The selected edge and span round independently to the nearest sample, with half-sample ties going later. The other edge follows by adding or subtracting the rounded span. On the change interval the gate uses

```text
r = rampSamples
k = min(i − A + 1, B − i, r + 1)
g = sin²(π k / (2(r + 1)))
```

The gate is zero elsewhere. The gap multiplies steady PCM by 1 − g. The short voice multiplies its source by g. The whole clip has a separate 12 ms raised-cosine fade at each end. The clip boundaries and the change window stay apart for every accepted setting.

**Metadata** includes the settings, requested `target`, `first`, `second`, and the rounded `targetSample`, `firstSample`, `secondSample`. The middle boundaries are `plateauSample` and `returnSample`. The timing window also exists on silent and steady trials. `changed` is the first differing sample and `resumed` is one past the last differing sample, compared with uninterrupted sound for a gap and silence for a short voice. Both are null if there was no change. `length`, `peak`, `peakSample` and `rms` describe the whole buffer. Indices start at zero.

## What the voices do

The workshop uses a fixed-seed stream at 24 kHz. Three filtered noise bands, a duct resonance and slowly varying flow form the air. Cubic interpolation samples that bed at the output rate. The cut leaves the air clock running. Every sample outside the change interval matches uninterrupted air at the same level. Changing the level keeps the same underlying sequence.

The ceramic sound combines two fast wood modes, seven higher inharmonic modes and a little filtered contact noise. It decays throughout the short interval. At the defaults its largest peak arrives **2.25 ms** after A at 48 kHz. The last part is very quiet. A second edge on this envelope may be hard to hear. Use the engineering control for a more symmetric test.

The control uses a 1 kHz cosine sampled at each sample midpoint. The short and gap versions sum to the uninterrupted tone within Float32 rounding. The frequency, ramps, levels and synthesized materials are choices for this player. There is no calibration to the published participants’ equipment or to a listener’s sound pressure level.

### One waveform at 48 kHz

Default duration, timing and level. Values are signed PCM rounded to eight places. The first three signal columns use the workshop. The last three use the same test tone.

| Sample | Air | Air gap | Tap | Tone | Tone gap | Short tone |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 38399 | -0.00552336 | -0.00552336 | 0.00000000 | 0.03233063 | 0.03233063 | 0.00000000 |
| 38400 | -0.01128982 | -0.01128686 | 0.00001441 | 0.03233063 | 0.03232215 | 0.00000848 |
| 38447 | -0.00559927 | -0.00284497 | -0.00292859 | 0.03233063 | 0.01642708 | 0.01590355 |
| 38495 | 0.02497705 | 0.00000655 | -0.01711256 | 0.03233063 | 0.00000848 | 0.03232215 |
| 38496 | 0.02932576 | 0.00000000 | -0.01768447 | 0.03233063 | 0.00000000 | 0.03233063 |
| 38508 | -0.00099348 | 0.00000000 | -0.06855635 | -0.00211906 | 0.00000000 | -0.00211906 |
| 40800 | 0.02591545 | 0.00000000 | 0.00127339 | 0.03233063 | 0.00000000 | 0.03233063 |
| 43103 | 0.00292321 | 0.00000000 | -0.00015850 | 0.03233063 | 0.00000000 | 0.03233063 |
| 43104 | 0.01084309 | 0.00000284 | -0.00002341 | 0.03233063 | 0.00000848 | 0.03232215 |
| 43152 | -0.00246232 | -0.00125109 | -0.00002806 | 0.03233063 | 0.01642708 | 0.01590355 |
| 43199 | -0.00178505 | -0.00178458 | 0.00000002 | 0.03233063 | 0.03232215 | 0.00000848 |
| 43200 | -0.00376406 | -0.00376406 | 0.00000000 | 0.03233063 | 0.03233063 | 0.00000000 |

| Full 1.6 s clip | Peak | RMS |
| --- | ---: | ---: |
| Air | 0.0530959 | 0.0196251 |
| Air gap | 0.0530959 | 0.0189395 |
| Tap | 0.0685563 | 0.0027302 |
| Tone | 0.0323306 | 0.0228025 |
| Tone gap | 0.0323306 | 0.0220825 |
| Short tone | 0.0323306 | 0.0056554 |

## Pair a picture with audio

Prepare the table first. Call `play` directly from the user’s gesture. The example assumes the host supplies the table, scene settings and controls.

```js
const player = createPlayer({ lead: .08, timeout: 2500 })
table.draw({ ...scene, time: 0 })

playButton.onclick = async () => {
  const ready = await player.play({ ...settings, duration: scene.duration })
  if (!['scheduled', 'playing'].includes(ready.status)) return
  const update = () => {
    const v = player.view()
    if (v.id !== ready.id) return
    table.draw({ ...scene, time: v.time })
    if (v.status === 'scheduled' || v.status === 'playing') requestAnimationFrame(update)
  }
  update()
}
stopButton.onclick = () => player.stop()
```

- `play` creates or resumes a context, prepares the mono buffer at its sample rate and schedules one source. A new play supersedes the previous one. The promise settles when scheduling succeeds or the request ends. A blocked resume times out after 2,500 ms by default. Calling `stop` during a stalled resume settles the promise immediately. Late responses cannot start a canceled clip.
- `view()` reports `id`, `status`, `reason`, `contextState`, `meta`, `start`, `raw` and `time`. Status starts at `idle`. Hold the opening for `pending` and `scheduled`, draw at `time` for `playing` and keep the closing image for `ended`. Handle `blocked`, `stopped` and `interrupted` separately. A suspended device during playback parks the clock and detaches the source. A fresh gesture starts a new attempt.
- `start` is the scheduled context time after a lead of at least 80 ms by default. `raw` is the rendering clock relative to that start. `time` clamps to the clip. Optional `baseLatency`, `outputLatency` and `output` are diagnostics. The latter includes the device’s reported context and performance times and the corresponding relative time `output.raw`. They can be missing or stale. A software schedule cannot establish when a screen presented a drawing or when sound reached an ear.
- `stop()` cancels a future start immediately. A playing voice ramps to zero over 4 ms. The host can call it on blur, page hide or an invalidated trial. `await player.release()` closes the player permanently with status `closed`. `makeContext` is an optional factory for tests. The player owns and closes its context.

## Reproduce without speakers

```sh
node web/chime/audio/check.mjs --table
node web/chime/audio/check.mjs --browser
```

The first command uses Node alone. The second uses the repository’s Playwright setup with `LAB_ENGINE` set to `chromium`, `firefox` or `webkit`. Both exercise 120 windows at 44.1, 48 and 96 kHz, with 13,543,200 sample positions. The [check](check.mjs) covers repeated synthesis, power-of-two gain changes, ramps, complementary tone gates, negative shifts, half-sample rounding, cancellation, stalled starts, replacement and interruptions.

The browser check masks the live audio constructors. All three engines here matched Node on 24 PCM buffers each. Chromium and Firefox reproduced all 2,534,208 offline samples per engine including lead and padding. Both canceled future sources. Chromium also allowed a stop mid-render. Its largest absolute release error against the 4 ms line was 2.19 × 10⁻⁸. This Firefox build lacked offline suspension. This WebKit build lacked offline audio, so it ran the PCM and mock transport checks only. No speaker playback or listening test was performed.
