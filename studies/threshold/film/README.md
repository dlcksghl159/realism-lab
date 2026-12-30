# Which turn did you pause on?

[Watch 26 seconds](https://dlcksghl159.github.io/realism-lab/glass/film.html) · [Go to the split](https://dlcksghl159.github.io/realism-lab/glass/film.html#en/452) · [Try a delivery](https://dlcksghl159.github.io/realism-lab/glass/) · [Test plan](plan.md)

[![A crate of oranges approaches a narrow brass gate.](../../../docs/media/glass/approach.jpg)](https://dlcksghl159.github.io/realism-lab/glass/film.html)

Stop at the overhead drawing. The left corner overlaps by **0.418 mm**. The right one clears by **0.917 mm**. Choose either start under the picture and switch views in the game. Both numbers refer to the line through the middle of the trim. [Measuring the brass itself](../metal/) gives a different answer near the limit.

The useful part of this clip is the trip back to the game. Can an artist pause on a problem and hand a programmer the pose that produced it?

## One picture can need two clocks

Frame 452 shows two attempts, one commanded 37 ticks early and the other 38. The commands are 16.67 ms apart. The closest poses are **6.56 ms apart**. Replaying both commands at the left pose's time moves the right corner away from its minimum. The two buttons carry separate times.

![The game clock rewinds at 9.2 s and 17 s. The drawing in between has two clocks. A straight mapping from the first state to the last misses both holds.](clocks.svg)

We sampled the [edit](edit.mjs) at the center of each of 780 exposures. There are 138 extra positions for the second attempt in the drawing. In a control, we stretched the path from −2.5 s to +3 s across the whole film. **908 of 918** positions differed by more than a game tick. The largest error was 2.013 s. On all 276 diagram positions the linear guess missed the cross-section or changed the signed gap by over 0.1 mm.

The [player](../../../web/glass/film/time.mjs) uses each shot’s own clock. All 8,262 links across nine editions restore the command, time, inspection mode and view through the [game parser](../../../web/glass/session.mjs). The camera in the live game is free to change. A single pose represents the center of the exposure. It cannot reproduce every motion sample in the image.

## When the clock said 60 and the picture said 59

The first MP4 passed **all 36 time labels** in each of three browsers. On the Windows build of Playwright WebKit the first picture after every cut belonged to the preceding shot. At frame 60 the clock said two seconds and the wheel was still on screen. The request, the presentation timestamp and the displayed picture answer different questions. [The browser API guide](https://web.dev/articles/requestvideoframecallback-rvfc) describes the distinction.

We kept the original times, compared frames and tried changing the delivery. Removing sound alone left the lag. Disabling B pictures moved the closest match ahead by one on the interior examples. Allowing one B picture matched ten exploratory examples at a medium encoder preset. We then changed one video option on the slow web encode, `-bf 1`. Its size rose from 6,576,370 to 6,715,792 bytes. This is a decision for this clip and playback stack. Try the cuts on a target device before changing your encoder.

| Windows browser | Previous MP4, forward | MP4, forward | MP4, back | WebM, back |
| --- | ---: | ---: | ---: | ---: |
| Chromium 145.0.7632.6 | [35 / 36](chromium-prior.tsv) | [35 / 36](chromium-mp4-forward.tsv) | [35 / 36](chromium-mp4-back.tsv) | [34 / 36](chromium-webm-back.tsv) |
| Firefox 146.0.1 | [35 / 36](firefox-prior.tsv) | [34 / 36](firefox-mp4-forward.tsv) | [34 / 36](firefox-mp4-back.tsv) | [34 / 36](firefox-webm-back.tsv) |
| WebKit 26.0 | [1 / 28](webkit-prior.tsv) | [32 / 36](webkit-mp4-forward.tsv) | [32 / 36](webkit-mp4-back.tsv) | No metadata within 12 s |

Each cell counts **nearest frame matches / same shot matches**, out of 36 attempts. A frame matches when it belongs to the closest set. A shot matches only if the entire set belongs to that shot. The last three columns total 270 frame and 288 shot matches in 288 seeks. They reuse the cut positions that helped diagnose the error. Reverse order changes the arrival while keeping those shots fixed.

1. [The probe](probe.mjs) seeks from the player’s slider to the start, end, selected interior frames and both neighbors of all eight cuts. It samples a paused video after the seek event and three animation callbacks. WebKit also needed a bounded retry when opening a direct link before the first image arrived.
2. Draw the complete picture to a 1280 × 720 canvas. Average encoded RGB with weights 0.2126, 0.7152 and 0.0722 in 16 × 16 cells. Compare all 3,600 values by RMS distance to **each** of 780 frames independently decoded from the same file by FFmpeg, area filtered to 80 × 45 in grayscale. Keep exact ties, extremes and membership before rounding. A dash means we received no frame callback.
3. Inspect disagreements. The 18 remaining misses lie in the overhead hold or comparison, including the first two transition frames. The largest distance advantage over the requested frame was 0.0036 on the 0–255 scale after rounding. Rescaling, decoder color conversion and compression can reorder such close candidates. Pixel distance alone cannot identify identical frames. Browser callbacks agreed with the request where available.
4. Force the second source. On a local server without WebM range support, only 3 of 36 backward seeks matched the shot in a Chromium trial. The [preview server](../../../tools/serve.py) now serves byte ranges for both. When WebM alone stalled in WebKit, the transcript and game links remained usable. We did not count that as a successful seek.

These are programmatic checks of the browser image, controls and stored links. They cannot tell us what appeared on a physical display, what a player could recognize or which grade they prefer.

## Build the shot

The [camera](camera.mjs) reuses the game scene and substitutes a moving lens for capture. The 462 perspective frames integrate 32 shutter and aperture samples each in linear display color. Every ray stays inside its own edit. The drawings and labels use the same corner geometry with independent magnification. The [sound](mix.mjs) is original synthesized foley. Its 165 event times include 45 axle crossings and 110 tread accents from the [measured wheel](../../rolling/). The axle is an approximation for the tile cue. No field recordings or music are used.

From the repository root use `npm ci`, Playwright Chromium, WebGL2 with half-float render targets and FFmpeg with x264, VP9, AAC and Opus. The capture used Windows, Chromium and FFmpeg 7.1.1. Pick unused output paths.

```sh
node studies/threshold/film/shoot.mjs preview 640 4 0 164 280 452 728
node studies/threshold/film/record.mjs preview/master.mkv 1920 32
node studies/threshold/film/mix.mjs preview/room.wav
node studies/threshold/film/encode.mjs preview/master.mkv preview/room.wav preview/delivery
node studies/threshold/film/encode.mjs preview/master.mkv preview/room.wav preview/before prior
```

The master is a high-quality H.264 4:4:4 intermediate. The web copies are 720p30. The separate 1080p30 print is for viewing. The test table covers the web copies. Full-file software decode returned all 780 frames in each. The web MP4 measured −22.7 LUFS integrated and −1.9 dBTP with FFmpeg's EBU R128 filter.

Mean FFmpeg `ssim` All was 0.98418 for the previous MP4, 0.98351 with one B picture and 0.98619 for WebM. The reference is the same resized master, compared by **frame number** in 4:2:0. A small change in this average hid a much larger change at an edit boundary. To repeat, replace the first input with either alternative.

```sh
ffmpeg -i preview/delivery/glasshouse.mp4 -i preview/master.mkv -lavfi "[0:v]settb=1/30,setpts=N[d];[1:v]scale=1280:720:flags=lanczos+accurate_rnd,format=yuv420p,settb=1/30,setpts=N[s];[d][s]ssim" -an -f null -
```

## Replay the checks

```sh
python -B -S studies/threshold/film/check.py
node studies/threshold/film/chart.mjs --check
node tests/glass-film.mjs
node web/build-glass-film.mjs --check
python tools/serve.py --port 4178
```

Use another terminal for the browser tests. Set `LAB_ENGINE` to `chromium`, `firefox` or `webkit`. The UI checks exercise live links, stepping, switching languages, a missing source and text fallback. The probe prints its own readings without overwriting the archived ones.

```sh
node tests/glass-watch.mjs
node studies/threshold/film/probe.mjs
node studies/threshold/film/probe.mjs --reverse
node studies/threshold/film/probe.mjs webm --reverse
```

To inspect a different encode, serve a scratch copy of the site with the candidate in `media/glass/`. Set `LAB_URL` to that site root and `LAB_VIDEO_DIR` to the matching local media folder. GPU output, fonts, playback backends and encoder versions can change the measurements.

[Camera sampling](https://www.pbr-book.org/4ed/Cameras_and_Film/Projective_Camera_Models) · [Codec controls](https://ffmpeg.org/ffmpeg-codecs.html#libx264_002c-libx264rgb) · [Video filters](https://ffmpeg.org/ffmpeg-filters.html#ssim) · [Timed text](https://www.w3.org/TR/webvtt1/) · [Credits](../../../ATTRIBUTION.md)
