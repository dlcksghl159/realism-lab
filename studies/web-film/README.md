# Watch, download or check a film

The first column opens a 720p copy for quick viewing. For the larger files used in the earlier demonstrations, follow **Original**. These are the previous published encodes, including the original 720p edition of Orchard. For the separate higher-rate film see [Orchard at 1080p60](https://github.com/dlcksghl159/realism-lab/releases/download/v0.19.0/orchard.mp4).

| Film | Frames/s | Frames | Web | Original | Mean SSIM | Lowest SSIM and frame |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [Field materials](https://dlcksghl159.github.io/realism-lab/media/realism-lab.mp4) | 24 | 432 | 6.3 MB | [900p · 19.4 MB](https://raw.githubusercontent.com/dlcksghl159/realism-lab/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs/media/realism-lab.mp4) | 0.9866 | 0.9753 at 287 |
| [Through the Wires](https://dlcksghl159.github.io/realism-lab/media/through-the-wires.mp4) | 30 | 540 | 8.4 MB | [900p · 16.6 MB](https://raw.githubusercontent.com/dlcksghl159/realism-lab/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs/media/through-the-wires.mp4) | 0.9881 | 0.9827 at 118 |
| [First Pour](https://dlcksghl159.github.io/realism-lab/media/play/first-pour.mp4) | 30 | 420 | 3.0 MB | [1080p · 11.6 MB](https://raw.githubusercontent.com/dlcksghl159/realism-lab/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs/media/play/first-pour.mp4) | 0.9892 | 0.9836 at 419 |
| [First Contact](https://dlcksghl159.github.io/realism-lab/media/ground/first-contact.mp4) | 30 | 540 | 4.6 MB | [900p · 12.9 MB](https://raw.githubusercontent.com/dlcksghl159/realism-lab/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs/media/ground/first-contact.mp4) | 0.9914 | 0.9848 at 480 |
| [Moonwinder · gameplay](https://dlcksghl159.github.io/realism-lab/media/moon/run.mp4) | 30 | 870 | 12.5 MB | [1080p · 17.1 MB](https://raw.githubusercontent.com/dlcksghl159/realism-lab/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs/media/moon/run.mp4) | 0.9861 | 0.9752 at 480 |
| [Moonwinder · film](https://dlcksghl159.github.io/realism-lab/media/moon/moonwinder.mp4) | 30 | 1104 | 18.8 MB | [1080p · 25.0 MB](https://raw.githubusercontent.com/dlcksghl159/realism-lab/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs/media/moon/moonwinder.mp4) | 0.9871 | 0.9765 at 580 |
| [Last Dispatch](https://dlcksghl159.github.io/realism-lab/media/route/last-dispatch.mp4) | 30 | 690 | 13.1 MB | [1080p · 22.2 MB](https://raw.githubusercontent.com/dlcksghl159/realism-lab/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs/media/route/last-dispatch.mp4) | 0.9836 | 0.9763 at 489 |
| [Yuja House](https://dlcksghl159.github.io/realism-lab/teahouse/yuja.mp4) | 60 | 840 | 3.4 MB | [1080p · 17.7 MB](https://raw.githubusercontent.com/dlcksghl159/realism-lab/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs/teahouse/yuja.mp4) | 0.9863 | 0.9792 at 212 |
| [Orchard](https://dlcksghl159.github.io/realism-lab/orchard/film.mp4) | 30 | 1580 | 16.6 MB | [720p · 28.5 MB](https://raw.githubusercontent.com/dlcksghl159/realism-lab/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs/orchard/film.mp4) | 0.9876 | 0.9706 at 997 |

Compression is lossy. Use the earlier edition to inspect small type and fine details. For the measurements in a study, use its actual reference frames or paired images. Those files stay separate from the films. See [how the wheel was measured](../ground/) and the [fan study](../motion/).

## Why keep two versions?

Nine films occupied 170,831,917 bytes. The web copies take 86,785,696. The difference is **84,046,221 bytes** across the site. Each film loads separately. Removing the need for the larger initial transfer also gives the rest of the demonstrations room under the [Pages size limit](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). This is a change to distribution. It does not reduce the rendering time of the games.

The [manifest](editions.tsv) pins the size and SHA-256 of both encodes. The reference files live in [a fixed revision](https://github.com/dlcksghl159/realism-lab/tree/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs). We fetched all nine original links anonymously and matched their hashes.

## Did the two edits still line up?

[An 11-second jump returned to zero](seeking.md) after changing between Moonwinder and its gameplay cut. The earlier full-size files did it too.

## What survived the conversion?

We kept every video presentation timestamp reported to six decimals by ffprobe across 7,016 frames. Audio was stream copied. All 6,637 audio packets retained their SHA-256, timestamp and duration. Compressed video frames differ. The checks compare the 720p decode with the corresponding earlier frame **after** resampling it to 1280 × 720 with Lanczos. A high value cannot measure the detail lost in that first resize.

The table reports FFmpeg's per-frame `All` structural similarity averaged across frames and its lowest value with the first zero-based frame at that value. These are checks for unusual frames, not a viewer study. We inspected a contact sheet of the nine minima. In particular, the captions and fine-grained overlays in those smaller views merit a check at the target display size.

## Reproduce

Run the first command from the repository root with Python 3.10 or newer. The others need a clone including the earlier revision. Comparing uses FFmpeg and ffprobe. The last command also needs libx264. Use new output paths for extraction or rebuilding. The commands do not replace any game assets.

```sh
python -B -S studies/web-film/check.py
python -B -S studies/web-film/check.py --check-history
python -B -S studies/web-film/check.py --save-originals .local/film-originals
python -B -S studies/web-film/check.py --rebuild .local/film-rebuild
```

FFmpeg 7.1.1 on the authoring machine reproduced all nine web files byte for byte from the earlier releases. Other codec builds or CPU paths may differ. The historical film drivers in the individual studies still produce their original editions. Run them in a separate worktree before comparing with a posted web copy. In particular the tea driver compares its full-size result with the full-size digest.
