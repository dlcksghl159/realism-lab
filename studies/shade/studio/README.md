# Mulberry · a lantern in five shots

[Play MP4](../../../docs/media/shade/mulberry.mp4) · [Play WebM](../../../docs/media/shade/mulberry.webm) · [Frame ledger](frames.tsv) · [Fold study](../)

Watch the red bud under the top collar at **12.75 seconds**. The camera moves and the lantern turns through seven frames at a steady 58° fold. The lower rim starts descending at frame 313. Use that brief pause to separate the bud's sideways travel from the change in rib spacing that follows.

[![Frame 74. A glowing shade printed with two red camellias hangs between a flowering branch and a jar of brushes.](../../../docs/media/shade/garden.jpg)](../../../docs/media/shade/mulberry.mp4)

## The score

Twenty seconds, 24 frames per second, 480 pictures. Frame numbers start at zero and both ends of each range are included. The [score](../../../web/shade/score.mjs) samples the moving shade at `(frame + 0.5) / 24` seconds. A cut changes the camera while the same motion continues.

| Frames | In, seconds | Lens and aperture | Action | Fiber releases |
| --- | ---: | --- | --- | ---: |
| 000–083 | 0 | 55 mm, f/2.5 | The switch clicks. Light spreads through the print. | 0 |
| 084–167 | 3.5 | 72 mm, f/6.5 | Focus moves from bud to bloom as the ribs spread. | 18 |
| 168–305 | 7 | 52 mm, f/3.45 | The lower rim lifts 127.4 mm. The lamp dims slightly. | 86 |
| 306–363 | 12.75 | 78 mm, f/6.4 | Hold on the bud through the start of the return. | 44 |
| 364–479 | 15.1667 | 52–56 mm, f/2.56 | The shade opens past its starting height and settles back. | 56 |

The fold returns to 29° and the turn to −14°. The lamp stays on and the camera ends in a different place. A continuous loop would have a visible cut.

**Follow the curve.** A straight line from the bud to the flower would take the focus point inside the shade. In the second shot, the camera script moves the point across the near side of a cylinder with a 97 mm radius. That gives focus a smooth path even as individual folds pass in front of it.

**Keep the print attached.** The [painted sheet](../../../web/shade/petals.mjs) uses a seeded canvas drawing with 42,000 fiber strokes. The [profile](../../../web/shade/profile.mjs) alternates 15 hoops with 14 creases. [Blender](lantern.py) divides each half band into five strips and wraps 352 segments around the shade. It moves the vertices while keeping the same texture coordinates. Watch where the stem crosses a rib as the flower closes up.

On the ideal circular section, a half band travels `10 cos(a)` mm vertically and `10 sin(a)` mm inward. Its length stays 10 mm. At 58° the crease radius falls to 91.52 mm, losing 8.48% of its circumference. The film adds surface ripples, ties, translucent shading and light bounce. These details cannot establish that a real sheet would fold this way. The [scrim tests](../reserved.md) use a separate lighting setup.

**Listen for travel.** [Foley](foley.mjs) tracks the lower rim once per millisecond. Irregular distances along its path trigger 204 groups of filtered noise. The rim covers more distance per second during a fast lift, so the creaks crowd together. Spin, fold speed and rim speed also drive continuous layers. A switch at 0.315 and 0.347 s and two suspension sounds at 6.702 and 11.527 s are hand-timed. The stereo mix uses synthetic effects and room reflections, with 2,000 samples per channel per picture.

## Check a copy

Run from the repository root. Python 3.10+ with the standard library is enough for the first command. It checks the byte counts and SHA-256 digests of both browser movies and the poster, verifies the saved ledger and independently calculates the exposure times, rim heights and crease radii.

```sh
python -B -S studies/shade/studio/check.py
```

| File | Format | Bytes |
| --- | --- | ---: |
| [mulberry.mp4](../../../docs/media/shade/mulberry.mp4) | 1280 × 720, H.264 High / AAC-LC | 6,186,207 |
| [mulberry.webm](../../../docs/media/shade/mulberry.webm) | 1280 × 720, VP9 / Opus | 4,847,021 |
| [garden.jpg](../../../docs/media/shade/garden.jpg) | 1920 × 1080, JPEG 4:4:4, frame 74 | 361,432 |
| `mulberry-1080p.mp4` | 1920 × 1080, H.264 High / AAC-LC | 28,658,711 |
| `mulberry-2160p.png` | 3840 × 2160, RGB still | 6,995,131 |
| `foley.wav` | 48 kHz stereo, 16-bit PCM | 3,840,044 |

The last three files are optional. Supply their paths individually to check a copy. Add `--probe` for a full decode of the selected movies with ffprobe. It checks codecs, credits, color matrix, range, dimensions, stereo sample counts, timestamps and keyframes at the cuts.

```sh
python -B -S studies/shade/studio/check.py --probe
python -B -S studies/shade/studio/check.py --probe --hd mulberry-1080p.mp4 --still mulberry-2160p.png --wav foley.wav
```

Each movie has 22 keyframes. The WebM container reports 20.008 s. Its picture track has 480 frames and its decoded Opus track has 960,000 samples per channel. ffprobe 7.1.1 returns 960,512 samples for AAC because the last block includes padding. The MP4 presents 20 seconds.

## Make a new take

Use a fresh checkout and an unused `take` directory. The first step uses Node 22 and needs no packages. [receipt.mjs](receipt.mjs) compares the ledger with the live score and foley cues. Pass a new TSV filename to export another copy. Shots in the ledger start at one. `focus_mm` is the distance from the eye to the focus point. Releases fall in the interval from one picture's start up to the next.

```sh
node studies/shade/studio/receipt.mjs
npm ci
npx playwright install chromium
node studies/shade/studio/plates.mjs take 4096
node studies/shade/studio/edit.mjs take
node studies/shade/studio/foley.mjs take/foley.wav
python -B -S studies/shade/studio/check.py --wav take/foley.wav
```

[Plates](plates.mjs) draws a 4096 × 2048 texture in Chromium and writes `rings.json` for assembly. [Edit](edit.mjs) saves continuous angles, cameras and 29 contour points per frame in `edit.json`. The rounded ledger is for inspection. Node 22.17.0 reproduced the original WAV byte for byte.

Use Blender 4.5.11 LTS with Cycles. The film uses 48 samples as a ceiling, adaptive sampling, a fixed sampling seed, per-frame denoising and AgX Medium High Contrast. Try frame 74 in its own folder first. Change `OPTIX` to `CPU` if needed.

```sh
blender -b --factory-startup --python-exit-code 1 --python studies/shade/studio/lantern.py -- --dir take --film proof --frames 74 --width 1920 --height 1080 --samples 48 --device OPTIX --exposure -0.91 --fold 16 --turn -14 --lamp 0.8
blender -b --factory-startup --python-exit-code 1 --python studies/shade/studio/lantern.py -- --dir take --film frames --width 1920 --height 1080 --samples 48 --device OPTIX --exposure -0.91 --fold 16 --turn -14 --lamp 0.8
```

The 16° angle initializes the assembly. Each film frame then takes its fold, turn and lamp level from the score. Frame 74 uses 29°. To split the work, `--start 168 --stop 306` covers the third shot. Use `--resume` only after checking existing PNGs, since it skips every file already present. Expect small variations across devices, software versions and separate renders.

### Movies, poster and still

[Encode](encode.mjs) expects `0000.png` through `0479.png`. Use FFmpeg with libx264, AAC, libvpx-vp9 and libopus. The script converts full-range RGB to limited-range 4:2:0 with a BT.709 matrix. It forces keyframes at cuts. `--rebuild` checks the structure and timing of all three new encodes with ffprobe and allows different file hashes.

```sh
node studies/shade/studio/encode.mjs take/frames take/foley.wav take/movies
python -B -S studies/shade/studio/check.py --rebuild take/movies
magick take/frames/0074.png -sampling-factor 4:4:4 -strip -quality 91 take/garden.jpg
```

The poster comes from the film. The 4K still has its own room camera and a 96-sample ceiling. Use ImageMagick for the JPEG and to strip metadata from the PNG.

```sh
blender -b --factory-startup --python-exit-code 1 --python studies/shade/studio/lantern.py -- --dir take --output room.png --camera room --width 3840 --height 2160 --samples 96 --device OPTIX --exposure -0.91 --fold 29 --turn -14 --lamp 0.8
magick take/room.png -strip -define png:exclude-chunk=all take/mulberry-2160p.png
```

### Inspect compression

Compare each decoded picture with its matching source PNG after the same scale and range conversion. The command pairs frames by index, so check timestamps first. For WebM change the input filename. For the 1080p MP4 also change `scale=1280` to `scale=1920`. Give each log its own name.

```sh
ffmpeg -xerror -hide_banner -i take/movies/mulberry.mp4 -framerate 24 -start_number 0 -i take/frames/%04d.png -filter_complex "[0:v]settb=1/24,setpts=N[v];[1:v]scale=1280:-2:flags=lanczos+accurate_rnd:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,settb=1/24,setpts=N[ref];[v][ref]ssim=stats_file=take/mp4.txt" -an -f null -
python -B -S studies/shade/studio/check.py --ssim take/mp4.txt
```

| Original encode | Mean SSIM | Lowest SSIM | Frame |
| --- | ---: | ---: | ---: |
| Browser MP4 | 0.988040 | 0.979878 | 329 |
| Browser WebM | 0.988490 | 0.978210 | 131 |
| 1080p MP4 | 0.993080 | 0.990349 | 363 |

These are the means and minima of the 480 logged `All` values for each encode. Each resolution has its own reference. SSIM can help locate a frame for inspection. It cannot tell us whether viewers follow the bud, hear the first creak or recognize a material.

## Credit

**Mulberry** by Realism Lab. The original artwork, stills, animation and sound effects are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit Realism Lab, link the work and license, and describe any changes. The scripts use the [MIT license](../../../LICENSE). See [attribution](../../../ATTRIBUTION.md).
