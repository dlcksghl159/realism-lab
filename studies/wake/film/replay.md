# Replay the recording

Start at the repository root. The [offline check](check.py) uses Python 3.10 or later and the distributed files. It reads the movie headers and digests, checks the numerical tables and reconstructs the comparisons. It does not need a GPU, a network connection or an encoder.

```sh
python -B -S studies/wake/film/check.py
```

## From the encoded files

To measure again, install the locked web tools with `npm ci` and install Playwright’s Chromium. The capture used Node 22.17.0, Playwright 1.58.2 on Windows, FFmpeg 7.1.1 with libx264, Python 3.10, NumPy 1.26.4 and Pillow 9.5.0. Only the recording and single-frame comparisons use the Python packages. Use a local environment and compatible maintained versions. Exact bytes, codec differences and timing depend on the platform.

```sh
node studies/wake/film/measure.mjs
node studies/wake/film/stencil.mjs
python tools/serve.py
```

With the server running, open [the local player](http://127.0.0.1:4178/wake/watch.html#ko/marker). In another terminal run the checks below. Set `LAB_ENGINE` to `chromium`, `firefox` or `webkit` with the corresponding browser installed. Set `LAB_URL` if the server lives elsewhere. Cross-origin restrictions, a missing decoder or a platform without MP4 support may prevent pixel inspection. The application still has a still-image mode.

```sh
node tests/wake-watch.mjs
node studies/wake/film/seek.mjs
node studies/wake/film/seek.mjs --later
node studies/wake/film/seek.mjs --follow-up
node studies/wake/film/seek.mjs --fitted --settle
node studies/wake/film/seek.mjs --korean --settle
node studies/wake/film/cuts.mjs --settle
node studies/wake/film/seek.mjs --activate
node studies/wake/film/seek.mjs --activate --korean
```

The first two seek commands use the video element outside the player. `--follow-up` disables the fixed-size decoder box. `--fitted` and `--korean` select the two lists of targets with the actual player. `--activate` tests the URL while preventing navigation. The cut test compares the area-filtered chapter references near an edit to a 96 × 54 canvas reduction. We average 4 × 4 samples per output pixel in that reduction. There are nine candidate frames on either side. Each side gets its lowest mean absolute difference. A tie stops the run.

These commands test the current player. `--settle` names the later tables. It does not restore earlier program versions. `--coded` on the seek script repeats the erroneous unscaled rectangle. Those [WebKit numbers](blank-webkit.tsv) are excluded. Only use `--write` to intentionally replace a capture. The raw trials contain changing timing data. File identity is inappropriate as a pass condition for a new live run.

## From the scene

Use fresh output directories. A full recording writes the two silent videos, the source PNGs at selected times, both clean views, a table of projected positions and the measured results. Allow several GB of working room. Add `--d3d11` to each Python command for the Windows hardware path we used. The default selects Chromium's software renderer. Running the final command alone is enough to make a fresh pair of films.

```sh
python -B studies/wake/film/replay.py windows .local/wake/patches
python -B studies/wake/film/replay.py pilot .local/wake/first
python -B studies/wake/film/replay.py second .local/wake/next
python -B studies/wake/film/replay.py final .local/wake/final
```

The pilot uses the earlier pennant shadow as well as the first colors and encoder settings. Compare [the separate silhouette study](../notch.md) before attributing differences away from the marker. The two focus panels use the 2D section. The shadow change cannot affect them.

[Recording](record.mjs) uses the live [scene code](../../../web/wake/) and [film composition](stage.mjs). We render at twice the output width and height. A moving frame averages five shutter samples. Camera deliberately holds its 12 Hz motion and each freeze uses one pose. The [decoder](decode.py) checks all presentation timestamps, frame count, forced edit keyframes, dimensions, color metadata and the single video stream. It compares selected RGB pictures after a limited-range BT.709 decode. `--zones` includes every moving guide of the final chapter.

[Make the diagnostic plate](plate.mjs) with `node studies/wake/film/plate.mjs .local/wake/first .local/wake/next .local/wake/final`. It expects the five sampled differences to match the published ones. [Stills export](stills.mjs) takes the final directory and additionally uses the optional Sharp package, version 0.35.6 for this print. Its default output is a subdirectory of the capture. These two steps are unnecessary for watching, using or testing the skill.
