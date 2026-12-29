# Is the first pour smooth?

## What led here

A local diagnostic capture on a Windows RTX 4060 showed two pauses on the first order. One coincided with shader compilation at the start of the stream. A larger interruption near the guest's answer also happened in the static view. The browser trace included long GPU raster work. Removing the paper treatment and replacing the font separately did not eliminate it. Isolating the small area that switches between the guest list and the reply helped in one run. These observations motivated this comparison.

## Design frozen before the repeated comparison

Test all four combinations of a transform on the queue and one preparatory draw of the pouring pass with impact bubbles. Use the same local build, first story order, Chromium executable, discrete GPU route, 1440 × 810 CSS and drawing-buffer pixels, scale one and sound off. Each cell gets a fresh browser process and profile. Change the order using a balanced four-row schedule, twice. A browser restart does not clear the OS cache or driver shader cache. Leave the order in the results.

Take the first animation callback observing the live status as a startup proxy. After a 700 ms settling period activate the pour from an animation callback. Observe for 3.7 seconds, long enough to reach the guest's reply under normal conditions. Record wall times from the browser's high-resolution clock at the start of each measurement callback. Never force a GPU finish. Count shader compilation calls during the measured interaction in a lightweight wrapper, not their duration or the final number of pipeline variants.

## Readouts

Per run, keep time to live, 95th percentile and longest callback gaps, and the longest gap intersecting each of two windows after activation.

- **Stream.** 0.80 to 1.45 seconds, covering first emission, impact and bubbles.
- **Reply.** 2.84 to 3.62 seconds, covering the 3.008 second handoff.

Count gaps over 50 ms and whether the game reached the correct phase. Compare medians across runs. Keep all observations including bad runs. A run that fails to load or finish invalidates the batch and needs diagnosis. Watch for a startup regression. Use the result only for this build and device. These are browser scheduling gaps, not presentation timestamps, input latency, phone measurements or a guaranteed frame rate. A layer can cost memory, and an early draw moves work to startup.

Rerun with `LAB_URL` set to the local server root including its trailing slash. From the repository run `node studies/tea/stalls.mjs`. Set `LAB_GPU=1` to request the Windows hardware route. Use `--save` only to replace the recorded batch intentionally.
