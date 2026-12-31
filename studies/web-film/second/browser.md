# The missing end of a handle

Scrub the [tour](https://dlcksghl159.github.io/realism-lab/reed/desk.ko.mp4) to the last moment of the comparison before the light starts to turn around the bird. A white handle belongs in the middle of the image. Did we miss by a pixel, or can we see the next shot?

![The left picture has a white circular handle below the bird. In the right picture the bird is flying and the handle is gone.](wipe.webp)

*Korean tour, frames 454 and 456. The cut replaces the comparison with another view. Both pictures here and the pair below come from FFmpeg decoding the web copies in order, counting from zero. The WebP illustrations are lossy. We measured the films directly.*

On one pass our program reported an extraordinary **850.5 pixel** error. It had measured from the expected center at 849.5 to **−1**, our code for a missing mark. We now report those separately. Go a step further. If the mark vanishes on one scan line, check the surrounding picture before blaming the video edit.

## Where the clock puts the picture

We tested the [earlier copies](README.md#what-was-compared) and the four files chosen for the site. On Windows, each Playwright browser visited twelve points in each of four films, 48 seeks per browser per edition. All were paused seeks after a short muted warmup. Each target sat halfway through the requested frame. A test fixture served the MP4s via HTTP byte ranges on loopback. We also repeated the visits to moving marks in different orders below.

- **The clock.** In one Chromium run the presentation callbacks reported each source frame’s beginning. Firefox reported its midpoint. Those patterns repeated on the new copies. At 48 fps we sought to 309.5 / 48 seconds. The same English handle center sat at x = 1073.5. Rounding one of these clocks could send an inspector to frame 310. We saw no frame callbacks in this WebKit build.
- **The picture.** In the two desk tours we looked for one handle. The [hinge film](https://dlcksghl159.github.io/realism-lab/media/moon/hinge.mp4) has two pointers. That makes 48 measured marks at 36 stops per run. In Return we checked the clock and the presence of a picture, with no claim about which pose it showed.
- **The rule.** In a cleared full-size canvas sample the same [scan lines](README.md#where-did-we-look) as the offline test. Find the longest contiguous run with `0.2126 R + 0.7152 G + 0.0722 B ≥ 204` using canvas bytes. Compare its center with the original at luma cutoff 192 for the tours and with the intended motion of each pointer for Hinge. Count a miss if any center is absent or more than 2 px away. This rule allows some uncertainty in thresholding. The two readouts use different color representations.

| [Observed run](play.tsv) | Earlier misses / 36 | Web misses / 36 | Largest detected distance, earlier → web |
| --- | ---: | ---: | ---: |
| Chromium | 0 | 0 | 0.5 → 0.5 px |
| Firefox | 0 | 0 | 0.5 → 0.5 px |
| WebKit | 14 | 17 | 49 → 19 px |

The WebKit count and the largest deviation point in opposite directions. We ran both editions on a shared machine, the first browsers alongside one another and the second set in sequence. The following repeats show just how much a count can change with no change of bytes.

## Can we choose an encoder setting from these visits?

We tried the standard libx264 preset settings for B-frames and explicit limits of one or zero. The CRF stays at 22 for the tours, 18 for Hinge. [Six additional copies](limits.tsv) contributed [3,120 frame comparisons](changes.tsv). In FFmpeg the schedules matched and every extracted pointer remained within 0.5 pixels, every handle within one pixel, at three luma thresholds. Reaching that frame by a time seek is another matter.

[Three browser passes](seeks.tsv) used a new process for each condition, rotating their order. The first part covers 108 WebKit seeks per condition, including holds and repeated visits.

| Misses | Default | Up to one B | No B |
| --- | ---: | ---: | ---: |
| Desk, English / 36 | 9 | 19 | 27 |
| Desk, Korean / 36 | 11 | 21 | 24 |
| Hinge / 36 | 19 | 2 | 30 |
| Total / 108 | 39 | 42 | 81 |
| Of these, no mark detected | 1 | 3 | 3 |

All seven missing marks came from requests for frame 454 of a tour. At 456 the scene changes. We did not identify the displayed shot independently on those seven visits.

We wrote a [follow-up](next.md) before seeking to **24 other positions** on the hinge. We had the offline frame results. We excluded the holds, which could make an incorrect seek look perfect. We paired early positions with positions near the end. A passing seek needs both pointers within two pixels. Lower counts are better.

| Misses / 24 | Default | Up to one B | No B |
| --- | ---: | ---: | ---: |
| Round 1 | 21 | 18 | 24 |
| Round 2 | 14 | 2 | 24 |
| Round 3 | 8 | 8 | 24 |
| Total / 72 | 43 | 28 | 72 |

![Two adjacent frames. Both beetle readouts fall from 56 out of 60 on the left to 55 on the right. The fine vertical marks move to the left.](point.webp)

*Hinge, frames 149 and 150. Each frame contains two beetles. Watch the white ticks at the bottom. A readout held steady can conceal a timing error. Positions and load also changed between runs, so we cannot assign the difference in scores to the holds alone.*

The first comparison made one B look very attractive. It still wins by total misses. Round three is a tie. **We kept the default** under the conservative rule in the follow-up. It is also 289,687 bytes smaller, and its largest observed offset here was 15.5 px against 29 px. If the total mattered more, the [other encode](turns.py) would be a reasonable candidate.

Here the pointer spacing gives us another way to describe a mistake. One step of the motion moves a pointer 14.4 px before rounding. Reverse the sign on the return stroke. The default web copy missed by one step in 35 cases behind and eight ahead. With one B the misses were all ahead, 22 by one step and six by two. These are equivalent **steps of the pointer**. The same location can recur in several frames.

For a single extra pass on the original, both pointers appeared one step behind on 24 of 24 requests. On the chosen file, Chromium and Firefox each reproduced the 48 centers on this second set within 0.5 px. We have no measurement for Safari on a phone, no evidence of a general browser ranking and no frame guarantee for a shared timestamp.

## The image changed size too

The first browser test used a video drawn at width 960. On WebKit the middle line we were reading at y = 540 could be completely transparent. We had copied an image only 540 px tall. We repeated [a size check](size.mjs) with a new video element for each visit.

| Video width attribute | Reported width at metadata | Width during the WebKit test after playback | Alpha at (1840, 1007) after a natural-size copy |
| --- | ---: | ---: | ---: |
| 960 | 1920 | 960 | 0 |
| 1920 | 1920 | 1920 | 255 |
| 640 | 1920 | 640 | 0 |
| 960 | 1920 | 960 | 0 |
| Absent | 1920 | 1920 | 255 |

Chromium and Firefox returned 1920 throughout. Giving `drawImage` the **destination** dimensions explicitly filled both sample points on all three engines. Upscaling cannot restore detail. For the marker test we set the video width to 1920 and checked the size after seeking.

## Reproduce

From the root, run `python -B -S studies/web-film/second/observe.py` with Python 3.10+. It checks the saved copies, scores and two sets of readings. No software decoder, Git history, browser or network required. In [play.tsv](play.tsv) and [seeks.tsv](seeks.tsv), `tick` is the target, `seek` is the media element time after the seek, `present` a callback time if observed, and `offset` its difference from the desired **frame start** in frames. A missing center is −1 with the distance field left as a dash.

For a fresh local test install project dependencies and the Playwright browser you want to use. Start `python tools/serve.py` and in another terminal run the scripts below. Set `LAB_ENGINE` to `chromium`, `firefox` or `webkit`. Use `LAB_VERBOSE=1` to see individual readings. Add `--strict` to the watch command to require every mark within the stated tolerance and media times within 0.15 frames of the requested midpoint. The strict check can fail in the conditions described above.

```sh
node studies/web-film/second/size.mjs
node studies/web-film/second/watch.mjs
node studies/web-film/second/watch.mjs --reserve
```

To repeat the two sets of paused seeks with a new batch of films, use a clone with the pinned inputs, FFmpeg, FFprobe and a fresh folder. The [runner](turns.py) uses its own loopback server. We used `LAB_ENGINE=webkit`. The last step checks the six new film digests and reruns the FFmpeg scores. Different builds can change the results.

```sh
python -B -S studies/web-film/second/turns.py .local/limits --build --out .local/turn.tsv
python -B -S studies/web-film/second/turns.py .local/limits --reserve --out .local/extra.tsv
python -B -S studies/web-film/second/limits.py --files .local/limits --measure
```

The table records the runs we used. We tried different readiness checks and element sizes while developing the fixture. The [first pass](next.md) selected these choices after earlier picture tests. It is an exploration on the same machine, without an independent sample of films.
