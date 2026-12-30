# A pause is a test

[Watch in English](https://dlcksghl159.github.io/realism-lab/wake/watch.html#en) · [한국어](https://dlcksghl159.github.io/realism-lab/wake/watch.html#ko) · [Change the scene](https://dlcksghl159.github.io/realism-lab/wake/) · [Study index](../)

In the first print every full-frame comparison passed. In a 72 × 72 patch on the buoy, a pale stroke had picked up the color of the hull. Changing the ink solved the problem in the freeze. **Half of our next 52 moving patches still failed.**

![Three versions of the same stationary cross and two versions of a moving marker in Wake. Drawn and decoded pictures sit above the absolute error magnified four times. A magenta contour appears in the error around the first cross.](plate.png)

The left three columns show the B guide in English frame 1635. The last two show A in 1453. Each sample occupies four pixels per side in this [diagnostic](plate.mjs). The third row multiplies each absolute channel error by four and clips at 255. The number below is the largest of the red, green and blue mean absolute errors in the original patch, in 8-bit values. The patch and time stay fixed across prints. The original image changes once. A smaller number then measures fidelity to a **new** drawing.

## What changed the recording

1. **Follow the feature through the last conversion.** The [first print](pilot.tsv) had saturated red under white and cyan marks. [4:2:0 sampling](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/DCC1320Wu_et_al20Hi-Res20Color.pdf#page=1) carries less spatial detail in color than in brightness. Before encoding, our [raw round trip](chroma.tsv) in that B patch measured 0.49 in 4:4:4 and 10.99 in 4:2:0. This test includes both conversions. Darkening the hull with a local disk still missed our target and covered part of the number.
2. **Ask which layer owns the color.** The last shot uses a cool tint for the scene and quieter accents. This moves a lot of pixels. The guide and the order of the two controls matter in this illustration. A game that conveys team or damage through the paint would need another solution. The interactive scene keeps its full palette. [Color trials](ink.tsv) · [Two-ink trials](tone.tsv)
3. **Reserve motion before choosing.** In the [second print](second.tsv), held samples cleared the threshold. Thirteen fresh moving times showed trouble. We kept the artwork and changed the distribution of the encoder budget using [libx264 options](https://ffmpeg.org/ffmpeg-codecs.html#libx264_002c-libx264rgb) and [frame zones](https://github.com/mirror/x264/blob/master/x264.c#L736-L741). The opening and closing sea use a multiplier of 0.70, the focus chapter 3.05. These are encoder inputs. Measure the file sizes after encoding.
4. **Check the remaining frames.** We kept the 13 separate and tested **all** other 257 moving times of that chapter in [the final print](decode.tsv). This is further coverage of one trajectory. There were no new players, screens or paths.

| What we compared | First color print | Two inks | Two inks with zones |
| --- | ---: | ---: | ---: |
| English file, MB | 41.12 | 28.43 | 28.64 |
| Korean file, MB | 41.06 | 28.37 | 28.58 |
| Largest channel mean in a held focus guide, 12 patches | 11.55 | 4.12 | 3.26 |
| Largest on the 52 moving patches used to choose zones | — | 8.08 | 5.15 |
| Largest on 1,028 remaining moving patches | — | — | 5.33 |
| All comparisons above 6 | 12 / 234 | 26 / 312 | 0 / 1,846 |

This threshold was [chosen for this print](plan.md). It measures neither preference nor readability. The files use different budgets, artwork and sample counts. The initial file used CRF 16. Both later prints used CRF 19. Even in the final English and Korean frames, a single channel sample could differ by 148. The worst window by our chosen rule was the Korean A pennant guide, at 5.85.

The final 1,846 checks include 622 full frames, 144 small patches on the freezes and 1,080 moving windows. The moving windows track the moving ink. At a hold, we test a larger area when the reference and the moving guide differ. In each small window the closest of the tested integer shifts was zero, with ties favoring zero. [Changing the drawing and the budget](chroma.md) · [Measurement code](decode.py)

## What a frame link promises

Pick [the pennant](https://dlcksghl159.github.io/realism-lab/wake/watch.html#en/cloth) and step through the wind. A and B open the same **simulation time**. The film uses a closer camera, independent labels and a finite shutter. The scene opens paused with live controls. The side-by-side still will not match the application pixel for pixel.

Each 60 Hz chapter moves for 270 frames and holds for 90. Water and cloth run at half speed. The camera advances in 12 Hz ticks. The focus ring runs at one third speed. The four-second introduction and ending visit different portions of an eight-second loop. [Timeline and lenses](timeline.mjs) · [Projection checks](framing.tsv)

A first edit framed the cloth at the center of the full canvas. Cropping to two panels lost a tip. We now check the tip, the guide and the cloth geometry separately through each shutter. In the retained shot the closest cloth vertex was 78.72 pixels from its pane edge. [How the check works](measure.mjs)

### The clock and the picture can disagree

A media player has a [playback position](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/currentTime) and may offer [a notification for a submitted video frame](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback). On an actual pause the viewer also has the picture in front of them. We printed a time in the composition so we could compare these readings. An offline decoder sampled a 176 × 52 crop of the English or Korean file. For each request we took the canvas pixels and found the closest of seven times in that print. The estimate can be wrong if the frame is farther away, blurred or missing.

We started with 108 distinct frames on the unmodified English video element, forward and back. These three chapters change the numerals on every step. One row in each of two WebKit runs had a clock close to zero on a distant request and a large image error. We count that separately as unreadable.

| Engine on Windows | Boundary requests disagreeing with the picture | One eighth of a frame later |
| --- | ---: | ---: |
| [Chromium 145](seek-chromium.tsv) | 144 / 216 | 0 / 216 |
| [Firefox 146](seek-firefox.tsv) | 0 / 216 | 0 / 216 |
| [Playwright WebKit 26](seek-webkit.tsv) | 100 / 215 readable | 140 / 216 |

In Chromium all 144 differences at the boundary were one frame early. In [a second WebKit pass](later-webkit.tsv) the midpoint missed nine of 215 readable pictures. Seven eighths missed 60 of 216. This is one machine. Repeated requests can differ, and the Playwright WebKit port is a separate target from Safari on a phone.

### A check the page can run

During playback the page uses submitted video times when available. On a manual step it aims at the frame's midpoint and checks the existing printed numerals. The [reader](../../../web/wake/ink.mjs) samples 494 binary brightness values, looks within 12 frames and groups identical stamps. It accepts at most 24 differences and requires a gap of at least eight from the next distinct candidate. Near the title there may be no numerals. The reader stays in the page and works only on our own film. If the pixels are unavailable it can use the selected time.

A [stricter gap of ten](stencil-pilot.tsv) left 76 unresolved synthetic readings. Reducing the gap to eight recovered all 40,320 [printed tests](stencil.tsv) and left 672 nearby title tests blank. This checks the stencil against the two encodes with seven initial guesses and two luma treatments. It reuses the English strip that supplied the reference. Device behavior needs another test.

On the player page the Windows WebKit build sometimes decoded at the **layout size**. The first [invalid sample](blank-webkit.tsv) read beyond that picture. Normalizing the coordinates gave a [very weak match](follow-webkit.tsv). We now keep the layout rectangle of the video at the encoded size and scale it into the space available. Ports without frame callbacks get another animation opportunity before a paused read. A step can retry up to four times. The links check the visible numerals again when activated.

| Paused WebKit player | Requests | Crop disagreed with requested frame | Crop disagreed with link |
| --- | ---: | ---: | ---: |
| [Fitted English](fitted-webkit.tsv) | 96 | 3 | 3 |
| [Fitted Korean, new positions](korean-webkit.tsv) | 96 | 20 | 21 |
| [Later read, English](settled-fitted-webkit.tsv) | 96 | 0 | 0 |
| [Later read, Korean](settled-korean-webkit.tsv) | 96 | 1 | 1 |
| [Activation in English, 390 px](activate-fitted-webkit.tsv) | 96 | 0 | 0 |
| [Activation in Korean, 390 px](activate-korean-webkit.tsv) | 96 | 3 | 0 |

The last two rows use a different set of positions. The Korean run showed three other pictures on the way back. Before activation, the corresponding links still pointed at the requests. The click handler read the new numerals and followed all three. At request 1326 in the [raw observations](activate-korean-webkit.tsv) the waiting URL points to 1326 while the image and the activated URL agree on 1329. This is at the edge of the seven-frame identification window. All 576 activated time links across three engines agreed with the nearest patch. We invoked the element and cancelled navigation to inspect the URL. The player and the larger crop share the same clock artwork and the browser's canvas readback. Neither measures a physical display.

The [cut check](cuts.mjs) uses the entire downsampled picture to tell which side of an edit was displayed. It found one disagreement in 360 requests after the later read. At [1318 in Korean](settled-cuts-webkit.tsv), the player still offered Camera but the image already showed Focus. We sampled the waiting URL there. For a precise comparison at a transition, check the chapter title, move away from the cut and use the time control in the interactive scene. The chapter buttons and the notes also open known moments directly.

[Study design, revisions and failed probes](seek.md) · [Reproduction instructions](replay.md) · [Interactive scene](../README.md)
