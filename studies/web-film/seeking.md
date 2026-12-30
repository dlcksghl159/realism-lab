# Did the other edit open on the same step?

Pause [Moonwinder](https://dlcksghl159.github.io/realism-lab/moonwinder.html#film) at 14.2 s. Switch to **Gameplay**. Its intro is 3.2 s shorter. We expected 11 s with captions still showing and playback paused. In a Windows Playwright WebKit run we read 11.01 s on `canplay` and **0.01 s** on `seeked`. The position stayed near the start.

## Was it the smaller file?

We kept the element, player, requested action and captions. We served files with HTTP byte ranges on loopback. Each attempt started in a new browser. These are diagnostic repeats from one machine, without a preregistered stop rule.

| Player event used to set the time | Paused switches that reached 11 s ±0.1 s |
| --- | ---: |
| Metadata, original 1080p pair | 0/2 |
| Metadata, posted 720p pair | 0/2 |
| Metadata, two alternate 720p encodes with different key frame spacing and B-frame settings | 0/4 |
| First animation callback after the frame loaded, posted pair | 0/2 |
| Wait for frame presentation with a timed fallback, posted pair | 4/4 |

Changing the encode was insufficient here. Trying the seek again on completion looked promising until a later scrub was also moved. We kept that input in the test. The four passes used the initial sequence, before adding the cases below. The Windows WebKit build lacked a native video frame callback in our diagnostic. Those runs exercise the fallback. They say nothing about Safari on a phone.

## Who owns the next seek?

- Carry time in the overlap between edits and clamp outside it. Retain the intended time while a switch is pending. Another switch cancels that work. The last frame in this pair starts 1/30 s before the end.
- When placing a positive time, request a [video frame callback](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback). A browser may never deliver it for a paused video. Start a backup timer only once the player can advance, as described below. The 220 ms is a local compromise, with a possible delay on every switch. [The data event](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/loadeddata_event) alone cannot establish that. With no media data there is no automatic placement.
- Only the active request can seek or restart. Tear down both paths before setting the time. Cancel if the viewer has already scrubbed. Keep native controls available when playback needs a gesture.
- Exercise the substitute callback and **remove it again**. In three consecutive extended runs on WebKit, the player tried to cancel a completed callback through an API the test had removed. Tapping the next cut produced no load event. We made cancellation safe to repeat. This specific error needed our test double.

## Repeat the check

Install the [test tools](../../tests/) and use `python tools/serve.py --port 4178` from the repository root. In a second terminal set `LAB_ENGINE` to `chromium`, `firefox` or `webkit` and `LAB_VERBOSE` to `1`. Run `node tests/moonwinder.mjs --movies` for the [current sequence](../../tests/moonwinder.mjs). To reproduce the first row, check out [the original player and test together](https://github.com/dlcksghl159/realism-lab/tree/75e90c373e60fe988780a0ccdd86c3f990fe6fc5) separately. Versions here used Playwright 1.58.2.

All three local browser builds passed the expanded player and layout checks. One extra problem came from the harness. The WebKit build played the video even with the MP4 request blocked in Playwright. No interception fired there. We switched that test to a local blob containing invalid bytes and now require a real media error and both recovery links. A rejected play promise should not replace the error with an instruction to press Play.

The longer sequence changes edits while paused and playing, checks caption tracks, tries two switches in one task, withholds the presentation callback, scrubs to 8.5 s during the wait, visits the last frame, restarts after the end and opens Gameplay directly. A time within 0.1 s can still be three frames away. To test **the image**, see [the separate cut comparison](../threshold/film/).

## Can the viewer interrupt the cut on a slower connection?

The initial [version with a timed fallback](https://github.com/dlcksghl159/realism-lab/blob/6f8214f1c1d20874404ccfe9d36cc56a3bbf4c35/docs/moonwinder.js) passed all three local suites. At the public URL, WebKit failed the 8.5 s interrupt test. In three subsequent verbose WebKit runs, two failed earlier at the first switch and one passed. Passing on loopback was insufficient.

We paced the video response. In two runs the 8.5 s request lost to the pending jump to 11 s. Here is one sequence. Times are milliseconds from the page clock, with the first event subtracted.

| Elapsed | Event | Player time in seconds |
| ---: | --- | ---: |
| 0 | Loaded the first frame | 0 |
| 181 | Could advance | 0 |
| 256 | Seeking automatically | 11.05 |
| 318 | Seeking from the test scrub | 8.5 |
| 910 | Could advance | 8.5 |
| 988 | Seek finished | 11.06 |

The timer had started as soon as there was **one** decoded frame. The automatic seek began before the simulated scrub. We now start the fallback on `canplay` or when the ready state already includes future data. A frame callback also waits for that condition. The viewer can still cancel the placement. Two paced WebKit replays of the revised fallback passed. An intermediate script served over the public films passed three WebKit runs. We then registered the frame callback earlier for players that do expose it and checked all three engines on both local paths. These are short diagnostic sequences, without an estimate of network reliability.

We used an HTTP server that sent 128 KiB at a time with a 74 ms initial delay and 30 ms between sends on large video responses. [A Python version](slow.py) repeats the settings. OS buffering, the decoder, requests and scheduling affect actual event times. Run `python -B -S studies/web-film/slow.py webkit` with installed browser tests. Try `firefox` and `chromium` too. A busy server can still delay the first usable frame. This test does not promise a minimum response time or fix a player's own seeks after the first jump starts.
