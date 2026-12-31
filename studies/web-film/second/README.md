# Did the pointer move after compression?

Pause the [hinge test](../../moon/fit.md) on frame 150. The beetle's lid is closing. The left counter reads **55 / 60**. One pixel near the white pointer changes by 63 luma codes in the smaller copy. Did the pointer move, or did its edge soften?

Across 216 frames and two pointers, the bright centers stayed within **half a pixel** of the pinned film at three brightness cutoffs. The draggable handle in two [Godot tours](../../reed/transfer/run.md#record-the-desktop-tour) stayed within one pixel. Feather detail and the patterned floor in another game were less forgiving.

## What changed on the site?

After the [browser trials](browser.md), we kept a little more detail on Hinge at CRF 18. Return uses 19 and both desk tours use 22, all with the default B-frame settings. The four web copies take **18,317,683 bytes**, a saving of **8,935,958 bytes**. Crossing stays as it was. All five original downloads are linked in the table below.

## What did the first quality pass suggest?

The first pass favored **Return at CRF 19, both tours at 22 and Hinge at 20**. Together these candidates take 17,355,403 bytes, down from 27,253,641. The difference is **9,898,238 bytes** across four independent downloads. Keep the original Crossing. This is an offline comparison. The table below compares all ten candidates.

- **Feathers.** Compare the orange wing at frame 364 of [Return](../../reed/transfer/take.md) at native size. The thin ridges soften at CRF 21. Picking that version instead saves a further 1,712,177 bytes, bringing total savings to 11,610,415. Use the original for close study.
- **Readouts.** In the English tour at frame 79 the counter still reads 104 / 144. The Korean B label remains distinguishable in the opening frame. On Hinge, inspect the left knee and gold trim at frame 201 and the lower readout at 203. These are visual spot checks. No reader study was run.
- **An exception.** On [Crossing](../../docks/) the diamond plate near the player's boots loses detail at frame 72. CRF 25 saves 4,689,634 bytes but the player crop falls to 0.939256. CRF 23 saves just 1,286,654 bytes and the same crop still falls to 0.952347. Matching the frame times alone would miss both changes.

## What was compared?

Each film link points to its input at [the pinned revision](https://github.com/dlcksghl159/realism-lab/tree/7bb134a896f44615084d77061a8cc323f6944234/docs). The inputs are already compressed. These figures measure the added loss from encoding the published picture again. The [earlier film test](../) resized several inputs. Every trial here stays at 1920 × 1080 with the original frame rate.

| Pinned film | Frames at native rate | CRF | Candidate bytes | Mean SSIM | Lowest SSIM and frame | Peak change error and frame |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Return](https://raw.githubusercontent.com/dlcksghl159/realism-lab/7bb134a896f44615084d77061a8cc323f6944234/docs/reed/return.mp4) | 540 at 60 fps | 19 | 7,460,152 | 0.993621 | 0.991804 at 155 | 0.948 at 353 |
| Return | 540 at 60 fps | 21 | 5,747,975 | 0.992451 | 0.990195 at 353 | 1.068 at 353 |
| [Desk, English](https://raw.githubusercontent.com/dlcksghl159/realism-lab/7bb134a896f44615084d77061a8cc323f6944234/docs/reed/desk.mp4) | 672 at 48 fps | 20 | 4,312,381 | 0.996781 | 0.994151 at 609 | 0.516 at 96 |
| Desk, English | 672 at 48 fps | 22 | 3,240,045 | 0.995096 | 0.992022 at 621 | 0.676 at 96 |
| [Desk, Korean](https://raw.githubusercontent.com/dlcksghl159/realism-lab/7bb134a896f44615084d77061a8cc323f6944234/docs/reed/desk.ko.mp4) | 672 at 48 fps | 20 | 4,313,380 | 0.996761 | 0.994131 at 495 | 0.518 at 96 |
| Desk, Korean | 672 at 48 fps | 22 | 3,244,018 | 0.995083 | 0.992028 at 615 | 0.680 at 96 |
| [Hinge](https://raw.githubusercontent.com/dlcksghl159/realism-lab/7bb134a896f44615084d77061a8cc323f6944234/docs/media/moon/hinge.mp4) | 216 at 30 fps | 18 | 4,373,468 | 0.996330 | 0.994409 at 181 | 0.626 at 178 |
| Hinge | 216 at 30 fps | 20 | 3,411,188 | 0.994971 | 0.992782 at 177 | 0.729 at 178 |
| [Crossing](https://raw.githubusercontent.com/dlcksghl159/realism-lab/7bb134a896f44615084d77061a8cc323f6944234/docs/media/harbor/crossing.mp4) | 326 at 30 fps | 23 | 14,649,581 | 0.980977 | 0.962513 at 134 | 3.372 at 139 |
| Crossing | 326 at 30 fps | 25 | 11,246,601 | 0.972080 | 0.951151 at 134 | 3.907 at 139 |

FFmpeg 7.1.1 and libx264 used the medium preset and two encoding threads. A higher constant rate factor (CRF) generally spends fewer bits. Each candidate starts from its pinned input. We tried two settings per film after short exploratory encodes. The choices, crops and checks are exploratory.

**Clock and sound.** For each candidate, the [checker](check.py) compares the presentation timestamp, duration and keyframe flag of every video packet in presentation order with every decoded video frame, in integer ticks. It checks the original frame grid starting at zero, stream time base, pixel format, aspect and color metadata. The four primary films are silent. Both Crossing trials kept the 511 AAC packets, including their payload hashes, decoding and presentation times, durations and initial skip of 1,024 samples. The [manifest](editions.tsv) includes the SHA-256 of each MP4 and a digest over the ordered audio packet records. Re-encoding changes the video bytes. These checks cover the files. We checked [seeking and canvas size](browser.md) separately.

The tours specify the BT.709 matrix and IEC 61966-2-1 transfer. Return and Crossing specify a BT.709 matrix without a transfer tag. Hinge omits the matrix, transfer and primaries. We preserved those differences. A comparison of decoded YUV samples cannot establish how a display interprets missing tags.

**Image and motion.** The [4,852 frame comparisons](frames.tsv) use FFmpeg's structural similarity (SSIM) `All` score on decoded YUV 4:2:0, once on the whole image and twice on fixed crops. Indices start at zero. Means weight all frames equally, including holds. Ties use the first frame. For each of 4,842 adjacent pairs, subtract the candidate luma from the source luma at each pixel. Take the absolute change in this signed error since the previous frame, then average across pixels. Peak change error is the largest such average in 8-bit luma codes. The score includes scene cuts. It cannot predict whether a viewer sees flicker.

The largest individual luma error on Crossing at CRF 25 was **133** at pixel (408, 848) on frame 29. A separate subtraction of the two decoded luma planes confirmed the value. An 8-bit signed intermediate clipped. For both Crossing trials the checker uses a 10-bit intermediate with the values scaled back to the original luma units before subtraction. On CRF 23 the narrow and wide calculations agreed on every recorded frame. All ten accepted measurements check for clipping.

## Where did we look?

Coordinates are left, top, width and height in source pixels. The boxes stay fixed when a subject moves or a menu disappears. Each minimum below uses the first pass choice for that film, with Crossing at CRF 25 as a counterexample.

| Film | First box (`detail`) | Minimum | Second box (`extra`) | Minimum |
| --- | --- | ---: | --- | ---: |
| Return | Body 640, 320, 640, 440 | 0.982119 at 305 | Perched head 720, 100, 480, 280 | 0.983104 at 539 |
| Desk, English | Clock 1056, 910, 288, 76 | 0.997073 at 79 | B label 1400, 808, 458, 76 | 0.996100 at 243 |
| Desk, Korean | Same clock | 0.997178 at 63 | Same label | 0.995817 at 0 |
| Hinge | Left readout 32, 920, 896, 152 | 0.998812 at 203 | Knee and trim 250, 330, 340, 300 | 0.983091 at 201 |
| Crossing | Objective 36, 32, 480, 150 | 0.964922 at 222 | Player 650, 384, 580, 480 | 0.939256 at 72 |

The [pointer check](cues.py) takes the midpoint of the longest run at or above luma 160, 192 or 208. At row 1007, scan the left and right halves of Hinge separately. At cutoff 160 the original and both candidates match the [scripted position](../../moon/pair.py) at all 432 points, including the reverse. At 192 or 208 the smaller candidate differs from the original by half a pixel once per cutoff.

For the [wipe handle](../../reed/transfer/tour.gd), scan row 487 from x = 96 through 1823 on frames 240–455. At cutoff 192 the smaller English tour differs from the original on 16 of 216 frames, including one full-pixel change. The Korean tour differs on 25 frames, all by half a pixel. The same source handle can measure differently as the cutoff changes. This checks the encoded shape along one row. It does not measure input latency or a change to the game.

## Reproduce offline

On a second pass over the ten candidate files, both tables reproduced byte for byte. This repeated the decodes and measurements on the same machine. We did not test for identical encodes on another system.

From the repository root, Python 3.10 or later can verify the archived table hashes, counts, extrema and means. The second command identifies each file in `docs` by its SHA-256 against the pinned input and both trials.

```sh
python -B -S studies/web-film/second/check.py
python -B -S studies/web-film/second/check.py --current
```

To repeat the experiment, use a clone containing the pinned Git revision, FFmpeg with libx264 and ffprobe. Use a fresh output directory for `--build`. It writes ten movies there, then checks all streams and measurements. The cue check reads the finished files.

```sh
python -B -S studies/web-film/second/check.py --build .local/second-films
python -B -S studies/web-film/second/cues.py .local/second-films
```

With existing candidates, use `--files .local/second-films` for a quick byte check or `--measure .local/second-films` to repeat all frame and stream comparisons. Add `--save .local/second-results` to a build or measurement to write tables into a new directory before comparing with the archive. Other codec and CPU builds can produce different bytes or rounded scores. None of these commands replaces a public film.
