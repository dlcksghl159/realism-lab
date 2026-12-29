# Check the picture people actually get

[Watch](https://dlcksghl159.github.io/realism-lab/reed/film.html) · [Plan](delivery-plan.md) · [Encoder and checks](delivery.py) · [Camera and exposure](README.md) · [Sound](sound.md)

A screenshot of a lossless frame is useful for diagnosing a rendering bug. It says very little about whether a thin line of water or the edge of an orange feather will make it through a video encode.

## Keep the framing fixed

We rendered all 1,440 final frames in one pass. On one RTX 4060 the recorded wall time for writing the frames was 1,744.5 seconds, with other checks sharing the machine for part of the run. The original print and the final print differed in the spray treatment. We also checked the rest of the picture against the earlier complete sequence, including its corrected closing shutter. Outside frames 600–932, 634 of 1,107 PNGs were byte-identical. Among the other 473, the largest channel change was one level in 255.

We used FFmpeg 7.1.1 with libx264, preset `slow`, 8-bit YUV 4:2:0, limited range, BT.709 matrix and tags, and stereo AAC at 224 kb/s. We put a key frame at each chapter. The [Academy Software Foundation encoding notes](https://github.com/AcademySoftwareFoundation/EncodingGuidelines/blob/main/Encodeh264.md) explain the trade between compression and quality. The actual settings are in [delivery.py](delivery.py).

In an earlier export we specified the transfer and primaries on the command line. Only the matrix and range were present when we inspected the file. Three short encodes isolated that difference. Applying [setparams](https://ffmpeg.org/ffmpeg-filters.html#setparams) after the scale and format filters, or setting explicit x264 parameters, retained all four fields on this build. We used the filter. This sets metadata. The actual range and matrix conversion happens in the scale step. We did not measure a display or calibrate the game to absolute luminance.

## What survives compression?

We decoded every frame to full-range RGB using a BT.709 matrix. Sample every other row and column from the top left, including 518,400 locations in each frame. Compute the mean absolute channel difference against the PNG. Divide the frame into 24 × 24 tiles and use the mean over 12 × 12 sampled pixels for each tile. “Worst tile” is the highest of those averages. Each comparison includes color conversion, chroma subsampling and codec loss.

| Encode | Bytes | Mean RGB difference | Median worst tile | Worst tile over film |
| --- | ---: | ---: | ---: | ---: |
| [CRF 16](encode16-frames.csv) | 26,532,397 | 2.119 | 8.132 | 13.391 at frame 197 |
| [CRF 19](encode19-frames.csv) | 17,235,764 | 2.174 | 8.837 | 14.257 at frame 334 |

The largest local average in each encode was near the eye and orange cheek, on the tile starting at (1080, 504). CRF 16 gave a lower mean error in 1,410 frames and a smaller worst-tile average in 1,429. We inspected adjacent frames around 197, 665, 1,040 and 1,274. Both files softened the thin warm edges against blue. We preferred the definition of the spray and feather tips at CRF 16 and used it for the [public file](../../../docs/reed/reedlight.mp4). CRF 19 saved 9.3 MB. If bandwidth dominates, compare that smaller version at the actual presentation size.

## Is the film 21 milliseconds longer?

In Chromium the duration was 24.000 seconds. In Firefox it was 24.021333. [Inspecting the streams](https://ffmpeg.org/ffprobe.html) found 1,440 successive presentation times exactly 1/60 s apart and 1,152,000 stereo sample frames at 48 kHz. Each stream's declared duration was exactly 24 seconds. In each encode every adjacent decoded frame pair differed somewhere.

The first AAC packet begins at −1,024 samples with a skip of 1,024. That interval is 21.33 ms, consistent with the difference between the two reports. [Encoder priming](https://developer.apple.com/documentation/quicktime-file-format/appendix_g_audio_priming_handling_encoder_delay_in_aac) is one reason to check decoded samples before shifting an entire track. For [each](encode16-audio.csv) [file](encode19-audio.csv) we compared eight quarter-second windows per channel against the PCM input, including both ends, the two water contacts and the landing. Every peak of cross-correlation was at **zero samples of lag**. The smallest normalized correlation at zero lag was 0.940. This check covers the decoded file, not the drivers, the browser's presentation clock or a listener's hardware.

## Check the gallery

The [player](../../../web/reed/film.html) starts on demand with native video controls during playback. A [descriptive transcript](https://www.w3.org/WAI/media/av/transcripts/) includes the action and sounds. The ten [captions](../../../web/reed/reedlight.vtt) cover non-speech sounds. WebKit here started with the track disabled, so we expose an explicit switch synchronized with the browser's text track. If the stream fails, a transcript link stays available.

In the [paired comparison](https://dlcksghl159.github.io/realism-lab/reed/film.html#cuts), both images come from one [sprite sheet](paths.py) at the same row. This avoids treating a rounded playback time as an exact frame number. Drop late image requests when the player chooses another pose. We borrow the idea of shared transport controls from [FrameRef](https://www.polygonflow.io/frameref-docs/core-features/media-comparison). At most three decoded sheets are kept by our cache. The browser may retain additional resources. We used a separate fallback still with two frames when script or a sheet is unavailable.

[Browser checks](../../../tests/reed-gallery.mjs) exercise 14 viewport sizes twice, at standard and enlarged type. They compare sampled locations in both canvases with independently decoded sheets across all 144 pairs. They include fast seeks, key presses, the graph, a missing sheet, a deliberately invalid stream, a page without JavaScript, six chapter changes, caption toggles and replay. The Windows builds of Chromium, Firefox and WebKit can report different intrinsic sizes. We check the encoded size separately. These checks cannot establish that a person will find the controls easy to use.

To repeat, [render the frames and mix](README.md#reproduce) and run the two commands below with different output names. Omit `--crf` to check an existing file. `--audio-only` skips the image comparison. The linked tables use the same frames, sound and encoder build.

```sh
python studies/reed/film/delivery.py print reedlight.wav a.mp4 --crf 16 --tables encode16
python studies/reed/film/delivery.py print reedlight.wav b.mp4 --crf 19 --tables encode19
node web/reed/jacket.mjs print covers animation-frames
```
